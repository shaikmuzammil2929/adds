import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole, writeAuditLog } from '../middleware/auth';
import { getAwsS3PresignedUploadTarget, createQuarantineUploadIntent, verifyQuarantineObject } from '../adapters/providers';
import { randomUUID } from 'crypto';

const router = Router();

const uploadDir = path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const key = String(req.params.key || `${Date.now()}-${file.originalname}`);
    cb(null, key.replace(/[^a-zA-Z0-9._-]/g, '_'));
  },
});
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

router.get('/public', async (req, res) => {
  const mediaType = req.query.mediaType as string | undefined;
  const sectionKey = req.query.sectionKey as string | undefined;
  const items = await prisma.mediaAsset.findMany({
    where: {
      ...(mediaType && mediaType !== 'ALL' ? { mediaType } : {}),
      ...(sectionKey && sectionKey !== 'ALL' ? { sectionKey } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ items });
});

router.get('/', authenticate, async (req, res) => {
  const mediaType = req.query.mediaType as string | undefined;
  const sectionKey = req.query.sectionKey as string | undefined;
  const q = (req.query.q as string) || '';

  const items = await prisma.mediaAsset.findMany({
    where: {
      ...(mediaType && mediaType !== 'ALL' ? { mediaType } : {}),
      ...(sectionKey && sectionKey !== 'ALL' ? { sectionKey } : {}),
      ...(q ? { OR: [{ title: { contains: q } }, { altText: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ items });
});

router.post('/upload-init', authenticate, async (req, res) => {
  const { filename, contentType, folder = 'media' } = req.body as {
    filename?: string;
    contentType?: string;
    folder?: string;
  };
  if (!filename || !contentType) {
    return res.status(400).json({ error: 'FILENAME_AND_CONTENT_TYPE_REQUIRED' });
  }
  const allowed = ['image/', 'video/', 'audio/'];
  if (!allowed.some((p) => contentType.startsWith(p))) {
    return res.status(400).json({ error: 'UNSUPPORTED_MEDIA_TYPE' });
  }
  const target = await getAwsS3PresignedUploadTarget(filename, contentType, folder);
  res.json(target);
});

router.post('/upload-intent', authenticate, async (req, res) => {
  const { contentType, bytes, title = 'Uploaded Media', sectionKey = 'reels' } = req.body as {
    contentType?: string;
    bytes?: number;
    title?: string;
    sectionKey?: string;
  };
  if (!contentType || !bytes) {
    return res.status(400).json({ error: 'CONTENT_TYPE_AND_BYTES_REQUIRED' });
  }
  try {
    const assetId = randomUUID();
    const intent = await createQuarantineUploadIntent(assetId, contentType, Number(bytes));
    const asset = await prisma.mediaAsset.create({
      data: {
        id: assetId,
        title,
        altText: contentType,
        mediaType: intent.kind,
        sectionKey,
        aspectRatio: '9:16',
        fileSizeBytes: Number(bytes),
        storageProvider: intent.mode === 'S3_PRESIGNED_POST' ? 'AWS_S3' : 'LOCAL',
        storageKey: intent.key,
        url: intent.url,
        uploadedById: req.user!.id,
      },
    });
    return res.json({ assetId: asset.id, url: intent.url, fields: intent.fields, mode: intent.mode });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'INVALID_UPLOAD_INTENT' });
  }
});

router.post('/complete', authenticate, async (req, res) => {
  const { assetId } = req.body as { assetId?: string };
  if (!assetId) return res.status(400).json({ error: 'ASSET_ID_REQUIRED' });
  const asset = await prisma.mediaAsset.findUnique({ where: { id: assetId } });
  if (!asset) return res.status(404).json({ error: 'NOT_FOUND' });
  if (asset.uploadedById !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  try {
    const verified = await verifyQuarantineObject(asset.storageKey, asset.fileSizeBytes, asset.altText || 'video/mp4');
    return res.json({ status: 'PROCESSING', assetId: asset.id, verified });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'VERIFICATION_FAILED' });
  }
});

router.put('/local-upload/:key', upload.single('file'), (req, res) => {
  const key = String(req.params.key);
  res.json({ uploaded: true, url: `/uploads/${key}` });
});

router.post('/local-upload/:key', upload.single('file'), (req, res) => {
  const key = String(req.params.key);
  res.json({ uploaded: true, url: `/uploads/${key}` });
});

router.post('/', authenticate, async (req, res) => {
  const { title, altText, mediaType, sectionKey, aspectRatio, fileSizeBytes, storageProvider, storageKey, url, thumbnailUrl } = req.body;
  if (!title || !url || !storageKey) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const asset = await prisma.mediaAsset.create({
    data: {
      title,
      altText: altText || title,
      mediaType: mediaType || 'IMAGE',
      sectionKey: sectionKey || 'general',
      aspectRatio: aspectRatio || '9:16',
      fileSizeBytes: Number(fileSizeBytes || 0),
      storageProvider: storageProvider || 'AWS_S3',
      storageKey,
      url,
      thumbnailUrl: thumbnailUrl || null,
      uploadedById: req.user!.id,
    },
  });

  await writeAuditLog({ actorId: req.user!.id, action: 'MEDIA_UPLOADED', entity: 'MediaAsset', entityId: asset.id, afterState: asset });
  res.status(201).json(asset);
});

router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const { title, altText, sectionKey, aspectRatio, url } = req.body;
  const updated = await prisma.mediaAsset.update({
    where: { id: String(req.params.id) },
    data: {
      ...(title !== undefined ? { title } : {}),
      ...(altText !== undefined ? { altText } : {}),
      ...(sectionKey !== undefined ? { sectionKey } : {}),
      ...(aspectRatio !== undefined ? { aspectRatio } : {}),
      ...(url !== undefined ? { url } : {}),
    },
  });
  res.json(updated);
});

router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  const id = String(req.params.id);
  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'NOT_FOUND' });

  await prisma.mediaAsset.delete({ where: { id } });
  await writeAuditLog({ actorId: req.user!.id, action: 'MEDIA_DELETED', entity: 'MediaAsset', entityId: id, beforeState: existing });
  res.json({ deleted: true });
});

export default router;
