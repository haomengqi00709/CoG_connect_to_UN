/**
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
import { prisma } from '../config/prisma.js';
const router: Router = express.Router();

// Import route modules
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import sdgRoutes from './sdg.routes.js';
import challengeRoutes from './challenge.routes.js';
import userChallengeRoutes from './userChallenge.routes.js';
import postRoutes, { postCommentRouter } from './post.routes.js';
import socialRoutes from './social.routes.js';
import feedRoutes from './feed.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import analyticsRoutes from './analytics.routes.js';
import adminRoutes from './admin.js';
import dbRoutes from './db.routes.js';
import configRoutes from './config.routes.js';
import subscriptionRoutes from './subscription.routes.js';
import researchRoutes from './research.routes.js';
import badgeRoutes from './badge.routes.js';
import auditRoutes from './audit.routes.js';
import layoutRoutes from './layout.routes.js';
import loadtestRoutes from './loadtest.routes.js';
import leaderboardRoutes from './leaderboard.routes.js';
import notificationRoutes from './notifications.routes.js';

/**
 * API Routes Index
 * Base path: /api
 */

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/sdgs', sdgRoutes);
router.use('/challenges', challengeRoutes);
router.use('/user-challenges', userChallengeRoutes);
router.use('/posts', postRoutes);
// Comment aliases at /api/posts/:postId/comments (CoGs route compatibility)
router.use('/posts/:postId/comments', postCommentRouter);
router.use('/social', socialRoutes);
router.use('/feed', feedRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/admin', adminRoutes);
router.use('/config', configRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/research', researchRoutes);
router.use('/badges', badgeRoutes);
router.use('/audit', auditRoutes);
router.use('/layouts', layoutRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/notifications', notificationRoutes);
router.use('/db', dbRoutes);

// Reference data — the full UN Target / Indicator inventories (used by the
// admin challenge editor's cascading Target → Indicator dropdowns).
router.get('/targets', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await prisma.target.findMany({ orderBy: { targetNumber: 'asc' } });
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});
router.get('/indicators', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await prisma.indicator.findMany({ orderBy: { indicatorNumber: 'asc' } });
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

// Load-test routes are only available outside production
if (process.env.NODE_ENV !== 'production') {
  router.use('/load-test', loadtestRoutes);
}

// API root endpoint
router.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'SDG Dashboard API',
    version: '2.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      sdgs: '/api/sdgs',
      challenges: '/api/challenges',
      userChallenges: '/api/user-challenges',
      posts: '/api/posts',
      social: '/api/social',
      feed: '/api/feed',
      dashboard: '/api/dashboard',
      analytics: '/api/analytics',
      admin: '/api/admin',
      config: '/api/config',
      subscriptions: '/api/subscriptions',
      research: '/api/research',
      lessons: '/api/lessons (alias under /api/research/lessons)',
      badges: '/api/badges',
      audit: '/api/audit',
      layouts: '/api/layouts',
      leaderboard: '/api/leaderboard',
      db: '/api/db',
    },
    documentation: '/api/docs',
  });
});

export default router;
