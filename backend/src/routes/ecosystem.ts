import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

router.get('/', async (req, res) => {
  const moduleType = req.query.moduleType as string | undefined;
  const items = await prisma.ecosystemListing.findMany({
    where: { ...(moduleType ? { moduleType } : {}) },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items });
});

export default router;
