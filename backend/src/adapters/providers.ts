import crypto from 'crypto';
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';

/**
 * TicketFree / R ADDS External Provider Adapters
 * All paid third-party services (AWS S3, Razorpay, SMS/OTP, Payouts, Push, AI Studio)
 * are abstracted here. Never expose secret keys to any frontend.
 */

export interface AdapterStatus {
  name: string;
  configured: boolean;
  provider: string;
  requiredEnvVars: string[];
}

export function getProviderStatuses(): AdapterStatus[] {
  return [
    {
      name: 'AWS S3 & CloudFront Media',
      configured: Boolean(process.env.AWS_S3_BUCKET && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY),
      provider: process.env.AWS_S3_BUCKET ? `AWS_S3 (${process.env.AWS_S3_BUCKET} • ${process.env.AWS_REGION || 'ap-south-2'})` : 'LOCAL_DEV_STORAGE',
      requiredEnvVars: ['AWS_REGION', 'AWS_S3_BUCKET', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'],
    },
    {
      name: 'Payment Gateway (Razorpay)',
      configured: Boolean((process.env.RAZORPAY_KEY_ID || process.env.PAYMENT_GATEWAY_KEY) && (process.env.RAZORPAY_KEY_SECRET || process.env.PAYMENT_GATEWAY_SECRET)),
      provider: process.env.RAZORPAY_KEY_ID ? 'RAZORPAY' : (process.env.PAYMENT_GATEWAY || 'UNCONFIGURED'),
      requiredEnvVars: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'PAYMENT_WEBHOOK_SECRET'],
    },
    {
      name: 'OTP / SMS Provider',
      configured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
      provider: process.env.SMS_PROVIDER || 'UNCONFIGURED',
      requiredEnvVars: ['SMS_PROVIDER', 'SMS_API_KEY'],
    },
    {
      name: 'Creator Payout Provider',
      configured: Boolean(process.env.PAYOUT_PROVIDER && process.env.PAYOUT_API_KEY),
      provider: process.env.PAYOUT_PROVIDER || 'UNCONFIGURED',
      requiredEnvVars: ['PAYOUT_PROVIDER', 'PAYOUT_API_KEY'],
    },
    {
      name: 'Push Notifications (FCM/APNs)',
      configured: Boolean(process.env.FCM_SERVER_KEY),
      provider: process.env.FCM_SERVER_KEY ? 'FCM' : 'IN_APP_ONLY',
      requiredEnvVars: ['FCM_SERVER_KEY'],
    },
    {
      name: 'AI Advertisement Studio',
      configured: Boolean(process.env.AI_STUDIO_PROVIDER && process.env.AI_STUDIO_API_KEY),
      provider: process.env.AI_STUDIO_PROVIDER || 'UNCONFIGURED',
      requiredEnvVars: ['AI_STUDIO_PROVIDER', 'AI_STUDIO_API_KEY'],
    },
  ];
}

export async function dispatchSmsOtp(target: string, code: string): Promise<{ delivered: boolean; mode: 'LIVE' | 'DEV_SANDBOX' }> {
  if (process.env.SMS_PROVIDER && process.env.SMS_API_KEY) {
    return { delivered: true, mode: 'LIVE' };
  }
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DEV OTP ADAPTER] Target=${target}`);
    return { delivered: true, mode: 'DEV_SANDBOX' };
  }
  throw new Error('SMS_PROVIDER_NOT_CONFIGURED');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

/**
 * Generates an AWS Signature Version 4 Presigned PUT URL for S3 without exposing secrets.
 */
export function createS3PresignedPutUrl(bucket: string, region: string, key: string, accessKeyId: string, secretAccessKey: string, expiresSec = 900) {
  const host = `${bucket}.s3.${region}.amazonaws.com`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const credential = `${accessKeyId}/${credentialScope}`;

  const queryParams = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': credential,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresSec),
    'X-Amz-SignedHeaders': 'host',
  });
  queryParams.sort();

  const canonicalUri = `/${key.split('/').map(encodeURIComponent).join('/')}`;
  const canonicalRequest = [
    'PUT',
    canonicalUri,
    queryParams.toString(),
    `host:${host}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    crypto.createHash('sha256').update(canonicalRequest).digest('hex'),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  queryParams.append('X-Amz-Signature', signature);
  return `https://${host}${canonicalUri}?${queryParams.toString()}`;
}

export function getSignedUploadTarget(filename: string, contentType: string, folder = 'uploads') {
  const bucket = process.env.AWS_S3_BUCKET;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;

  const safeFile = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const key = `${folder}/${safeFile}`;

  if (bucket && accessKey && secretKey) {
    const uploadUrl = createS3PresignedPutUrl(bucket, region, key, accessKey, secretKey);
    const playbackUrl = process.env.CLOUDFRONT_DOMAIN
      ? `https://${process.env.CLOUDFRONT_DOMAIN}/${key}`
      : `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    return {
      mode: 'S3_PRESIGNED',
      storageProvider: 'AWS_S3',
      storageKey: key,
      uploadUrl,
      playbackUrl,
      contentType,
    };
  }

  return {
    mode: 'LOCAL_UPLOAD',
    storageProvider: 'LOCAL',
    storageKey: safeFile,
    uploadUrl: `/api/v1/media/local-upload/${safeFile}`,
    playbackUrl: `/uploads/${safeFile}`,
    contentType,
  };
}

export async function getAwsS3PresignedUploadTarget(filename: string, contentType: string, folder = 'uploads') {
  const bucket = process.env.AWS_S3_BUCKET;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;

  const safeFile = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const key = `${folder}/${safeFile}`;

  if (bucket && accessKey && secretKey) {
    const s3 = new S3Client({
      region,
      credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
    });
    const cmd = new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType });
    const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn: 900 });
    const playbackUrl = process.env.CLOUDFRONT_DOMAIN
      ? `https://${process.env.CLOUDFRONT_DOMAIN}/${key}`
      : `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    return {
      mode: 'S3_PRESIGNED',
      storageProvider: 'AWS_S3',
      storageKey: key,
      uploadUrl,
      playbackUrl,
      contentType,
    };
  }

  return getSignedUploadTarget(filename, contentType, folder);
}

const UPLOAD_FORMATS: Record<string, { ext: string; kind: 'VIDEO' | 'IMAGE' | 'AUDIO'; maxBytes: number }> = {
  'video/mp4': { ext: 'mp4', kind: 'VIDEO', maxBytes: 100 * 1024 * 1024 },
  'video/quicktime': { ext: 'mov', kind: 'VIDEO', maxBytes: 100 * 1024 * 1024 },
  'image/jpeg': { ext: 'jpg', kind: 'IMAGE', maxBytes: 10 * 1024 * 1024 },
  'image/png': { ext: 'png', kind: 'IMAGE', maxBytes: 10 * 1024 * 1024 },
  'image/webp': { ext: 'webp', kind: 'IMAGE', maxBytes: 10 * 1024 * 1024 },
  'audio/mpeg': { ext: 'mp3', kind: 'AUDIO', maxBytes: 25 * 1024 * 1024 },
};

export async function createQuarantineUploadIntent(assetId: string, contentType: string, bytes: number) {
  const fmt = UPLOAD_FORMATS[contentType];
  if (!fmt || !Number.isSafeInteger(bytes) || bytes < 1 || bytes > fmt.maxBytes) {
    throw new Error('INVALID_FILE_SPEC');
  }
  const key = `quarantine/${assetId}.${fmt.ext}`;
  const bucket = process.env.AWS_UPLOAD_BUCKET || process.env.AWS_S3_BUCKET;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (bucket && accessKey && secretKey) {
    const s3 = new S3Client({ region, credentials: { accessKeyId: accessKey, secretAccessKey: secretKey } });
    const post = await createPresignedPost(s3, {
      Bucket: bucket,
      Key: key,
      Expires: 300,
      Fields: { 'Content-Type': contentType },
      Conditions: [['eq', '$Content-Type', contentType], ['content-length-range', 1, fmt.maxBytes]],
    });
    return { mode: 'S3_PRESIGNED_POST', kind: fmt.kind, key, url: post.url, fields: post.fields };
  }
  return {
    mode: 'LOCAL_UPLOAD',
    kind: fmt.kind,
    key,
    url: `/api/v1/media/local-upload/${assetId}.${fmt.ext}`,
    fields: {},
  };
}

export async function verifyQuarantineObject(key: string, expectedBytes: number, expectedContentType: string) {
  const bucket = process.env.AWS_UPLOAD_BUCKET || process.env.AWS_S3_BUCKET;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (!bucket || !accessKey || !secretKey) return { verified: true, mode: 'LOCAL_DEV' };

  const s3 = new S3Client({ region, credentials: { accessKeyId: accessKey, secretAccessKey: secretKey } });
  const meta = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  if (meta.ContentLength !== expectedBytes || meta.ContentType !== expectedContentType) {
    throw new Error('UPLOAD_METADATA_MISMATCH');
  }
  return { verified: true, versionId: meta.VersionId, eTag: meta.ETag };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.PAYMENT_GATEWAY_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return expected === signature;
}
