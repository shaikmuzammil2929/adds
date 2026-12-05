import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const filter = req.query.filter as string | undefined;
  const items = await prisma.notification.findMany({
    where: {
      userId: req.user!.id,
      ...(filter === 'unread' ? { readAt: null } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const unreadCount = await prisma.notification.count({
    where: { userId: req.user!.id, readAt: null },
  });

  res.json({ items, unreadCount });
});

router.post('/mark-all-read', authenticate, async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user!.id, readAt: null },
    data: { readAt: new Date() },
  });
  res.json({ marked: true });
});

export default router;
