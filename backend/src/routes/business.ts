import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, writeAuditLog } from '../middleware/auth';
import { getProviderStatuses } from '../adapters/providers';

const router = Router();

async function getUserBusiness(userId: string) {
  const membership = await prisma.businessMember.findFirst({
    where: { userId, status: 'ACTIVE' },
    include: { business: true },
  });
  if (membership) return { business: membership.business, memberRole: membership.role };

  const owned = await prisma.business.findFirst({ where: { ownerUserId: userId } });
  if (owned) return { business: owned, memberRole: 'OWNER' };
  return null;
}

const registerBusinessSchema = z.object({
  legalName: z.string().min(2),
  brandName: z.string().min(2),
  category: z.string().min(2),
  description: z.string().min(5),
  phone: z.string().min(8),
  whatsappNumber: z.string().min(8),
  email: z.string().email().optional(),
  address: z.string().min(4),
  city: z.string().min(2),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  deliveryMode: z.enum(['DELIVERY', 'PICKUP', 'BOTH']).default('BOTH'),
  deliveryRadiusKm: z.number().int().min(1).max(25).default(5),
});

router.post('/register', authenticate, async (req, res) => {
  const parsed = registerBusinessSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
  }

  const business = await prisma.business.create({
    data: {
      ...parsed.data,
      ownerUserId: req.user!.id,
      verificationStatus: 'SUBMITTED',
      members: {
        create: { userId: req.user!.id, role: 'OWNER', status: 'ACTIVE' },
      },
    },
  });

  await prisma.user.update({ where: { id: req.user!.id }, data: { role: 'BUSINESS_OWNER' } });
  return res.status(201).json(business);
});

router.get('/me', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const full = await prisma.business.findUnique({
    where: { id: ctx.business.id },
    include: {
      documents: true,
      members: { include: { user: { select: { id: true, username: true, displayName: true, email: true } } } },
      _count: { select: { campaigns: true, listings: true, payments: true } },
    },
  });
  return res.json({ memberRole: ctx.memberRole, business: full });
});

router.patch('/me', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const { brandName, description, phone, whatsappNumber, address, city, deliveryMode, deliveryRadiusKm } = req.body;
  const updated = await prisma.business.update({
    where: { id: ctx.business.id },
    data: {
      ...(brandName ? { brandName } : {}),
      ...(description ? { description } : {}),
      ...(phone ? { phone } : {}),
      ...(whatsappNumber ? { whatsappNumber } : {}),
      ...(address ? { address } : {}),
      ...(city ? { city } : {}),
      ...(deliveryMode ? { deliveryMode } : {}),
      ...(deliveryRadiusKm ? { deliveryRadiusKm: Number(deliveryRadiusKm) } : {}),
    },
  });
  return res.json(updated);
});

router.post('/documents', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const { docType, fileUrl } = req.body as { docType?: string; fileUrl?: string };
  if (!docType || !fileUrl) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const doc = await prisma.businessDocument.create({
    data: { businessId: ctx.business.id, docType, fileUrl },
  });
  await prisma.business.update({
    where: { id: ctx.business.id },
    data: { verificationStatus: 'UNDER_REVIEW' },
  });
  return res.status(201).json(doc);
});

router.get('/campaigns', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const campaigns = await prisma.campaign.findMany({
    where: { businessId: ctx.business.id },
    include: { _count: { select: { participations: true, submissions: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ items: campaigns });
});

router.post('/campaigns', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });
  if (ctx.business.verificationStatus !== 'APPROVED') {
    return res.status(403).json({
      error: 'BUSINESS_NOT_VERIFIED',
      message: 'Business must be approved by Admin before publishing campaigns.',
    });
  }

  const {
    title, description, category, objective, brief, requiredMessage,
    referenceVideoUrl, rewardAmount, verifiedViewTarget, winnerSlots,
    totalBudget, startDate, endDate, submissionDeadline, termsText,
  } = req.body;

  if (!title || !brief || !rewardAmount || !verifiedViewTarget || !totalBudget) {
    return res.status(400).json({ error: 'MISSING_MANDATORY_CAMPAIGN_FIELDS' });
  }

  const slots = Number(winnerSlots || 1);
  const maxLiability = Number(rewardAmount) * slots;
  if (Number(totalBudget) < maxLiability) {
    return res.status(400).json({
      error: 'UNDERFUNDED_CAMPAIGN_BUDGET',
      message: `Total budget (₹${totalBudget}) cannot be less than maximum reward liability (₹${maxLiability}).`,
    });
  }

  const campaign = await prisma.campaign.create({
    data: {
      businessId: ctx.business.id,
      title,
      description: description || brief,
      category: category || 'Product',
      objective: objective || 'AWARENESS',
      brief,
      requiredMessage: requiredMessage || 'Check out our product on TicketFree!',
      referenceVideoUrl: referenceVideoUrl || null,
      rewardAmount: Number(rewardAmount),
      verifiedViewTarget: Number(verifiedViewTarget),
      winnerSlots: slots,
      maxLiability,
      totalBudget: Number(totalBudget),
      status: 'PAYMENT_PENDING',
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(Date.now() + 14 * 86400000),
      submissionDeadline: submissionDeadline ? new Date(submissionDeadline) : new Date(Date.now() + 14 * 86400000),
      termsText: termsText || 'Standard TicketFree Campaign Creator Terms apply.',
    },
  });

  return res.status(201).json(campaign);
});

router.get('/campaigns/:id/submissions', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const campaign = await prisma.campaign.findUnique({ where: { id: String(req.params.id) } });
  if (!campaign || campaign.businessId !== ctx.business.id) {
    return res.status(403).json({ error: 'FORBIDDEN_WORKSPACE_ISOLATION' });
  }

  const submissions = await prisma.campaignSubmission.findMany({
    where: { campaignId: campaign.id },
    include: {
      creator: { select: { id: true, username: true, displayName: true, isVerified: true } },
      video: true,
    },
    orderBy: { submittedAt: 'desc' },
  });
  return res.json({ items: submissions });
});

router.get('/listings', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const listings = await prisma.localListing.findMany({
    where: { businessId: ctx.business.id },
    orderBy: { updatedAt: 'desc' },
  });
  return res.json({ items: listings });
});

router.post('/listings', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const {
    listingType, title, description, category, price, priceLabel,
    offerText, availability, imageUrl, videoUrl, externalUrl, specs, deliveryInfo, stockCount,
  } = req.body;
  if (!title || !description) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const listing = await prisma.localListing.create({
    data: {
      businessId: ctx.business.id,
      listingType: listingType || 'PRODUCT',
      title,
      description,
      category: category || ctx.business.category,
      price: price ? Number(price) : null,
      priceLabel: priceLabel || (price ? `₹${price}` : 'Price on enquiry'),
      offerText: offerText || null,
      availability: availability || 'IN_STOCK',
      imageUrl: imageUrl || null,
      videoUrl: videoUrl || null,
      externalUrl: externalUrl || null,
      specs: specs || null,
      deliveryInfo: deliveryInfo || null,
      stockCount: stockCount !== undefined ? Number(stockCount) : 10,
    },
  });
  return res.status(201).json(listing);
});

// Business Advertising Wallet (strictly separated from creator withdrawable wallet)
router.get('/ad-wallet', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const entries = await prisma.adWalletEntry.findMany({
    where: { businessId: ctx.business.id },
    orderBy: { createdAt: 'desc' },
  });

  let availableInr = 0;
  let totalDepositedInr = 0;
  let totalSpentInr = 0;
  for (const e of entries) {
    if (e.status !== 'COMPLETED') continue;
    if (e.entryType === 'DEPOSIT' || e.entryType === 'REFUND') {
      availableInr += e.amountInr;
      if (e.entryType === 'DEPOSIT') totalDepositedInr += e.amountInr;
    } else if (e.entryType === 'SPEND' || e.entryType === 'WITHDRAWAL') {
      availableInr -= e.amountInr;
      if (e.entryType === 'SPEND') totalSpentInr += e.amountInr;
    }
  }

  const ads = await prisma.advertisement.findMany({
    where: { businessId: ctx.business.id },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({
    availableInr,
    totalDepositedInr,
    totalSpentInr,
    entries,
    ads,
  });
});

router.post('/ad-wallet/deposit', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const { amountInr, gatewayRef } = req.body as { amountInr?: number; gatewayRef?: string };
  if (!amountInr || amountInr <= 0) return res.status(400).json({ error: 'INVALID_AMOUNT' });

  const entry = await prisma.adWalletEntry.create({
    data: {
      businessId: ctx.business.id,
      entryType: 'DEPOSIT',
      amountInr: Number(amountInr),
      status: 'COMPLETED',
      gatewayRef: gatewayRef || `gw-${Date.now()}`,
      description: `Advertising wallet deposit ₹${amountInr}`,
      idempotencyKey: `ad-dep-${ctx.business.id}-${Date.now()}-${Math.random()}`,
    },
  });
  return res.status(201).json(entry);
});

router.post('/promote-listing', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const {
    campaignName, listingId, mediaType = 'IMAGE', mediaUrl, destinationUrl,
    placement = 'CREATOR_HUB_BAR', totalBudget = 500, durationDays = 7, description,
  } = req.body;

  if (!campaignName || !mediaUrl) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const entries = await prisma.adWalletEntry.findMany({ where: { businessId: ctx.business.id, status: 'COMPLETED' } });
  const available = entries.reduce((s, e) => s + (e.entryType === 'DEPOSIT' || e.entryType === 'REFUND' ? e.amountInr : -e.amountInr), 0);
  if (available < Number(totalBudget)) {
    return res.status(400).json({
      error: 'INSUFFICIENT_AD_WALLET',
      message: `Ad Wallet balance (₹${available}) is less than budget (₹${totalBudget}). Deposit funds first.`,
    });
  }

  const start = new Date();
  const end = new Date(Date.now() + Number(durationDays) * 86400000);

  const result = await prisma.$transaction(async (tx) => {
    const ad = await tx.advertisement.create({
      data: {
        businessId: ctx.business.id,
        title: campaignName,
        description: description || `Promoted by ${ctx.business.brandName}`,
        mediaType,
        mediaUrl,
        destinationUrl: destinationUrl || `/shop/${ctx.business.id}`,
        placement,
        budgetInr: Number(totalBudget),
        status: 'ACTIVE',
        startDate: start,
        endDate: end,
      },
    });
    await tx.adWalletEntry.create({
      data: {
        businessId: ctx.business.id,
        entryType: 'SPEND',
        amountInr: Number(totalBudget),
        status: 'COMPLETED',
        description: `Promoted "${campaignName}" (${placement})`,
        idempotencyKey: `ad-spend-${ad.id}`,
      },
    });
    return ad;
  });

  return res.status(201).json(result);
});

router.get('/team', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const members = await prisma.businessMember.findMany({
    where: { businessId: ctx.business.id },
    include: { user: { select: { id: true, username: true, displayName: true, email: true } } },
  });
  return res.json({ items: members });
});

router.post('/team', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx || ctx.memberRole !== 'OWNER') return res.status(403).json({ error: 'OWNER_ONLY' });

  const { identifier, role } = req.body as { identifier?: string; role?: string };
  if (!identifier) return res.status(400).json({ error: 'IDENTIFIER_REQUIRED' });

  const user = await prisma.user.findFirst({
    where: { OR: [{ email: identifier }, { username: identifier }, { phone: identifier }] },
  });
  if (!user) return res.status(404).json({ error: 'USER_NOT_FOUND' });

  const member = await prisma.businessMember.upsert({
    where: { businessId_userId: { businessId: ctx.business.id, userId: user.id } },
    update: { role: role || 'MANAGER' },
    create: { businessId: ctx.business.id, userId: user.id, role: role || 'MANAGER' },
  });
  return res.status(201).json(member);
});

router.get('/ad-requests', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const items = await prisma.managedAdRequest.findMany({
    where: { businessId: ctx.business.id },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ items });
});

router.post('/ad-requests', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const { adType, brief } = req.body as { adType?: string; brief?: string };
  if (!adType || !brief) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const item = await prisma.managedAdRequest.create({
    data: { businessId: ctx.business.id, adType, brief },
  });
  return res.status(201).json(item);
});

router.get('/ai-studio/jobs', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const items = await prisma.aIStudioJob.findMany({
    where: { businessId: ctx.business.id },
    orderBy: { createdAt: 'desc' },
  });
  const aiStatus = getProviderStatuses().find((p) => p.name === 'AI Advertisement Studio');
  return res.json({ providerConfigured: Boolean(aiStatus?.configured), items });
});

router.post('/ai-studio/jobs', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const { jobType, prompt, aspectRatio } = req.body as { jobType?: string; prompt?: string; aspectRatio?: string };
  if (!jobType || !prompt) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const aiStatus = getProviderStatuses().find((p) => p.name === 'AI Advertisement Studio');
  const job = await prisma.aIStudioJob.create({
    data: {
      businessId: ctx.business.id,
      jobType,
      prompt,
      aspectRatio: aspectRatio || '9:16',
      provider: aiStatus?.configured ? aiStatus.provider : 'UNCONFIGURED',
      status: aiStatus?.configured ? 'QUEUED' : 'PENDING_PROVIDER',
    },
  });

  return res.status(201).json({
    job,
    providerConfigured: Boolean(aiStatus?.configured),
    message: aiStatus?.configured
      ? 'AI generation job queued.'
      : 'AI Studio provider credentials (AI_STUDIO_PROVIDER, AI_STUDIO_API_KEY) are not configured. Job saved in queue without fake output.',
  });
});

router.get('/payments', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const payments = await prisma.payment.findMany({
    where: { businessId: ctx.business.id },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ items: payments });
});

router.get('/analytics', authenticate, async (req, res) => {
  const ctx = await getUserBusiness(req.user!.id);
  if (!ctx) return res.status(404).json({ error: 'NO_BUSINESS_WORKSPACE' });

  const campaigns = await prisma.campaign.findMany({
    where: { businessId: ctx.business.id },
    include: {
      submissions: { include: { video: true } },
    },
  });

  const totalBudget = campaigns.reduce((s, c) => s + c.totalBudget, 0);
  const totalSpent = campaigns.reduce((s, c) => s + c.amountSpent, 0);
  const totalSubmissions = campaigns.reduce((s, c) => s + c.submissions.length, 0);
  const totalRawViews = campaigns.reduce(
    (s, c) => s + c.submissions.reduce((vs, sub) => vs + sub.video.rawViews, 0),
    0
  );
  const totalVerifiedViews = campaigns.reduce(
    (s, c) => s + c.submissions.reduce((vs, sub) => vs + sub.video.verifiedViews, 0),
    0
  );

  return res.json({
    summary: {
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter((c) => c.status === 'LIVE').length,
      totalBudget,
      totalSpent,
      remainingBudget: totalBudget - totalSpent,
      totalSubmissions,
      totalRawViews,
      totalVerifiedViews,
    },
    campaigns,
  });
});

export default router;
