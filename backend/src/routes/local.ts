import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

const ALLOWED_RADII = [1, 3, 5, 10, 15, 25];

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const LOCAL_CATEGORIES = [
  'Groceries', 'Vegetables and Fruits', 'Supermarkets', 'Restaurants', 'Tiffin Centres',
  'Bakeries', 'Fashion', 'Footwear', 'Mobiles and Electronics', 'Hardware', 'Furniture',
  'Salons and Beauty', 'Electricians', 'Plumbers', 'AC Technicians', 'Carpenters',
  'Painters', 'Appliance Repair', 'Other',
];

router.get('/categories', (_req, res) => {
  res.json({ categories: LOCAL_CATEGORIES, radii: ALLOWED_RADII });
});

router.get('/businesses', async (req, res) => {
  const lat = req.query.lat ? Number(req.query.lat) : null;
  const lng = req.query.lng ? Number(req.query.lng) : null;
  const radiusKm = ALLOWED_RADII.includes(Number(req.query.radius_km)) ? Number(req.query.radius_km) : 10;
  const category = req.query.category as string | undefined;
  const city = req.query.city as string | undefined;
  const q = (req.query.q as string) || '';

  const businesses = await prisma.business.findMany({
    where: {
      verificationStatus: 'APPROVED',
      ...(category && category !== 'ALL' ? { category } : {}),
      ...(city ? { city: { contains: city } } : {}),
      ...(q ? { OR: [{ brandName: { contains: q } }, { description: { contains: q } }] } : {}),
    },
    include: {
      listings: { where: { status: 'ACTIVE' }, take: 5 },
      _count: { select: { listings: true } },
    },
  });

  const withDistance = businesses
    .map((b) => {
      const distanceKm =
        lat !== null && lng !== null && b.latitude !== null && b.longitude !== null
          ? Math.round(haversineKm(lat, lng, b.latitude, b.longitude) * 10) / 10
          : null;
      return { ...b, distanceKm };
    })
    .filter((b) => (b.distanceKm !== null ? b.distanceKm <= radiusKm : true))
    .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

  res.json({
    radiusKm,
    disclaimer: 'TicketFree is a discovery platform. Prices, stock, delivery/pickup and payment are agreed directly with the business.',
    items: withDistance,
  });
});

router.get('/businesses/:id', async (req, res) => {
  const business = await prisma.business.findUnique({
    where: { id: String(req.params.id) },
    include: {
      listings: { where: { status: 'ACTIVE' }, orderBy: { updatedAt: 'desc' } },
    },
  });
  if (!business) return res.status(404).json({ error: 'NOT_FOUND' });

  return res.json({
    ...business,
    disclaimer: 'Stock and prices may change; please confirm directly with the shop on WhatsApp.',
  });
});

router.post('/businesses/:id/whatsapp-enquiry', async (req, res) => {
  const { listingTitle } = req.body as { listingTitle?: string };
  const business = await prisma.business.findUnique({ where: { id: String(req.params.id) } });
  if (!business) return res.status(404).json({ error: 'NOT_FOUND' });

  const cleanPhone = business.whatsappNumber.replace(/[^0-9]/g, '');
  const text = encodeURIComponent(
    `Hi ${business.brandName}, I found ${listingTitle ? `"${listingTitle}"` : 'your business'} on TicketFree and would like to enquire about availability and pricing.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${text}`;

  res.json({ whatsappUrl, businessName: business.brandName });
});

export default router;
