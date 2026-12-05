import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/me', authenticate, async (req, res) => {
  let codeRecord = await prisma.referralCode.findUnique({ where: { referrerUserId: req.user!.id } });
  if (!codeRecord) {
    codeRecord = await prisma.referralCode.create({
      data: {
        referrerUserId: req.user!.id,
        code: `TF${req.user!.username.slice(0, 4).toUpperCase()}${crypto.randomInt(1000, 9999)}`,
      },
    });
  }

  const attributions = await prisma.referralAttribution.findMany({
    where: { referralCodeId: codeRecord.id },
    orderBy: { createdAt: 'desc' },
  });

  const config = await prisma.coinConfig.findFirst();

  res.json({
    code: codeRecord.code,
    shareLink: `https://ticketfree.app/invite/${codeRecord.code}`,
    coinsPerReferral: config?.coinsPerReferral ?? 3,
    stats: {
      totalInvited: attributions.length,
      pending: attributions.filter((a) => a.qualificationState === 'PENDING').length,
      approved: attributions.filter((a) => a.qualificationState === 'APPROVED').length,
      rejected: attributions.filter((a) => a.qualificationState === 'REJECTED' || a.qualificationState === 'FRAUD_HOLD').length,
      coinsEarned: attributions.reduce((sum, a) => sum + a.coinsAwarded, 0),
    },
    history: attributions.map((a) => ({
      id: a.id,
      maskedName: a.maskedName,
      status: a.qualificationState,
      coinsAwarded: a.coinsAwarded,
      rejectionReason: a.rejectionReason,
      createdAt: a.createdAt,
    })),
  });
});

router.post('/qualify/:attributionId', authenticate, async (req, res) => {
  // Admin or server-side qualification trigger
  if (!['ADMIN', 'FINANCE_ADMIN'].includes(req.user!.role)) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const attr = await prisma.referralAttribution.findUnique({
    where: { id: String(req.params.attributionId) },
    include: { referralCode: true },
  });
  if (!attr) return res.status(404).json({ error: 'NOT_FOUND' });
  if (attr.qualificationState === 'APPROVED') {
    return res.json({ idempotent: true, attribution: attr });
  }

  const config = await prisma.coinConfig.findFirst();
  const coins = config?.coinsPerReferral ?? 3;

  const updated = await prisma.$transaction(async (tx) => {
    const resAttr = await tx.referralAttribution.update({
      where: { id: attr.id },
      data: { qualificationState: 'APPROVED', coinsAwarded: coins },
    });
    await tx.coinLedger.create({
      data: {
        userId: attr.referralCode.referrerUserId,
        sourceType: 'REFERRAL',
        sourceId: attr.id,
        coinDelta: coins,
        status: 'APPROVED',
        idempotencyKey: `referral-${attr.id}`,
        termsVersion: config?.termsVersion || 'v2.1-proposed',
        approvedAt: new Date(),
      },
    });
    return resAttr;
  });

  return res.json({ attribution: updated });
});

export default router;
