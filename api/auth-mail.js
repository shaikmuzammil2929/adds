const crypto = require('crypto');
const nodemailer = require('nodemailer');

const SIGN_SECRET = process.env.JWT_SECRET || process.env.SMTP_PASS || 'radds-serverless-mail-secret';

function signPayload(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SIGN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyPayload(token) {
  const [data, sig] = String(token || '').split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', SIGN_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function createTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  return {
    user,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const action = String(body.action || '');
  const email = String(body.email || '').trim().toLowerCase();

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Valid email address is required.' });
  }

  if (action === 'send-otp') {
    const cfg = createTransporter();
    if (!cfg) {
      return res.status(503).json({
        error: 'SMTP_UNCONFIGURED',
        message: 'Add SMTP_USER and SMTP_PASS in Vercel Environment Variables to send Gmail OTPs.',
      });
    }
    const code = String(crypto.randomInt(100000, 999999));
    const otpToken = signPayload({ email, code, exp: Date.now() + 10 * 60 * 1000 });
    try {
      await cfg.transporter.sendMail({
        from: `"R ADDS" <${cfg.user}>`,
        to: email,
        subject: 'R ADDS — Your Email Verification Code',
        text: `Your R ADDS verification code is ${code}. It expires in 10 minutes.`,
        html: `<div style="font-family:sans-serif;padding:20px;background:#0e0722;color:#fff;border-radius:12px;">
          <h2 style="color:#ec4899;margin:0 0 8px;">R ADDS Email Verification</h2>
          <p>Use the 6-digit code below to verify your email address:</p>
          <div style="font-size:28px;font-weight:900;letter-spacing:6px;color:#fbbf24;margin:16px 0;">${code}</div>
          <p style="font-size:12px;color:#cbd5e1;">This code expires in 10 minutes.</p>
        </div>`,
      });
      return res.status(200).json({ sent: true, email, otpToken });
    } catch (err) {
      return res.status(502).json({ error: 'SMTP_SEND_FAILED', message: err.message || 'SMTP send failed.' });
    }
  }

  if (action === 'verify-otp') {
    const code = String(body.code || '').trim();
    const parsed = verifyPayload(body.otpToken);
    if (!parsed || parsed.email !== email || parsed.code !== code) {
      return res.status(400).json({ error: 'INVALID_OTP', message: 'Invalid or expired verification code.' });
    }
    return res.status(200).json({ verified: true, email });
  }

  if (action === 'forgot-password') {
    const cfg = createTransporter();
    if (!cfg) {
      return res.status(503).json({
        error: 'SMTP_UNCONFIGURED',
        message: 'Add SMTP_USER and SMTP_PASS in Vercel Environment Variables to send reset links.',
      });
    }
    const token = signPayload({ email, purpose: 'reset', exp: Date.now() + 15 * 60 * 1000 });
    const frontendUrl = (process.env.FRONTEND_URL || 'https://adds-pxua.vercel.app').replace(/\/+$/, '');
    const resetLink = `${frontendUrl}/?resetToken=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
    try {
      await cfg.transporter.sendMail({
        from: `"R ADDS" <${cfg.user}>`,
        to: email,
        subject: 'R ADDS — Reset Your Password',
        text: `Reset your R ADDS password (valid 15 mins): ${resetLink}`,
        html: `<div style="font-family:sans-serif;padding:20px;background:#0e0722;color:#fff;border-radius:12px;">
          <h2 style="color:#ec4899;margin:0 0 8px;">Reset Your R ADDS Password</h2>
          <p>Click the button below to choose a new password (valid for 15 minutes):</p>
          <p style="margin:20px 0;">
            <a href="${resetLink}" style="background:#ec4899;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700;">Reset Password</a>
          </p>
          <p style="font-size:12px;color:#cbd5e1;">Or copy this reset token: <code>${token}</code></p>
        </div>`,
      });
      return res.status(200).json({ sent: true, email });
    } catch (err) {
      return res.status(502).json({ error: 'SMTP_SEND_FAILED', message: err.message || 'SMTP send failed.' });
    }
  }

  if (action === 'reset-password') {
    const parsed = verifyPayload(body.token);
    const newPassword = String(body.newPassword || '');
    if (!parsed || parsed.email !== email || parsed.purpose !== 'reset' || newPassword.length < 6) {
      return res.status(400).json({ error: 'INVALID_RESET_TOKEN', message: 'Invalid or expired reset link/token.' });
    }
    return res.status(200).json({ reset: true, email });
  }

  return res.status(400).json({ error: 'UNKNOWN_ACTION' });
};
