import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

function getIndiaDateString(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

async function getCoinBalances(userId: string) {
  const entries = await prisma.coinLedger.findMany({ where: { userId } });
  let available = 0;
  let pending = 0;
  let held = 0;
  let redeemed = 0;
  let reversed = 0;

  for (const e of entries) {
    if (e.status === 'APPROVED') available += e.coinDelta;
    else if (e.status === 'PENDING') pending += e.coinDelta;
    else if (e.status === 'HELD') held += e.coinDelta;
    else if (e.status === 'REDEEMED') redeemed += Math.abs(e.coinDelta);
    else if (e.status === 'REVERSED') reversed += Math.abs(e.coinDelta);
  }
  return { available, pending, held, redeemed, reversed };
}

router.get('/config', async (_req, res) => {
  const config = await prisma.coinConfig.findFirst();
  res.json(config);
});

router.get('/me', authenticate, async (req, res) => {
  const [config, balances, todayIst] = await Promise.all([
    prisma.coinConfig.findFirst(),
    getCoinBalances(req.user!.id),
    Promise.resolve(getIndiaDateString()),
  ]);

  const todayClaim = await prisma.coinLedger.findFirst({
    where: {
      userId: req.user!.id,
      sourceType: 'DAILY_SPONSORED_AD',
      awardDateIst: todayIst,
    },
  });

  const rate = config?.conversionRateInr ?? 100;
  const threshold = config?.redemptionThresholdCoins ?? 100;

  res.json({
    balances,
    equivalentCashInr: balances.available * rate,
    redemptionThresholdCoins: threshold,
    redemptionCashInr: config?.redemptionCashInr ?? 10000,
    progressPercent: Math.min(100, Math.round((balances.available / threshold) * 100)),
    todayIst,
    dailyAdClaimedToday: Boolean(todayClaim),
    config,
  });
});

router.get('/ledger', authenticate, async (req, res) => {
  const items = await prisma.coinLedger.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ items });
});

router.get('/daily-status', authenticate, async (req, res) => {
  const todayIst = getIndiaDateString();
  const [config, existing, reserve] = await Promise.all([
    prisma.coinConfig.findFirst(),
    prisma.coinLedger.findFirst({
      where: { userId: req.user!.id, sourceType: 'DAILY_SPONSORED_AD', awardDateIst: todayIst },
    }),
    prisma.rewardReserve.findFirst({ where: { status: 'ACTIVE' } }),
  ]);

  const remainingReserve = reserve ? reserve.fundedAmountInr - reserve.reservedInr - reserve.paidInr : 0;

  res.json({
    todayIst,
    enabled: Boolean(config?.enabled),
    alreadyClaimedToday: Boolean(existing),
    reserveAvailable: remainingReserve >= (config?.conversionRateInr ?? 100),
    disclosure:
      'Complete this eligible sponsored-ad preview to receive 1 Jai Shri Ram Coin today. One daily claim per eligible account. Do not click the advertiser or install anything to earn the coin.',
  });
});

router.post('/ad-sessions', authenticate, async (req, res) => {
  const todayIst = getIndiaDateString();
  const config = await prisma.coinConfig.findFirst();
  if (!config?.enabled) {
    return res.status(403).json({ error: 'COIN_CENTRE_DISABLED', message: 'Coin Centre is currently paused by Admin' });
  }

  const existing = await prisma.coinLedger.findFirst({
    where: { userId: req.user!.id, sourceType: 'DAILY_SPONSORED_AD', awardDateIst: todayIst },
  });
  if (existing) {
    return res.status(409).json({ error: 'DAILY_LIMIT_REACHED', message: 'Already claimed today (Asia/Kolkata)' });
  }

  const reserve = await prisma.rewardReserve.findFirst({ where: { status: 'ACTIVE' } });
  const remaining = reserve ? reserve.fundedAmountInr - reserve.reservedInr - reserve.paidInr : 0;
  if (remaining < config.conversionRateInr) {
    return res.status(409).json({ error: 'RESERVE_EXHAUSTED', message: 'Sponsor reward reserve is currently exhausted' });
  }

  const session = await prisma.adSession.create({
    data: {
      userId: req.user!.id,
      adCampaignTitle: 'TicketFree Direct-Sold Sponsored Preview',
      status: 'STARTED',
      awardDateIst: todayIst,
    },
  });

  return res.status(201).json({
    session,
    adCreative: {
      title: 'TicketFree Direct Sponsored Showcase',
      durationSec: 15,
      sponsorName: reserve?.sponsorName || 'TicketFree Sponsor Pool',
      disclosure: 'Direct-Sold Sponsored Ad • Not AdMob Rewarded Inventory',
    },
  });
});

// Signed server-to-server ad completion callback
router.post('/ad-sessions/provider-callback', async (req, res) => {
  const signature = req.headers['x-ad-signature'] as string | undefined;
  const secret = process.env.AD_PROVIDER_WEBHOOK_SECRET || 'ticketfree-dev-ad-webhook-secret-2026';
  const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');

  if (signature !== expected) {
    return res.status(401).json({ error: 'INVALID_AD_SIGNATURE', message: 'Signed provider verification failed' });
  }

  const { sessionId, providerEventId, eventType } = req.body as {
    sessionId: string;
    providerEventId: string;
    eventType: 'COMPLETED' | 'SKIPPED' | 'FAILED';
  };

  if (eventType !== 'COMPLETED') {
    await prisma.adSession.updateMany({ where: { id: sessionId }, data: { status: 'FAILED' } });
    return res.status(400).json({ error: 'AD_NOT_COMPLETED', message: 'Only completed ads qualify for a coin' });
  }

  const session = await prisma.adSession.findUnique({ where: { id: sessionId } });
  if (!session) return res.status(404).json({ error: 'SESSION_NOT_FOUND' });

  const config = await prisma.coinConfig.findFirst();
  const idempotencyKey = `daily-ad-${session.userId}-${session.awardDateIst}`;

  const existingLedger = await prisma.coinLedger.findUnique({ where: { idempotencyKey } });
  if (existingLedger) {
    return res.json({ idempotent: true, ledgerEntry: existingLedger });
  }

  const ledgerEntry = await prisma.$transaction(async (tx) => {
    await tx.adSession.update({
      where: { id: session.id },
      data: { status: 'VERIFIED', providerEventId },
    });
    return tx.coinLedger.create({
      data: {
        userId: session.userId,
        sourceType: 'DAILY_SPONSORED_AD',
        sourceId: session.id,
        coinDelta: config?.coinsPerDailyAd ?? 1,
        status: 'APPROVED',
        awardDateIst: session.awardDateIst,
        idempotencyKey,
        termsVersion: config?.termsVersion || 'v2.1-proposed',
        approvedAt: new Date(),
      },
    });
  });

  await prisma.notification.create({
    data: {
      userId: session.userId,
      type: 'COIN',
      title: '1 Jai Shri Ram Coin Credited',
      body: 'Your daily sponsored-ad completion was verified (+1 coin).',
      deepLink: '/coins',
    },
  });

  return res.json({ idempotent: false, ledgerEntry });
});

router.post('/payout-requests', authenticate, async (req, res) => {
  const { destination } = req.body as { destination?: string };
  if (!destination) return res.status(400).json({ error: 'DESTINATION_REQUIRED' });

  const config = await prisma.coinConfig.findFirst();
  if (!config?.cashRedemptionEnabled) {
    return res.status(403).json({
      error: 'REDEMPTION_PENDING_OWNER_APPROVAL',
      message: 'Cash redemption is disabled until commercial & compliance approval is enabled by Admin.',
    });
  }

  const balances = await getCoinBalances(req.user!.id);
  const threshold = config.redemptionThresholdCoins;
  if (balances.available < threshold) {
    return res.status(400).json({
      error: 'THRESHOLD_NOT_REACHED',
      message: `Minimum ${threshold} approved coins required (current: ${balances.available}).`,
    });
  }

  const payout = await prisma.$transaction(async (tx) => {
    await tx.coinLedger.create({
      data: {
        userId: req.user!.id,
        sourceType: 'REDEMPTION',
        coinDelta: -threshold,
        status: 'REDEEMED',
        idempotencyKey: `coin-redeem-${req.user!.id}-${crypto.randomUUID()}`,
        termsVersion: config.termsVersion,
      },
    });
    return tx.payoutRequest.create({
      data: {
        userId: req.user!.id,
        sourceLedger: 'COIN',
        amount: config.redemptionCashInr,
        coinAmount: threshold,
        destination,
        status: 'REQUESTED',
      },
    });
  });

  return res.status(201).json(payout);
});

// Convert approved coins to Withdrawable Wallet using Admin-configured rate (e.g. 100 Coins = ₹5)
router.post('/convert-to-wallet', authenticate, async (req, res) => {
  const { coinsToConvert } = req.body as { coinsToConvert?: number };
  const config = await prisma.coinConfig.findFirst();
  if (!config) return res.status(404).json({ error: 'COIN_CONFIG_MISSING' });

  const threshold = config.redemptionThresholdCoins;
  const amountCoins = coinsToConvert || threshold;
  if (amountCoins < threshold) {
    return res.status(400).json({
      error: 'BELOW_THRESHOLD',
      message: `Minimum ${threshold} coins required to convert.`,
    });
  }

  const balances = await getCoinBalances(req.user!.id);
  if (balances.available < amountCoins) {
    return res.status(400).json({ error: 'INSUFFICIENT_COINS' });
  }

  const inrValue = Math.round(((amountCoins / threshold) * config.redemptionCashInr) * 100) / 100;

  const result = await prisma.$transaction(async (tx) => {
    const coinEntry = await tx.coinLedger.create({
      data: {
        userId: req.user!.id,
        sourceType: 'REDEMPTION',
        coinDelta: -amountCoins,
        status: 'REDEEMED',
        idempotencyKey: `coin-to-wallet-${req.user!.id}-${crypto.randomUUID()}`,
        termsVersion: config.termsVersion,
      },
    });
    const walletEntry = await tx.walletLedgerEntry.create({
      data: {
        userId: req.user!.id,
        entryType: 'CREDIT',
        bucket: 'AVAILABLE',
        sourceCategory: 'COIN_REDEMPTION',
        amount: inrValue,
        reason: `Converted ${amountCoins} Coins to Wallet (₹${inrValue})`,
        referenceType: 'COIN_LEDGER',
        referenceId: coinEntry.id,
        idempotencyKey: `wallet-from-coin-${coinEntry.id}`,
      },
    });
    return { coinEntry, walletEntry, inrValue };
  });

  res.status(201).json(result);
});

export default router;
