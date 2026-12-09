import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import { computeWalletBalances } from './wallet';

const router = Router();

// Public shop browsing (all active shops & products/services)
router.get('/shops', async (req, res) => {
  const q = (req.query.q as string) || '';
  const shops = await prisma.business.findMany({
    where: {
      verificationStatus: 'APPROVED',
      ...(q ? { OR: [{ brandName: { contains: q } }, { category: { contains: q } }] } : {}),
    },
    include: {
      listings: { where: { status: 'ACTIVE' }, orderBy: { updatedAt: 'desc' } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items: shops });
});

// Cart Operations
router.get('/cart', authenticate, async (req, res) => {
  const items = await prisma.cartItem.findMany({
    where: { userId: req.user!.id },
    include: {
      listing: {
        include: { business: { select: { id: true, brandName: true, whatsappNumber: true } } },
      },
    },
  });
  const totalInr = items.reduce((s, it) => s + (it.listing.price || 0) * it.quantity, 0);
  res.json({ items, totalInr });
});

router.post('/cart', authenticate, async (req, res) => {
  const { listingId, quantity = 1 } = req.body as { listingId?: string; quantity?: number };
  if (!listingId) return res.status(400).json({ error: 'LISTING_ID_REQUIRED' });

  const item = await prisma.cartItem.upsert({
    where: { userId_listingId: { userId: req.user!.id, listingId } },
    update: { quantity: { increment: quantity } },
    create: { userId: req.user!.id, listingId, quantity },
  });
  res.status(201).json(item);
});

router.delete('/cart/:id', authenticate, async (req, res) => {
  await prisma.cartItem.deleteMany({
    where: { id: String(req.params.id), userId: req.user!.id },
  });
  res.json({ removed: true });
});

// Buy Now / Checkout using Atomic Wallet Balance OR External URL / WhatsApp Inquiry
router.post('/orders', authenticate, async (req, res) => {
  const { listingId, quantity = 1, paymentMethod = 'WALLET' } = req.body as {
    listingId: string;
    quantity?: number;
    paymentMethod?: 'WALLET' | 'EXTERNAL_URL' | 'WHATSAPP_INQUIRY';
  };

  const listing = await prisma.localListing.findUnique({
    where: { id: listingId },
    include: { business: true },
  });
  if (!listing) return res.status(404).json({ error: 'LISTING_NOT_FOUND' });

  const totalInr = (listing.price || 0) * quantity;

  if (paymentMethod === 'EXTERNAL_URL') {
    if (!listing.externalUrl) return res.status(400).json({ error: 'NO_EXTERNAL_URL' });
    const order = await prisma.shopOrder.create({
      data: {
        buyerId: req.user!.id,
        businessId: listing.businessId,
        totalInr,
        paymentMethod: 'EXTERNAL_URL',
        status: 'REDIRECTED',
        itemsJson: JSON.stringify([{ listingId, title: listing.title, quantity, price: listing.price }]),
      },
    });
    return res.status(201).json({ order, externalUrl: listing.externalUrl });
  }

  if (paymentMethod === 'WHATSAPP_INQUIRY') {
    const cleanPhone = listing.business.whatsappNumber.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      `Hi ${listing.business.brandName}, I want to order ${quantity}x "${listing.title}" (${listing.priceLabel}) via R ADDS Shop.`
    );
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${msg}`;
    const order = await prisma.shopOrder.create({
      data: {
        buyerId: req.user!.id,
        businessId: listing.businessId,
        totalInr,
        paymentMethod: 'WHATSAPP_INQUIRY',
        status: 'INQUIRY_SENT',
        itemsJson: JSON.stringify([{ listingId, title: listing.title, quantity, price: listing.price }]),
      },
    });
    await prisma.notification.create({
      data: {
        userId: listing.business.ownerUserId,
        type: 'SYSTEM',
        title: 'New Shop Inquiry',
        body: `@${req.user!.username} enquired about ${quantity}x ${listing.title}`,
      },
    });
    return res.status(201).json({ order, whatsappUrl, note: 'Inquiry logged. Complete payment & delivery directly with shop.' });
  }

  // WALLET checkout (Atomic transaction preventing double spending)
  if (totalInr <= 0) return res.status(400).json({ error: 'INVALID_PRICE_FOR_WALLET_CHECKOUT' });
  const balances = await computeWalletBalances(req.user!.id);
  if (balances.available < totalInr) {
    return res.status(400).json({
      error: 'INSUFFICIENT_WALLET_BALANCE',
      message: `Available balance ₹${balances.available} is less than order total ₹${totalInr}.`,
    });
  }

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.shopOrder.create({
      data: {
        buyerId: req.user!.id,
        businessId: listing.businessId,
        totalInr,
        paymentMethod: 'WALLET',
        status: 'CONFIRMED',
        itemsJson: JSON.stringify([{ listingId, title: listing.title, quantity, price: listing.price }]),
      },
    });

    await tx.walletLedgerEntry.create({
      data: {
        userId: req.user!.id,
        entryType: 'DEBIT',
        bucket: 'AVAILABLE',
        sourceCategory: 'SHOP_PURCHASE',
        amount: totalInr,
        reason: `Shop purchase: ${quantity}x ${listing.title}`,
        referenceType: 'SHOP_ORDER',
        referenceId: createdOrder.id,
        idempotencyKey: `shop-order-${createdOrder.id}-${crypto.randomUUID()}`,
      },
    });

    await tx.cartItem.deleteMany({ where: { userId: req.user!.id, listingId } });
    return createdOrder;
  });

  return res.status(201).json({ order });
});

router.get('/orders/me', authenticate, async (req, res) => {
  const orders = await prisma.shopOrder.findMany({
    where: { buyerId: req.user!.id },
    include: { business: { select: { brandName: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items: orders });
});

const SHOP_SUBSCRIPTION_PLANS = [
  { code: 'MONTHLY_50', name: 'Monthly Local Shop Listing', amountInr: 50, durationDays: 30, badge: 'Popular' },
  { code: 'QUARTERLY_140', name: 'Quarterly Shop Listing (3 Months)', amountInr: 140, durationDays: 90, badge: 'Save ₹10' },
  { code: 'YEARLY_500', name: 'Annual Shop Listing (12 Months)', amountInr: 500, durationDays: 365, badge: 'Best Value' },
];

router.get('/subscription/plans', (_req, res) => {
  res.json({ items: SHOP_SUBSCRIPTION_PLANS });
});

router.get('/subscription/status', authenticate, async (req, res) => {
  const active = await prisma.shopSubscription.findFirst({
    where: { userId: req.user!.id, status: 'ACTIVE', expiresAt: { gt: new Date() } },
    orderBy: { expiresAt: 'desc' },
  });
  res.json({ subscribed: Boolean(active), subscription: active });
});

router.post('/subscription/subscribe', authenticate, async (req, res) => {
  const planCode = String(req.body?.planCode || 'MONTHLY_50');
  const plan = SHOP_SUBSCRIPTION_PLANS.find((p) => p.code === planCode) || SHOP_SUBSCRIPTION_PLANS[0];
  const startsAt = new Date();
  const expiresAt = new Date(startsAt.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

  const sub = await prisma.shopSubscription.create({
    data: {
      userId: req.user!.id,
      shopId: req.body?.shopId ? String(req.body.shopId) : null,
      planCode: plan.code,
      amountInr: plan.amountInr,
      status: 'ACTIVE',
      paymentRef: String(req.body?.paymentRef || `SUB-${Date.now()}`),
      startsAt,
      expiresAt,
    },
  });

  res.status(201).json({ subscribed: true, subscription: sub });
});

export default router;
