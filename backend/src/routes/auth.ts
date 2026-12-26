import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import {
  authenticate,
  JWT_REFRESH_SECRET,
  signAccessToken,
  signRefreshToken,
} from '../middleware/auth';
import { dispatchSmsOtp } from '../adapters/providers';

const router = Router();

const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  displayName: z.string().min(2).max(60),
  email: z.string().email().optional(),
  phone: z.string().min(8).max(20).optional(),
  password: z.string().min(6),
  language: z.enum(['en', 'te', 'hi', 'ta', 'kn']).default('en'),
  categories: z.array(z.string()).default(['General User']),
  primaryAccountType: z.string().optional(),
  accountTypes: z.array(z.string()).optional(),
  industry: z.string().optional(),
  goals: z.array(z.string()).optional(),
  emailVerified: z.boolean().optional(),
  referralCode: z.string().optional(),
});

const emailOtpStore = new Map<string, { code: string; expiresAt: number }>();

router.post('/send-email-otp', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Valid email address is required' });
  }
  const code = String(crypto.randomInt(100000, 999999));
  emailOtpStore.set(email, { code, expiresAt: Date.now() + 10 * 60 * 1000 });
  return res.json({
    sent: true,
    email,
    expiresInSeconds: 600,
    ...(process.env.NODE_ENV !== 'production' ? { devOtp: code } : {}),
  });
});

router.post('/verify-email-otp', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.code || '').trim();
  const entry = emailOtpStore.get(email);
  if (!entry || entry.expiresAt < Date.now() || entry.code !== code) {
    return res.status(400).json({ error: 'INVALID_OTP', message: 'Invalid or expired email verification code' });
  }
  emailOtpStore.delete(email);
  await prisma.user.updateMany({ where: { email }, data: { emailVerified: true } });
  return res.json({ verified: true, email });
});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
  }
  const { username, displayName, email, phone, password, language, categories, primaryAccountType, accountTypes, industry, goals, emailVerified, referralCode } = parsed.data;
  if (!email && !phone) {
    return res.status(400).json({ error: 'EMAIL_OR_PHONE_REQUIRED', message: 'Provide email or phone number' });
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { username },
        ...(email ? [{ email }] : []),
        ...(phone ? [{ phone }] : []),
      ],
    },
  });
  if (existing) {
    return res.status(409).json({ error: 'USER_EXISTS', message: 'Username, email, or phone already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const role = primaryAccountType?.includes('Business') || primaryAccountType?.includes('Shop') || primaryAccountType?.includes('Manufacturer') || categories.includes('Business Owner')
    ? 'BUSINESS_OWNER'
    : primaryAccountType?.includes('Freelancer') || categories.includes('Service Provider')
    ? 'SERVICE_PROVIDER'
    : primaryAccountType?.includes('Creator') || primaryAccountType?.includes('Influencer') || categories.includes('Content Creator') || categories.includes('Influencer')
    ? 'CREATOR'
    : 'USER';

  const user = await prisma.user.create({
    data: {
      username,
      displayName,
      email: email || null,
      phone: phone || null,
      passwordHash,
      language,
      role,
      emailVerified: Boolean(emailVerified),
      primaryAccountType: primaryAccountType || categories[0] || 'Individual User',
      accountTypesJson: JSON.stringify(accountTypes || categories),
      industry: industry || null,
      goalsJson: JSON.stringify(goals || []),
      creatorProfile: { create: {} },
      categories: {
        create: categories.map((category) => ({ category })),
      },
      referralCode: {
        create: {
          code: `TF${username.slice(0, 4).toUpperCase()}${crypto.randomInt(1000, 9999)}`,
        },
      },
    },
    include: { categories: true },
  });

  // Handle referral attribution if valid code provided (never self-referral)
  if (referralCode) {
    const ref = await prisma.referralCode.findUnique({ where: { code: referralCode.trim().toUpperCase() } });
    if (ref && ref.isActive && ref.referrerUserId !== user.id) {
      await prisma.referralAttribution.create({
        data: {
          referralCodeId: ref.id,
          referredUserId: user.id,
          maskedName: `${displayName.slice(0, 2)}***`,
          qualificationState: 'PENDING',
        },
      });
    }
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role, username: user.username });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role, username: user.username });
  await prisma.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  return res.status(201).json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      language: user.language,
      isVerified: user.isVerified,
      categories: user.categories.map((c) => c.category),
    },
    accessToken,
    refreshToken,
  });
});

router.post('/login', async (req, res) => {
  const { identifier, password } = req.body as { identifier?: string; password?: string };
  if (!identifier || !password) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Identifier and password are required' });
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { phone: identifier }, { username: identifier }],
    },
    include: { categories: true },
  });

  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid credentials' });
  }
  if (user.status === 'SUSPENDED' || user.status === 'BANNED') {
    return res.status(403).json({ error: 'ACCOUNT_RESTRICTED', message: `Account is ${user.status.toLowerCase()}` });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid credentials' });
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role, username: user.username });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role, username: user.username });
  await prisma.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  return res.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      role: user.role,
      language: user.language,
      isVerified: user.isVerified,
      categories: user.categories.map((c) => c.category),
    },
    accessToken,
    refreshToken,
  });
});

router.post('/otp/request', async (req, res) => {
  const { target } = req.body as { target?: string };
  if (!target || target.length < 5) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Valid phone or email is required' });
  }
  const recentCount = await prisma.otpCode.count({
    where: { target, createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) } },
  });
  if (recentCount >= 5) {
    return res.status(429).json({ error: 'OTP_RATE_LIMIT', message: 'Too many OTP requests. Try again later.' });
  }

  const code = String(crypto.randomInt(100000, 999999));
  await prisma.otpCode.create({
    data: {
      target,
      code,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  try {
    const result = await dispatchSmsOtp(target, code);
    return res.json({
      sent: true,
      mode: result.mode,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: code } : {}),
    });
  } catch {
    return res.status(503).json({
      error: 'SMS_PROVIDER_UNCONFIGURED',
      message: 'SMS/OTP provider credentials are not configured in environment variables.',
    });
  }
});

router.post('/otp/verify', async (req, res) => {
  const { target, code } = req.body as { target?: string; code?: string };
  if (!target || !code) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Target and OTP code required' });
  }

  const record = await prisma.otpCode.findFirst({
    where: { target, verified: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!record || record.code !== code) {
    return res.status(400).json({ error: 'INVALID_OTP', message: 'Invalid or expired OTP' });
  }

  await prisma.otpCode.update({ where: { id: record.id }, data: { verified: true } });

  let user = await prisma.user.findFirst({
    where: { OR: [{ phone: target }, { email: target }] },
    include: { categories: true },
  });

  if (!user) {
    const base = target.replace(/[^a-zA-Z0-9]/g, '').slice(-8) || 'user';
    const username = `tf_${base}_${crypto.randomInt(100, 999)}`;
    user = await prisma.user.create({
      data: {
        username,
        displayName: `TicketFree ${base}`,
        phone: target.includes('@') ? null : target,
        email: target.includes('@') ? target : null,
        creatorProfile: { create: {} },
        categories: { create: [{ category: 'General User' }] },
        referralCode: { create: { code: `TF${crypto.randomInt(100000, 999999)}` } },
      },
      include: { categories: true },
    });
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role, username: user.username });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role, username: user.username });

  return res.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      language: user.language,
      isVerified: user.isVerified,
      categories: user.categories.map((c) => c.category),
    },
    accessToken,
    refreshToken,
  });
});

router.post('/google', async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({
      error: 'GOOGLE_AUTH_UNCONFIGURED',
      message: 'Google OAuth client ID is not configured. Use Phone/Email login or configure GOOGLE_CLIENT_ID.',
    });
  }

  const { idToken, accessToken: googleAccessToken } = req.body as { idToken?: string; accessToken?: string };
  if (!idToken && !googleAccessToken) {
    return res.status(400).json({ error: 'GOOGLE_TOKEN_REQUIRED', message: 'Provide idToken or accessToken from Google Sign-In.' });
  }

  let email = '';
  let displayName = 'R ADDS User';
  let avatarUrl: string | undefined;

  try {
    if (idToken) {
      const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
      if (!infoRes.ok) return res.status(401).json({ error: 'INVALID_GOOGLE_TOKEN' });
      const info = (await infoRes.json()) as { aud?: string; email?: string; email_verified?: string; name?: string; picture?: string };
      if (info.aud !== process.env.GOOGLE_CLIENT_ID || !info.email) {
        return res.status(401).json({ error: 'GOOGLE_AUDIENCE_MISMATCH' });
      }
      email = info.email.toLowerCase();
      displayName = info.name || email.split('@')[0];
      avatarUrl = info.picture;
    } else if (googleAccessToken) {
      const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${googleAccessToken}` },
      });
      if (!userRes.ok) return res.status(401).json({ error: 'INVALID_GOOGLE_TOKEN' });
      const info = (await userRes.json()) as { email?: string; name?: string; picture?: string };
      if (!info.email) return res.status(401).json({ error: 'GOOGLE_EMAIL_MISSING' });
      email = info.email.toLowerCase();
      displayName = info.name || email.split('@')[0];
      avatarUrl = info.picture;
    }
  } catch {
    return res.status(502).json({ error: 'GOOGLE_VERIFICATION_FAILED' });
  }

  let user = await prisma.user.findFirst({
    where: { email },
    include: { categories: true },
  });

  if (!user) {
    const base = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 14) || 'user';
    const username = `${base}_${crypto.randomInt(100, 999)}`;
    user = await prisma.user.create({
      data: {
        username,
        displayName,
        email,
        emailVerified: true,
        avatarUrl,
        role: 'USER',
        primaryAccountType: 'Individual User',
        creatorProfile: { create: {} },
        categories: { create: [{ category: 'General User' }] },
        referralCode: { create: { code: `TF${crypto.randomInt(100000, 999999)}` } },
      },
      include: { categories: true },
    });
  } else if (!user.emailVerified) {
    await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true, ...(avatarUrl && !user.avatarUrl ? { avatarUrl } : {}) } });
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role, username: user.username });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role, username: user.username });
  await prisma.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  return res.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      emailVerified: true,
      role: user.role,
      language: user.language,
      isVerified: user.isVerified,
      categories: user.categories.map((c) => c.category),
    },
    accessToken,
    refreshToken,
  });
});

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (!refreshToken) {
    return res.status(400).json({ error: 'REFRESH_TOKEN_REQUIRED' });
  }
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as { id: string; role: string; username: string };
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const session = await prisma.userSession.findFirst({
      where: { userId: decoded.id, refreshTokenHash: hash, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    if (!session) {
      return res.status(401).json({ error: 'SESSION_REVOKED' });
    }
    const accessToken = signAccessToken({ id: decoded.id, role: decoded.role, username: decoded.username });
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: 'INVALID_REFRESH_TOKEN' });
  }
});

router.post('/logout', authenticate, async (req, res) => {
  await prisma.userSession.updateMany({
    where: { userId: req.user!.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return res.json({ loggedOut: true });
});

export default router;
