import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, async (req, res) => {
  const category = req.query.category as string | undefined;
  const campaigns = await prisma.campaign.findMany({
    where: {
      status: { in: ['LIVE', 'ACCEPTING_SUBMISSIONS', 'PROMOTION_ACTIVE', 'COMPLETED'] },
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
  if (!campaign || !['LIVE', 'ACCEPTING_SUBMISSIONS'].includes(campaign.status)) {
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
  const { videoId, caption } = req.body as { videoId?: string; caption?: string };
  if (!videoId) return res.status(400).json({ error: 'VIDEO_ID_REQUIRED' });

  const campaign = await prisma.campaign.findUnique({ where: { id: String(req.params.id) } });
  if (!campaign || !['LIVE', 'ACCEPTING_SUBMISSIONS'].includes(campaign.status)) {
    return res.status(400).json({ error: 'CAMPAIGN_NOT_LIVE', message: 'Campaign is not accepting submissions' });
  }
  if (new Date() > campaign.submissionDeadline) {
    return res.status(400).json({ error: 'DEADLINE_PASSED', message: 'Submission deadline has passed. Late entries are blocked.' });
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

  const isImmediatePublish = new Date() >= campaign.publishingStartDate;

  // Mark video as sponsored & keep private until simultaneous publishingStartDate
  await prisma.video.update({
    where: { id: video.id },
    data: {
      isSponsored: true,
      disclosureText: campaign.disclosureText,
      campaignId: campaign.id,
      visibility: isImmediatePublish ? 'PUBLIC' : 'PRIVATE',
    },
  });

  const submission = await prisma.campaignSubmission.create({
    data: {
      campaignId: campaign.id,
      creatorId: req.user!.id,
      videoId: video.id,
      caption: caption || video.caption,
      reviewStatus: 'APPROVED',
      isPublic: isImmediatePublish,
      publishedAt: isImmediatePublish ? new Date() : null,
    },
  });

  await prisma.notification.create({
    data: {
      userId: req.user!.id,
      type: 'CAMPAIGN',
      title: 'Submission Received',
      body: `Your entry for "${campaign.title}" was submitted. ${isImmediatePublish ? 'Published!' : `Scheduled for simultaneous release on ${campaign.publishingStartDate.toDateString()}.`}`,
    },
  });

  return res.status(201).json(submission);
});

router.get('/:id/rankings', async (req, res) => {
  const submissions = await prisma.campaignSubmission.findMany({
    where: { campaignId: String(req.params.id), isPublic: true },
    include: {
      creator: { select: { id: true, username: true, displayName: true, isVerified: true } },
      video: { select: { id: true, title: true, playbackUrl: true, thumbnailUrl: true, verifiedViews: true } },
    },
    orderBy: [{ campaignViews: 'desc' }, { submittedAt: 'asc' }],
  });
  res.json({ items: submissions });
});

export default router;
