import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import { verifyRazorpaySignature } from '../adapters/providers';

const router = Router();

export async function computeWalletBalances(userId: string) {
  const entries = await prisma.walletLedgerEntry.findMany({ where: { userId } });
  const balances = {
    pending: 0,
    available: 0,
    paid: 0,
    held: 0,
    reversed: 0,
    monthlyVideoEarnings: 0,
    challengePrizeEarnings: 0,
    promoEarnings: 0,
    otherRewards: 0,
  };

  for (const e of entries) {
    const sign = e.entryType === 'CREDIT' || e.entryType === 'RELEASE' ? 1 : -1;
    const key = e.bucket.toLowerCase() as keyof typeof balances;
    if (key in balances) {
      balances[key] += sign * e.amount;
    }
    if (e.entryType === 'CREDIT') {
      if (e.sourceCategory === 'MONTHLY_MONETIZATION') balances.monthlyVideoEarnings += e.amount;
      else if (e.sourceCategory === 'CAMPAIGN_PRIZE') balances.challengePrizeEarnings += e.amount;
      else if (e.sourceCategory === 'PROMO_EARNING') balances.promoEarnings += e.amount;
      else if (e.sourceCategory === 'ADMIN_REWARD' || e.sourceCategory === 'COIN_REDEMPTION') balances.otherRewards += e.amount;
    }
  }
  return balances;
}

router.get('/wallet', authenticate, async (req, res) => {
  const [balances, profile, payouts, coinEntries] = await Promise.all([
    computeWalletBalances(req.user!.id),
    prisma.creatorProfile.findUnique({ where: { userId: req.user!.id } }),
    prisma.payoutRequest.findMany({
      where: { userId: req.user!.id, sourceLedger: 'CASH' },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.coinLedger.findMany({ where: { userId: req.user!.id, status: 'APPROVED' } }),
  ]);

  const coinBalance = coinEntries.reduce((s, c) => s + c.coinDelta, 0);

  res.json({
    balances: { ...balances, coinBalance },
    kycStatus: profile?.kycStatus || 'NOT_SUBMITTED',
    payouts,
  });
});

router.get('/wallet/transactions', authenticate, async (req, res) => {
  const entries = await prisma.walletLedgerEntry.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ items: entries });
});

router.post('/payouts', authenticate, async (req, res) => {
  const { amount, destination, method = 'UPI' } = req.body as {
    amount?: number;
    destination?: string;
    method?: string;
  };
  if (!amount || amount <= 0 || !destination) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Valid amount and payout destination required' });
  }

  const minSetting = await prisma.appSetting.findUnique({ where: { key: 'min_withdrawal_inr' } });
  const minWithdrawal = Number(minSetting?.value || 500);
  if (amount < minWithdrawal) {
    return res.status(400).json({
      error: 'BELOW_MINIMUM',
      message: `Minimum withdrawal amount is ₹${minWithdrawal}`,
    });
  }

  const balances = await computeWalletBalances(req.user!.id);
  if (balances.available < amount) {
    return res.status(400).json({ error: 'INSUFFICIENT_AVAILABLE_BALANCE' });
  }

  const profile = await prisma.creatorProfile.findUnique({ where: { userId: req.user!.id } });

  const payout = await prisma.$transaction(async (tx) => {
    await tx.walletLedgerEntry.create({
      data: {
        userId: req.user!.id,
        entryType: 'DEBIT',
        bucket: 'AVAILABLE',
        amount,
        reason: 'Withdrawal requested',
        referenceType: 'PAYOUT_REQUEST',
        idempotencyKey: `payout-debit-${req.user!.id}-${crypto.randomUUID()}`,
      },
    });
    await tx.walletLedgerEntry.create({
      data: {
        userId: req.user!.id,
        entryType: 'CREDIT',
        bucket: 'HELD',
        amount,
        reason: 'Held for payout processing',
        referenceType: 'PAYOUT_REQUEST',
        idempotencyKey: `payout-hold-${req.user!.id}-${crypto.randomUUID()}`,
      },
    });

    return tx.payoutRequest.create({
      data: {
        userId: req.user!.id,
        sourceLedger: 'CASH',
        method,
        amount,
        destination,
        kycStatus: profile?.kycStatus || 'NOT_SUBMITTED',
        status: 'REQUESTED',
      },
    });
  });

  return res.status(201).json(payout);
});

router.post('/payments/initiate', authenticate, async (req, res) => {
  const { businessId, purpose, referenceId, amount } = req.body as {
    businessId?: string;
    purpose?: string;
    referenceId?: string;
    amount?: number;
  };
  if (!businessId || !purpose || !amount || amount <= 0) {
    return res.status(400).json({ error: 'VALIDATION_ERROR' });
  }

  const payment = await prisma.payment.create({
    data: {
      businessId,
      purpose,
      referenceId: referenceId || null,
      amount,
      fees: Math.round(amount * 0.02 * 100) / 100,
      tax: Math.round(amount * 0.18 * 100) / 100,
      status: 'PENDING',
      idempotencyKey: `pay-${businessId}-${crypto.randomUUID()}`,
    },
  });

  return res.status(201).json({
    payment,
    gatewayConfigured: Boolean(process.env.PAYMENT_GATEWAY && process.env.PAYMENT_GATEWAY_KEY),
    message: 'Payment initiated. Complete server-to-server webhook verification to confirm.',
  });
});

router.post('/payments/webhook', async (req, res) => {
  const signature = req.headers['x-webhook-signature'] as string | undefined;
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || 'ticketfree-dev-payment-webhook-secret-2026';
  const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');

  if (signature !== expected) {
    return res.status(401).json({ error: 'INVALID_WEBHOOK_SIGNATURE' });
  }

  const { paymentId, status, gatewayRef } = req.body as {
    paymentId: string;
    status: 'PAID' | 'FAILED' | 'REFUNDED';
    gatewayRef?: string;
  };

  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return res.status(404).json({ error: 'PAYMENT_NOT_FOUND' });
  if (payment.status === 'PAID' && status === 'PAID') {
    return res.json({ idempotent: true, payment });
  }

  const updated = await prisma.payment.update({
    where: { id: paymentId },
    data: { status, gatewayRef: gatewayRef || payment.gatewayRef },
  });

  if (status === 'PAID' && payment.purpose === 'CAMPAIGN_FUNDING' && payment.referenceId) {
    await prisma.campaign.update({
      where: { id: payment.referenceId },
      data: { amountFunded: { increment: payment.amount }, status: 'SUBMITTED' },
    });
  }

  return res.json({ idempotent: false, payment: updated });
});

// Razorpay Order Creation & Server-Side Signature Verification
router.post('/payments/razorpay/order', authenticate, async (req, res) => {
  const { amountInr, businessId, purpose = 'AD_WALLET_DEPOSIT' } = req.body as {
    amountInr?: number;
    businessId?: string;
    purpose?: string;
  };
  if (!amountInr || amountInr <= 0) return res.status(400).json({ error: 'INVALID_AMOUNT' });

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.PAYMENT_GATEWAY_KEY;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.PAYMENT_GATEWAY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(503).json({ error: 'RAZORPAY_NOT_CONFIGURED' });
  }

  let orderId = `order_local_${Date.now()}`;
  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        receipt: `tf_${Date.now()}`,
      }),
    });
    if (rzpRes.ok) {
      const rzpData = (await rzpRes.json()) as { id: string };
      orderId = rzpData.id;
    }
  } catch {
    // Offline/sandbox fallback order reference
  }

  if (businessId) {
    await prisma.payment.create({
      data: {
        businessId,
        purpose,
        gateway: 'RAZORPAY',
        gatewayRef: orderId,
        amount: amountInr,
        status: 'PENDING',
        idempotencyKey: `rzp-ord-${orderId}`,
      },
    });
  }

  // Never return keySecret to frontend!
  return res.status(201).json({ orderId, amountInr, currency: 'INR', keyId });
});

router.post('/payments/razorpay/verify', authenticate, async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body as {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  };
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'MISSING_RAZORPAY_FIELDS' });
  }

  const valid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!valid) {
    return res.status(400).json({ error: 'INVALID_RAZORPAY_SIGNATURE' });
  }

  await prisma.payment.updateMany({
    where: { gatewayRef: razorpay_order_id },
    data: { status: 'PAID', gatewayRef: razorpay_payment_id },
  });

  return res.json({ verified: true, paymentId: razorpay_payment_id });
});

export default router;
