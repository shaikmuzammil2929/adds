import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

// Get active ads for a given placement (CREATOR_HUB_BAR, FEED, REELS, PROFILE, SHOP)
router.get('/', async (req, res) => {
  const placement = req.query.placement as string | undefined;
  const now = new Date();

  const ads = await prisma.advertisement.findMany({
    where: {
      status: 'ACTIVE',
      startDate: { lte: now },
      endDate: { gte: now },
      ...(placement ? { placement } : {}),
    },
    include: {
      business: { select: { id: true, brandName: true, logoUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  res.json({ items: ads });
});

// Track genuine ad events (IMPRESSION, VIEW, COMPLETE, CLICK) with duplicate filtering
router.post('/:id/events', optionalAuth, async (req, res) => {
  const adId = String(req.params.id);
  const { eventType, watchSec = 0, deviceHash } = req.body as {
    eventType: 'IMPRESSION' | 'VIEW' | 'COMPLETE' | 'CLICK';
    watchSec?: number;
    deviceHash?: string;
  };

  if (!['IMPRESSION', 'VIEW', 'COMPLETE', 'CLICK'].includes(eventType)) {
    return res.status(400).json({ error: 'INVALID_EVENT_TYPE' });
  }

  const ad = await prisma.advertisement.findUnique({ where: { id: adId } });
  if (!ad || ad.status !== 'ACTIVE') return res.status(404).json({ error: 'AD_NOT_ACTIVE' });

  // Anti-fraud duplicate check: same user/device cannot count repeated VIEW/CLICK within 5 mins
  let isGenuine = true;
  if (req.user?.id || deviceHash) {
    const recent = await prisma.adEvent.findFirst({
      where: {
        adId,
        eventType,
        createdAt: { gt: new Date(Date.now() - 5 * 60 * 1000) },
        ...(req.user?.id ? { userId: req.user.id } : { deviceHash }),
      },
    });
    if (recent) isGenuine = false;
  }

  if (eventType === 'VIEW' && ad.mediaType === 'VIDEO' && watchSec < 3) {
    isGenuine = false;
  }

  await prisma.adEvent.create({
    data: {
      adId,
      userId: req.user?.id || null,
      deviceHash: deviceHash || null,
      eventType,
      watchSec,
      isGenuine,
    },
  });

  if (isGenuine) {
    await prisma.advertisement.update({
      where: { id: adId },
      data: {
        ...(eventType === 'IMPRESSION' ? { impressions: { increment: 1 } } : {}),
        ...(eventType === 'VIEW' ? { genuineViews: { increment: 1 } } : {}),
        ...(eventType === 'COMPLETE' ? { completedViews: { increment: 1 } } : {}),
        ...(eventType === 'CLICK' ? { clicks: { increment: 1 } } : {}),
      },
    });
  }

  res.json({ recorded: true, isGenuine });
});

const DEFAULT_AD_PACKAGES = [
  {
    name: 'Image Pack — Starter',
    family: 'IMAGE_PACK',
    tier: 'Starter',
    description: '3 static promotional posters adapted for Feed & Story placements.',
    deliverablesJson: JSON.stringify(['3 Static Posters', 'Feed (1:1) & Story (9:16)', '2 Revisions']),
    turnaroundDays: 2,
    revisions: 2,
    productionFeeInr: 499,
    adSpendInr: 0,
  },
  {
    name: 'Video Pack — Single Promo Reel',
    family: 'VIDEO_PACK',
    tier: 'Single Reel',
    description: '1 high-impact 30s vertical promotional reel with captions & CTA.',
    deliverablesJson: JSON.stringify(['1 Vertical Reel (9:16)', 'Motion Captions & CTA', '2 Revisions']),
    turnaroundDays: 3,
    revisions: 2,
    productionFeeInr: 999,
    adSpendInr: 0,
  },
  {
    name: 'Promotion Pack — Local Reach',
    family: 'PROMOTION_PACK',
    tier: 'Local Reach',
    description: '7-day city/local-area campaign setup & performance reporting.',
    deliverablesJson: JSON.stringify(['Campaign Setup & Targeting', '7-Day Active Promotion', 'Verified Analytics Report']),
    turnaroundDays: 1,
    revisions: 1,
    productionFeeInr: 499,
    adSpendInr: 1000,
  },
  {
    name: 'Combo Pack — Business Launch',
    family: 'COMBO_PACK',
    tier: 'Launch',
    description: '4 posters + 2 promotional reels + 7-day managed local ad campaign.',
    deliverablesJson: JSON.stringify(['4 Image Creatives', '2 Short Reels', '7-Day Ad Campaign Setup']),
    turnaroundDays: 4,
    revisions: 3,
    productionFeeInr: 1499,
    adSpendInr: 1000,
  },
  {
    name: 'B2B Pack — Product & Dealer Connect',
    family: 'B2B_PACK',
    tier: 'Dealer Connect',
    description: 'Product catalogue creatives + B2B showcase video + enquiry lead campaign.',
    deliverablesJson: JSON.stringify(['6 Catalogue Creatives', '1 B2B Product Video', 'Lead Enquiry Campaign']),
    turnaroundDays: 5,
    revisions: 3,
    productionFeeInr: 2499,
    adSpendInr: 1500,
  },
];

router.get('/packages', async (_req, res) => {
  const count = await prisma.adPackage.count();
  if (count === 0) {
    await prisma.adPackage.createMany({ data: DEFAULT_AD_PACKAGES });
  }
  const items = await prisma.adPackage.findMany({ where: { isActive: true }, orderBy: { productionFeeInr: 'asc' } });
  res.json({ items });
});

router.post('/packages', authenticate, async (req, res) => {
  if (!['ADMIN', 'FINANCE_ADMIN'].includes(req.user!.role)) return res.status(403).json({ error: 'FORBIDDEN' });
  const pkg = await prisma.adPackage.create({
    data: {
      name: String(req.body.name || 'Custom Package'),
      family: String(req.body.family || 'COMBO_PACK'),
      tier: String(req.body.tier || 'Starter'),
      description: String(req.body.description || ''),
      deliverablesJson: JSON.stringify(Array.isArray(req.body.deliverables) ? req.body.deliverables : []),
      turnaroundDays: Number(req.body.turnaroundDays || 3),
      revisions: Number(req.body.revisions || 2),
      productionFeeInr: Number(req.body.productionFeeInr || 499),
      adSpendInr: Number(req.body.adSpendInr || 0),
    },
  });
  res.status(201).json({ package: pkg });
});

router.get('/orders', authenticate, async (req, res) => {
  const where = ['ADMIN', 'MODERATOR', 'FINANCE_ADMIN'].includes(req.user!.role) ? {} : { userId: req.user!.id };
  const items = await prisma.adPackageOrder.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json({ items });
});

router.post('/orders', authenticate, async (req, res) => {
  const pkgId = req.body.packageId ? String(req.body.packageId) : null;
  const pkg = pkgId ? await prisma.adPackage.findUnique({ where: { id: pkgId } }) : null;
  const productionFeeInr = pkg ? pkg.productionFeeInr : Number(req.body.productionFeeInr || 0);
  const adSpendInr = pkg ? pkg.adSpendInr : Number(req.body.adSpendInr || 0);
  const totalInr = productionFeeInr + adSpendInr;

  const order = await prisma.adPackageOrder.create({
    data: {
      userId: req.user!.id,
      packageId: pkg?.id || null,
      packageName: pkg?.name || String(req.body.packageName || 'Custom Promotion Bundle'),
      goal: String(req.body.goal || 'Brand Awareness'),
      businessName: String(req.body.businessName || 'My Business'),
      targetLocation: req.body.targetLocation ? String(req.body.targetLocation) : null,
      language: String(req.body.language || 'English'),
      briefText: req.body.briefText ? String(req.body.briefText) : null,
      assetsUrl: req.body.assetsUrl ? String(req.body.assetsUrl) : null,
      productionFeeInr,
      adSpendInr,
      totalInr,
      status: pkg ? 'IN_PRODUCTION' : 'QUOTE_REQUESTED',
    },
  });
  res.status(201).json({ order });
});

router.patch('/orders/:id', authenticate, async (req, res) => {
  if (!['ADMIN', 'MODERATOR', 'FINANCE_ADMIN'].includes(req.user!.role)) return res.status(403).json({ error: 'FORBIDDEN' });
  const order = await prisma.adPackageOrder.update({
    where: { id: String(req.params.id) },
    data: { status: String(req.body.status || 'IN_PRODUCTION') },
  });
  res.json({ order });
});

export default router;
