import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { optionalAuth } from '../middleware/auth';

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

export default router;
