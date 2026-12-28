import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const Razorpay = require('razorpay');

const router = Router();

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.PAYMENT_GATEWAY_KEY;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.PAYMENT_GATEWAY_SECRET;
  if (!keyId || !keySecret) return null;
  return { rzp: new Razorpay({ key_id: keyId, key_secret: keySecret }), keyId, keySecret };
}

router.post('/create-order', optionalAuth, async (req, res) => {
  const { amountInr, purpose = 'PRODUCT_LISTING' } = req.body as { amountInr?: number; purpose?: string };
  const amount = Math.round(Number(amountInr || 0) * 100);
  if (!amount || amount < 100) {
    return res.status(400).json({ error: 'INVALID_AMOUNT', message: 'Minimum amount is ₹1.' });
  }

  const client = getRazorpayInstance();
  if (client) {
    try {
      const order = await client.rzp.orders.create({
        amount,
        currency: 'INR',
        receipt: `radds_${purpose}_${Date.now()}`,
      });
      return res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: client.keyId });
    } catch (err: any) {
      return res.status(502).json({ error: 'RAZORPAY_ORDER_FAILED', message: err.message });
    }
  }

  return res.json({
    orderId: `order_sandbox_${Date.now()}`,
    amount,
    currency: 'INR',
    keyId: process.env.RAZORPAY_KEY_ID || null,
    sandbox: true,
  });
});

router.post('/verify', optionalAuth, async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amountInr = 50, purpose = 'PRODUCT_LISTING' } =
    req.body as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      amountInr?: number;
      purpose?: string;
    };

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'MISSING_PAYMENT_FIELDS' });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.PAYMENT_GATEWAY_SECRET;
  if (!secret) {
    return res.status(503).json({ verified: false, error: 'RAZORPAY_SECRET_NOT_CONFIGURED' });
  }

  const expected = crypto.createHmac('sha256', secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  if (expected !== razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'INVALID_SIGNATURE' });
  }

  if (req.user?.id) {
    const biz = await prisma.business.findFirst({ where: { owner: { id: req.user.id } } });
    if (biz) {
      await prisma.payment.create({
        data: {
          businessId: biz.id,
          purpose,
          amount: Number(amountInr),
          gateway: 'RAZORPAY',
          gatewayRef: razorpay_payment_id,
          status: 'PAID',
          idempotencyKey: razorpay_order_id,
        },
      });
    }
    await prisma.auditLog.create({
      data: {
        actorId: req.user.id,
        action: 'RAZORPAY_PAYMENT_VERIFIED',
        entity: 'Payment',
        entityId: razorpay_payment_id,
        afterState: JSON.stringify({ orderId: razorpay_order_id, amountInr, purpose }),
      },
    });
  }

  return res.json({ verified: true, paymentId: razorpay_payment_id });
});

router.get('/history', authenticate, async (req, res) => {
  const biz = await prisma.business.findFirst({ where: { owner: { id: req.user!.id } } });
  const items = biz
    ? await prisma.payment.findMany({
        where: { businessId: biz.id },
        orderBy: { createdAt: 'desc' },
        take: 50,
      })
    : [];
  res.json({ items });
});

export default router;
