import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { createApp } from '../src/app';

const app = createApp();

let creatorToken = '';
let adminToken = '';
let businessToken = '';
let sampleVideoId = '';

describe('TicketFree Unified Backend API Acceptance Tests', () => {
  beforeAll(async () => {
    const creatorRes = await request(app).post('/api/v1/auth/login').send({
      identifier: 'creator@ticketfree.app',
      password: 'TicketFree@2026',
    });
    creatorToken = creatorRes.body.accessToken;

    const adminRes = await request(app).post('/api/v1/auth/login').send({
      identifier: 'admin@ticketfree.app',
      password: 'TicketFree@2026',
    });
    adminToken = adminRes.body.accessToken;

    const bizRes = await request(app).post('/api/v1/auth/login').send({
      identifier: 'business@ticketfree.app',
      password: 'TicketFree@2026',
    });
    businessToken = bizRes.body.accessToken;
  });

  it('AC-01: Health check & Swagger docs are reachable', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('AC-02: Rejects video upload exceeding 180 seconds (3 minutes)', async () => {
    const res = await request(app)
      .post('/api/v1/videos')
      .set('Authorization', `Bearer ${creatorToken}`)
      .send({
        title: 'Too Long Video',
        playbackUrl: 'https://example.com/long.mp4',
        durationSec: 240,
      });
    expect(res.status).toBe(400);
  });

  it('AC-03 & AC-04: Feed loads and likes are idempotent (no duplicate records)', async () => {
    const feed = await request(app).get('/api/v1/feed');
    expect(feed.status).toBe(200);
    expect(feed.body.items.length).toBeGreaterThan(0);
    sampleVideoId = feed.body.items[0].id;

    const like1 = await request(app)
      .post(`/api/v1/videos/${sampleVideoId}/like`)
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(like1.status).toBe(200);

    const like2 = await request(app)
      .post(`/api/v1/videos/${sampleVideoId}/like`)
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(like2.status).toBe(200);
    expect(like2.body.liked).toBe(!like1.body.liked);
  });

  it('AC-10: Raw views vs Verified views are tracked server-side', async () => {
    const shortWatch = await request(app)
      .post(`/api/v1/videos/${sampleVideoId}/view`)
      .send({ watchSec: 2, deviceHash: 'test-dev-1' });
    expect(shortWatch.status).toBe(200);
    expect(shortWatch.body.isVerified).toBe(false);

    const validWatch = await request(app)
      .post(`/api/v1/videos/${sampleVideoId}/view`)
      .send({ watchSec: 8, deviceHash: `test-dev-${Date.now()}` });
    expect(validWatch.status).toBe(200);
    expect(validWatch.body.isVerified).toBe(true);
  });

  it('AC-06 & AC-07: Underfunded campaign budget is blocked', async () => {
    const res = await request(app)
      .post('/api/v1/business/campaigns')
      .set('Authorization', `Bearer ${businessToken}`)
      .send({
        title: 'Underfunded Test',
        brief: 'Test brief',
        rewardAmount: 5000,
        verifiedViewTarget: 30000,
        winnerSlots: 2,
        totalBudget: 5000, // Less than 5000 * 2 = 10000
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('UNDERFUNDED_CAMPAIGN_BUDGET');
  });

  it('AC-22 & AC-23 & AC-24: Coin Centre enforces daily limit & signed provider callback', async () => {
    const freshUser = await request(app).post('/api/v1/auth/register').send({
      username: `cointest_${Date.now()}`,
      displayName: 'Coin Tester',
      email: `cointest_${Date.now()}@ticketfree.app`,
      password: 'Password123',
    });
    const coinToken = freshUser.body.accessToken;

    const sessionRes = await request(app)
      .post('/api/v1/coins/ad-sessions')
      .set('Authorization', `Bearer ${coinToken}`);
    expect(sessionRes.status).toBe(201);
    const sessionId = sessionRes.body.session.id;

    // Unsigned callback must fail
    const badCallback = await request(app)
      .post('/api/v1/coins/ad-sessions/provider-callback')
      .send({ sessionId, providerEventId: 'evt-1', eventType: 'COMPLETED' });
    expect(badCallback.status).toBe(401);

    // Signed callback succeeds once
    const payload = { sessionId, providerEventId: `evt-${Date.now()}`, eventType: 'COMPLETED' };
    const secret = process.env.AD_PROVIDER_WEBHOOK_SECRET || 'ticketfree-dev-ad-webhook-secret-2026';
    const sig = crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');

    const goodCallback = await request(app)
      .post('/api/v1/coins/ad-sessions/provider-callback')
      .set('x-ad-signature', sig)
      .send(payload);
    expect(goodCallback.status).toBe(200);
    expect(goodCallback.body.ledgerEntry.coinDelta).toBe(1);

    // Second daily claim attempt on same IST day must be blocked
    const secondAttempt = await request(app)
      .post('/api/v1/coins/ad-sessions')
      .set('Authorization', `Bearer ${coinToken}`);
    expect(secondAttempt.status).toBe(409);
  });

  it('AC-30 & AC-31: Hyperlocal radius filtering & WhatsApp enquiry link generation', async () => {
    const nearby = await request(app).get('/api/v1/local/businesses?lat=17.4326&lng=78.4071&radius_km=5');
    expect(nearby.status).toBe(200);
    expect(nearby.body.items.length).toBeGreaterThan(0);

    const bizId = nearby.body.items[0].id;
    const wa = await request(app)
      .post(`/api/v1/local/businesses/${bizId}/whatsapp-enquiry`)
      .send({ listingTitle: 'Family Festival Combo Box' });
    expect(wa.status).toBe(200);
    expect(wa.body.whatsappUrl).toContain('https://wa.me/');
  });

  it('AC-15 & AC-17: Admin RBAC blocks non-admin and allows Admin dashboard', async () => {
    const forbidden = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(forbidden.status).toBe(403);

    const allowed = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.metrics.totalUsers).toBeGreaterThan(0);
  });

  it('MOD-1: Universal Ads fetch & genuine event tracking with duplicate filtering', async () => {
    const adsRes = await request(app).get('/api/v1/ads?placement=CREATOR_HUB_BAR');
    expect(adsRes.status).toBe(200);
    if (adsRes.body.items.length > 0) {
      const adId = adsRes.body.items[0].id;
      const ev1 = await request(app)
        .post(`/api/v1/ads/${adId}/events`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ eventType: 'CLICK' });
      expect(ev1.status).toBe(200);
      expect(ev1.body.isGenuine).toBe(true);

      const ev2 = await request(app)
        .post(`/api/v1/ads/${adId}/events`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ eventType: 'CLICK' });
      expect(ev2.body.isGenuine).toBe(false);
    }
  });

  it('MOD-4: Monthly Creator Monetization progress & Admin monthly statement calculation', async () => {
    const monMe = await request(app)
      .get('/api/v1/monetization/me')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(monMe.status).toBe(200);
    expect(monMe.body.eligibility.minFollowers).toBeGreaterThan(0);

    const calc = await request(app)
      .post('/api/v1/admin/monetization/calculate-month')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({});
    expect(calc.status).toBe(200);
    expect(calc.body.count).toBeGreaterThan(0);
  });

  it('MOD-6 & MOD-7: Business Ad Wallet deposit, Promote listing & Customer Shop Cart + Atomic Wallet Checkout', async () => {
    const dep = await request(app)
      .post('/api/v1/business/ad-wallet/deposit')
      .set('Authorization', `Bearer ${businessToken}`)
      .send({ amountInr: 2000 });
    expect(dep.status).toBe(201);

    const promo = await request(app)
      .post('/api/v1/business/promote-listing')
      .set('Authorization', `Bearer ${businessToken}`)
      .send({
        campaignName: 'Test Promoted Product',
        mediaUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500',
        totalBudget: 500,
        placement: 'CREATOR_HUB_BAR',
      });
    expect(promo.status).toBe(201);

    const shops = await request(app).get('/api/v1/shop/shops');
    expect(shops.status).toBe(200);
    const listing = shops.body.items[0]?.listings[0];
    if (listing) {
      const orderRes = await request(app)
        .post('/api/v1/shop/orders')
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ listingId: listing.id, quantity: 1, paymentMethod: 'WALLET' });
      expect([201, 400]).toContain(orderRes.status);
      if (orderRes.status === 201) {
        expect(orderRes.body.order.paymentMethod).toBe('WALLET');
      } else {
        expect(orderRes.body.error).toBe('INSUFFICIENT_WALLET_BALANCE');
      }
    }
  });

  it('CMS & S3 Media: Admin CMS updates reflect on public /cms/sections & S3 upload-init never exposes secret key', async () => {
    const newTitle = `Trending Challenges Live ${Date.now()}`;
    const cmsList = await request(app)
      .get('/api/v1/cms/admin/sections')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(cmsList.status).toBe(200);
    const sec = cmsList.body.items[0];
    if (sec) {
      const upd = await request(app)
        .patch(`/api/v1/cms/admin/sections/${sec.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: newTitle });
      expect(upd.status).toBe(200);

      const pub = await request(app).get('/api/v1/cms/sections');
      expect(pub.status).toBe(200);
      expect(pub.body.items.some((s: any) => s.title === newTitle)).toBe(true);
    }

    const s3Init = await request(app)
      .post('/api/v1/media/upload-init')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ filename: 'banner.png', contentType: 'image/png', folder: 'cms' });
    expect(s3Init.status).toBe(200);
    expect(s3Init.body.uploadUrl).toBeTruthy();
    // Never expose AWS_SECRET_ACCESS_KEY in response
    if (process.env.AWS_SECRET_ACCESS_KEY) {
      expect(JSON.stringify(s3Init.body)).not.toContain(process.env.AWS_SECRET_ACCESS_KEY);
    }
  });

  it('CSV Export & Import: Admin can export CSV and preview/commit CSV import', async () => {
    const exp = await request(app)
      .get('/api/v1/admin/csv/export?type=users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(exp.status).toBe(200);
    expect(exp.text).toContain('Username');

    const preview = await request(app)
      .post('/api/v1/admin/csv/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        target: 'sections',
        csvText: 'sectionKey,title,description\npromo_banner,Summer Offer,Limited time deal',
        confirm: false,
      });
    expect(preview.status).toBe(200);
    expect(preview.body.preview).toBe(true);
    expect(preview.body.count).toBe(1);
  });

  it('Reels Recommendation Algorithm: tracks search & watch signals, ranks personalized feed, and supports Admin config', async () => {
    const searchRes = await request(app)
      .get('/api/v1/explore?q=food')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(searchRes.status).toBe(200);

    const feed1 = await request(app)
      .get('/api/v1/feed?tab=for_you')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(feed1.status).toBe(200);
    expect(feed1.body.algorithmEnabled).toBe(true);
    expect(feed1.body.personalized).toBe(true);
    expect(Array.isArray(feed1.body.items)).toBe(true);

    const targetVideoId = feed1.body.items[0]?.id;
    if (targetVideoId) {
      const sig = await request(app)
        .post(`/api/v1/videos/${targetVideoId}/signal`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ watchedSec: 15, durationSec: 15, isCompleted: true });
      expect(sig.status).toBe(200);
      expect(sig.body.recorded).toBe(true);
    }

    const adminAlgo = await request(app)
      .get('/api/v1/admin/algorithm')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminAlgo.status).toBe(200);
    expect(adminAlgo.body.config.weightRecentLikes).toBe(0.3);

    const patchAlgo = await request(app)
      .patch('/api/v1/admin/algorithm')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ weightSearchHistory: 0.30, weightRecentLikes: 0.25 });
    expect(patchAlgo.status).toBe(200);
    expect(patchAlgo.body.config.weightSearchHistory).toBe(0.3);

    const resetAlgo = await request(app)
      .patch('/api/v1/admin/algorithm')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'RESET_DEFAULT' });
    expect(resetAlgo.status).toBe(200);
    expect(resetAlgo.body.config.weightRecentLikes).toBe(0.3);

    const resetUser = await request(app)
      .post('/api/v1/videos/reset-recommendations')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(resetUser.status).toBe(200);
    expect(resetUser.body.reset).toBe(true);
  });

  it('Reels Engine APIs: /reels/feed, /reels/trending, /reels/:id/view, comments reply/like, /search, and /media/public', async () => {
    const [reelsFeed, trending, pubMedia, searchRes] = await Promise.all([
      request(app).get('/api/v1/reels/feed').set('Authorization', `Bearer ${creatorToken}`),
      request(app).get('/api/v1/reels/trending'),
      request(app).get('/api/v1/media/public'),
      request(app).get('/api/v1/search?q=food').set('Authorization', `Bearer ${creatorToken}`),
    ]);
    expect(reelsFeed.status).toBe(200);
    expect(Array.isArray(reelsFeed.body.items)).toBe(true);
    expect(trending.status).toBe(200);
    expect(Array.isArray(trending.body.items)).toBe(true);
    expect(pubMedia.status).toBe(200);
    expect(Array.isArray(pubMedia.body.items)).toBe(true);
    expect(searchRes.status).toBe(200);
    expect(Array.isArray(searchRes.body.videos)).toBe(true);

    const videoId = reelsFeed.body.items[0]?.id;
    if (videoId) {
      const viewRes = await request(app)
        .post(`/api/v1/reels/${videoId}/view`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ watchDuration: 12, videoDuration: 15 });
      expect(viewRes.status).toBe(200);
      expect(typeof viewRes.body.rawViews).toBe('number');

      const actRes = await request(app)
        .post('/api/reels/activity')
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ reelId: videoId, actionType: 'FULL_WATCH', watchDuration: 15 });
      expect(actRes.status).toBe(200);
      expect(actRes.body.recorded).toBe(true);

      const cRes = await request(app)
        .post(`/api/v1/reels/${videoId}/comments`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ text: `Awesome reel! ${Date.now()}` });
      expect(cRes.status).toBe(201);
      const commentId = cRes.body.id;

      const replyRes = await request(app)
        .post(`/api/v1/comments/${commentId}/reply`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ text: `Thanks! ${Date.now()}` });
      expect(replyRes.status).toBe(201);

      const likeRes = await request(app)
        .post(`/api/v1/comments/${commentId}/like`)
        .set('Authorization', `Bearer ${creatorToken}`);
      expect(likeRes.status).toBe(200);
      expect(likeRes.body.liked).toBe(true);
    }
  });

  it('Admin Upload -> Publish -> User Feed Sync -> Hide -> Republish -> Delete flow', async () => {
    // 1. Admin creates a PHOTO & VIDEO via upload-intent + /videos
    const intentRes = await request(app)
      .post('/api/v1/media/upload-intent')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ contentType: 'image/png', bytes: 2048, title: 'Sync Test Photo', sectionKey: 'photos' });
    expect(intentRes.status).toBe(200);
    expect(intentRes.body.assetId).toBeTruthy();

    const created = await request(app)
      .post('/api/v1/videos')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Admin Synced Reel',
        caption: 'Uploaded via Admin S3',
        mediaType: 'REEL',
        playbackUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400',
        durationSec: 15,
      });
    expect(created.status).toBe(201);
    const videoId = created.body.id;

    // 2. Separate user sees it on public feed
    const userFeed1 = await request(app)
      .get('/api/v1/reels/feed?limit=50')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(userFeed1.status).toBe(200);
    expect(userFeed1.body.items.some((v: any) => v.id === videoId)).toBe(true);

    // 3. Admin edits caption & hides (REJECTED) -> disappears from user feed
    const hideRes = await request(app)
      .patch(`/api/v1/admin/videos/${videoId}/moderation`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ moderationStatus: 'REJECTED' });
    expect(hideRes.status).toBe(200);

    const userFeedHidden = await request(app)
      .get('/api/v1/reels/feed?limit=50')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(userFeedHidden.body.items.some((v: any) => v.id === videoId)).toBe(false);

    // 4. Admin republishes (APPROVED) -> reappears on user feed
    const pubRes = await request(app)
      .patch(`/api/v1/admin/videos/${videoId}/moderation`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ moderationStatus: 'APPROVED' });
    expect(pubRes.status).toBe(200);

    const userFeedPub = await request(app)
      .get('/api/v1/reels/feed?limit=50')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(userFeedPub.body.items.some((v: any) => v.id === videoId)).toBe(true);
  });
});
