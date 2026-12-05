import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/conversations', authenticate, async (req, res) => {
  const userId = req.user!.id;
  const convos = await prisma.conversation.findMany({
    where: { OR: [{ userAId: userId }, { userBId: userId }] },
    include: {
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const peerIds = convos.map((c) => (c.userAId === userId ? c.userBId : c.userAId));
  const peers = await prisma.user.findMany({
    where: { id: { in: peerIds } },
    select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true },
  });
  const peerMap = new Map(peers.map((p) => [p.id, p]));

  const items = await Promise.all(
    convos.map(async (c) => {
      const peerId = c.userAId === userId ? c.userBId : c.userAId;
      const unreadCount = await prisma.message.count({
        where: { conversationId: c.id, senderId: { not: userId }, isRead: false },
      });
      return {
        id: c.id,
        peer: peerMap.get(peerId) || { id: peerId, username: 'user', displayName: 'TicketFree User' },
        lastMessage: c.messages[0] || null,
        unreadCount,
        updatedAt: c.updatedAt,
      };
    })
  );

  res.json({ items });
});

router.get('/conversations/:id', authenticate, async (req, res) => {
  const conv = await prisma.conversation.findUnique({ where: { id: String(req.params.id) } });
  if (!conv || (conv.userAId !== req.user!.id && conv.userBId !== req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }

  await prisma.message.updateMany({
    where: { conversationId: conv.id, senderId: { not: req.user!.id }, isRead: false },
    data: { isRead: true },
  });

  const messages = await prisma.message.findMany({
    where: { conversationId: conv.id },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ items: messages });
});

router.post('/conversations/:id', authenticate, async (req, res) => {
  const { body } = req.body as { body?: string };
  if (!body || !body.trim()) return res.status(400).json({ error: 'MESSAGE_REQUIRED' });

  const conv = await prisma.conversation.findUnique({ where: { id: String(req.params.id) } });
  if (!conv || (conv.userAId !== req.user!.id && conv.userBId !== req.user!.id)) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }

  const msg = await prisma.message.create({
    data: { conversationId: conv.id, senderId: req.user!.id, body: body.trim() },
  });
  await prisma.conversation.update({ where: { id: conv.id }, data: { updatedAt: new Date() } });

  const recipientId = conv.userAId === req.user!.id ? conv.userBId : conv.userAId;
  await prisma.notification.create({
    data: {
      userId: recipientId,
      type: 'MESSAGE',
      title: 'New Message',
      body: `@${req.user!.username}: ${body.trim().slice(0, 50)}`,
      deepLink: `/chat/${conv.id}`,
    },
  });

  res.status(201).json(msg);
});

export default router;
