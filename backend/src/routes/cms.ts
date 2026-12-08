import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole, writeAuditLog } from '../middleware/auth';

const router = Router();

// Public Endpoint: Live Website Synchronization (never cached stale)
router.get('/sections', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  const sections = await prisma.websiteSection.findMany({
    where: { isEnabled: true, isPublished: true },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ items: sections });
});

// Admin CMS Endpoints
router.get('/admin/sections', authenticate, requireRole('ADMIN', 'MODERATOR'), async (_req, res) => {
  const sections = await prisma.websiteSection.findMany({
    include: { versions: { orderBy: { version: 'desc' }, take: 5 } },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ items: sections });
});

router.post('/admin/sections', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { sectionKey, title, subtitle, description, buttonText, buttonUrl, imageUrl, videoUrl, displayOrder, isEnabled, isPublished } = req.body;
  if (!sectionKey || !title) return res.status(400).json({ error: 'SECTION_KEY_AND_TITLE_REQUIRED' });

  const section = await prisma.websiteSection.create({
    data: {
      sectionKey,
      title,
      subtitle: subtitle || null,
      description: description || null,
      buttonText: buttonText || null,
      buttonUrl: buttonUrl || null,
      imageUrl: imageUrl || null,
      videoUrl: videoUrl || null,
      displayOrder: Number(displayOrder || 0),
      isEnabled: isEnabled !== undefined ? Boolean(isEnabled) : true,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
    },
  });

  await prisma.websiteSectionVersion.create({
    data: {
      sectionId: section.id,
      version: 1,
      snapshotJson: JSON.stringify(section),
      actorId: req.user!.id,
    },
  });

  await writeAuditLog({ actorId: req.user!.id, action: 'CMS_SECTION_CREATED', entity: 'WebsiteSection', entityId: section.id, afterState: section });
  res.status(201).json(section);
});

router.patch('/admin/sections/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const id = String(req.params.id);
  const before = await prisma.websiteSection.findUnique({ where: { id } });
  if (!before) return res.status(404).json({ error: 'NOT_FOUND' });

  const { title, subtitle, description, buttonText, buttonUrl, imageUrl, videoUrl, displayOrder, isEnabled, isPublished } = req.body;
  const nextVersion = before.version + 1;

  const updated = await prisma.websiteSection.update({
    where: { id },
    data: {
      ...(title !== undefined ? { title } : {}),
      ...(subtitle !== undefined ? { subtitle } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(buttonText !== undefined ? { buttonText } : {}),
      ...(buttonUrl !== undefined ? { buttonUrl } : {}),
      ...(imageUrl !== undefined ? { imageUrl } : {}),
      ...(videoUrl !== undefined ? { videoUrl } : {}),
      ...(displayOrder !== undefined ? { displayOrder: Number(displayOrder) } : {}),
      ...(isEnabled !== undefined ? { isEnabled: Boolean(isEnabled) } : {}),
      ...(isPublished !== undefined ? { isPublished: Boolean(isPublished) } : {}),
      version: nextVersion,
    },
  });

  await prisma.websiteSectionVersion.create({
    data: {
      sectionId: updated.id,
      version: nextVersion,
      snapshotJson: JSON.stringify(updated),
      actorId: req.user!.id,
    },
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'CMS_SECTION_UPDATED',
    entity: 'WebsiteSection',
    entityId: updated.id,
    beforeState: before,
    afterState: updated,
  });

  res.json(updated);
});

router.delete('/admin/sections/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const id = String(req.params.id);
  const before = await prisma.websiteSection.findUnique({ where: { id } });
  if (!before) return res.status(404).json({ error: 'NOT_FOUND' });

  await prisma.websiteSection.delete({ where: { id } });
  await writeAuditLog({ actorId: req.user!.id, action: 'CMS_SECTION_DELETED', entity: 'WebsiteSection', entityId: id, beforeState: before });
  res.json({ deleted: true });
});

router.post('/admin/sections/:id/restore/:versionId', authenticate, requireRole('ADMIN'), async (req, res) => {
  const ver = await prisma.websiteSectionVersion.findUnique({ where: { id: String(req.params.versionId) } });
  if (!ver) return res.status(404).json({ error: 'VERSION_NOT_FOUND' });

  const snap = JSON.parse(ver.snapshotJson);
  const restored = await prisma.websiteSection.update({
    where: { id: String(req.params.id) },
    data: {
      title: snap.title,
      subtitle: snap.subtitle,
      description: snap.description,
      buttonText: snap.buttonText,
      buttonUrl: snap.buttonUrl,
      imageUrl: snap.imageUrl,
      videoUrl: snap.videoUrl,
      displayOrder: snap.displayOrder,
      isEnabled: snap.isEnabled,
      isPublished: snap.isPublished,
      version: { increment: 1 },
    },
  });
  await writeAuditLog({ actorId: req.user!.id, action: 'CMS_SECTION_RESTORED', entity: 'WebsiteSection', entityId: restored.id, afterState: restored });
  res.json(restored);
});

export default router;
