import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import videoRoutes from './routes/videos';
import exploreRoutes from './routes/explore';
import campaignRoutes from './routes/campaigns';
import earnRoutes from './routes/earn';
import walletRoutes from './routes/wallet';
import coinRoutes from './routes/coins';
import referralRoutes from './routes/referrals';
import localRoutes from './routes/local';
import businessRoutes from './routes/business';
import messageRoutes from './routes/messages';
import notificationRoutes from './routes/notifications';
import ecosystemRoutes from './routes/ecosystem';
import adminRoutes from './routes/admin';
import adsRoutes from './routes/ads';
import monetizationRoutes from './routes/monetization';
import shopRoutes from './routes/shop';
import cmsRoutes from './routes/cms';
import mediaRoutes from './routes/media';
import reelsRoutes from './routes/reels';
import searchRoutes from './routes/search';
import paymentsRoutes from './routes/payments';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/v1', apiLimiter);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ticketfree-backend', version: '1.0.0' });
  });

  // OpenAPI / Swagger spec
  const openApiSpec = {
    openapi: '3.0.0',
    info: {
      title: 'TicketFree Unified Platform API',
      version: '1.0.0',
      description: 'Central REST API for TicketFree Mobile App, Business Portal, and Admin Panel.',
    },
    servers: [{ url: '/api/v1' }],
    paths: {
      '/auth/register': { post: { summary: 'Register user account' } },
      '/auth/login': { post: { summary: 'Login with email/phone/username + password' } },
      '/feed': { get: { summary: 'Get vertical video feed (For You / Following)' } },
      '/campaigns': { get: { summary: 'List active business advertising campaigns' } },
      '/earn/challenges': { get: { summary: 'List Earn Tab challenges' } },
      '/coins/me': { get: { summary: 'Get Jai Shri Ram Coin balance & daily status' } },
      '/local/businesses': { get: { summary: 'Hyperlocal shop/service discovery by radius' } },
      '/business/register': { post: { summary: 'Register business workspace' } },
      '/admin/dashboard': { get: { summary: 'Admin platform overview metrics' } },
    },
  };
  app.get('/api/docs.json', (_req, res) => res.json(openApiSpec));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1', videoRoutes);
  app.use('/api/v1/explore', exploreRoutes);
  app.use('/api/v1/campaigns', campaignRoutes);
  app.use('/api/v1/earn', earnRoutes);
  app.use('/api/v1', earnRoutes); // /creator/studio
  app.use('/api/v1', walletRoutes);
  app.use('/api/v1/coins', coinRoutes);
  app.use('/api/v1/referrals', referralRoutes);
  app.use('/api/v1/local', localRoutes);
  app.use('/api/v1/business', businessRoutes);
  app.use('/api/v1/messages', messageRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/ecosystem', ecosystemRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/ads', adsRoutes);
  app.use('/api/v1/monetization', monetizationRoutes);
  app.use('/api/v1/shop', shopRoutes);
  app.use('/api/v1/cms', cmsRoutes);
  app.use('/api/v1/media', mediaRoutes);
  app.use('/api/v1', reelsRoutes);
  app.use('/api/v1/search', searchRoutes);
  app.use('/api', reelsRoutes);
  app.use('/api/upload', mediaRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.use('/api/v1/payments', paymentsRoutes);

  return app;
}
