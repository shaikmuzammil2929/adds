import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, async (req, res) => {
  const category = req.query.category as string | undefined;
  const campaigns = await prisma.campaign.findMany({
    where: {
      status: 'LIVE',
      ...(category && category !== 'ALL' ? { category } : {}),
    },
    include: {
      business: { select: { id: true, brandName: true, logoUrl: true, verificationStatus: true, city: true } },
      _count: { select: { participations: true, submissions: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items: campaigns });
});

router.get('/:id', optionalAuth, async (req, res) => {
  const campaign = await prisma.campaign.findUnique({
    where: { id: String(req.params.id) },
    include: {
      business: { select: { id: true, brandName: true, logoUrl: true, verificationStatus: true, city: true } },
      _count: { select: { participations: true, submissions: true } },
    },
  });
  if (!campaign) return res.status(404).json({ error: 'NOT_FOUND' });

  let hasParticipated = false;
  if (req.user) {
    const p = await prisma.campaignParticipation.findUnique({
      where: { campaignId_creatorId: { campaignId: campaign.id, creatorId: req.user.id } },
    });
    hasParticipated = Boolean(p);
  }
  return res.json({ ...campaign, hasParticipated });
});

router.post('/:id/participate', authenticate, async (req, res) => {
  const campaign = await prisma.campaign.findUnique({ where: { id: String(req.params.id) } });
  if (!campaign || campaign.status !== 'LIVE') {
    return res.status(400).json({ error: 'CAMPAIGN_NOT_LIVE', message: 'Campaign is not accepting participants' });
  }
  if (new Date() > campaign.submissionDeadline) {
    return res.status(400).json({ error: 'DEADLINE_PASSED', message: 'Submission deadline has passed' });
  }

  const existing = await prisma.campaignParticipation.findUnique({
    where: { campaignId_creatorId: { campaignId: campaign.id, creatorId: req.user!.id } },
  });
  if (existing) return res.json(existing);

  const participation = await prisma.campaignParticipation.create({
    data: { campaignId: campaign.id, creatorId: req.user!.id },
  });
  return res.status(201).json(participation);
});

router.post('/:id/submit', authenticate, async (req, res) => {
  const { videoId } = req.body as { videoId?: string };
  if (!videoId) return res.status(400).json({ error: 'VIDEO_ID_REQUIRED' });

  const campaign = await prisma.campaign.findUnique({ where: { id: String(req.params.id) } });
  if (!campaign || campaign.status !== 'LIVE') {
    return res.status(400).json({ error: 'CAMPAIGN_NOT_LIVE' });
  }
  if (new Date() > campaign.submissionDeadline) {
    return res.status(400).json({ error: 'DEADLINE_PASSED' });
  }

  const video = await prisma.video.findUnique({ where: { id: videoId } });
  if (!video || video.creatorId !== req.user!.id) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'You can only submit your own video' });
  }

  // Ensure participation exists
  await prisma.campaignParticipation.upsert({
    where: { campaignId_creatorId: { campaignId: campaign.id, creatorId: req.user!.id } },
    update: {},
    create: { campaignId: campaign.id, creatorId: req.user!.id },
  });

  // Mark video as sponsored per disclosure policy
  await prisma.video.update({
    where: { id: video.id },
    data: { isSponsored: true, disclosureText: campaign.disclosureText, campaignId: campaign.id },
  });

  const submission = await prisma.campaignSubmission.create({
    data: { campaignId: campaign.id, creatorId: req.user!.id, videoId: video.id },
  });
  return res.status(201).json(submission);
});

export default router;
