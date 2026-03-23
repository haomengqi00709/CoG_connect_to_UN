import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import * as analyticsController from '../controllers/analytics.controller.js';
import analyticsExtendedRoutes from './analytics.routes.extended.js';
import analyticsComprehensiveRoutes from './analytics.routes.comprehensive.js';
import httpCache from '../middleware/httpCache.js';
import authenticate from '../middleware/authenticate.js';
import { authorizeAnalyst } from '../middleware/authorize.js';
import { prisma } from '../config/prisma.js';

/**
 * Analytics Routes
 * RESTful API endpoints for analytics and dashboard statistics
 * @author Nishitha Thatha Anil
 */

// Default: 5-min cache with 1-hour stale-while-revalidate.
// Aggregate analytics data tolerates a brief staleness window and this
// keeps repeated page loads fast without serving very old numbers.
// Real-time feeds below override to a shorter TTL.
router.use(httpCache(300, 3600));

// Mount extended analytics routes (30+ additional endpoints)
router.use('/', analyticsExtendedRoutes);

// Mount comprehensive analytics routes (sections 1-11 of ANALYTICS_COMPREHENSIVE.md)
router.use('/', analyticsComprehensiveRoutes);

// ============================================
// DASHBOARD SUMMARY
// ============================================

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get overall dashboard summary statistics
 * @access  Public
 */
router.get('/dashboard', analyticsController.getDashboardSummary);

// ============================================
// LEADERBOARD
// ============================================

/**
 * @route   GET /api/analytics/leaderboard
 * @desc    Get user leaderboard (top users by SDG points)
 * @access  Public
 * @query   limit, offset
 */
router.get('/leaderboard', analyticsController.getUserLeaderboard);

/**
 * @route   GET /api/analytics/users/:userId/rank
 * @desc    Get user rank and stats
 * @access  Public
 */
router.get('/users/:userId/rank', analyticsController.getUserRank);

/**
 * @route   GET /api/analytics/users/:userId/timeline
 * @desc    Get user activity timeline
 * @access  Public
 * @query   interval (day/week/month), limit
 */
router.get('/users/:userId/timeline', analyticsController.getUserActivityTimeline);

// ============================================
// SDG STATISTICS
// ============================================

/**
 * @route   GET /api/analytics/sdgs
 * @desc    Get all SDGs with statistics
 * @access  Public
 */
router.get('/sdgs', analyticsController.getSDGSummary);

/**
 * @route   GET /api/analytics/sdgs/top
 * @desc    Get top SDGs by completion count
 * @access  Public
 * @query   limit
 */
router.get('/sdgs/top', analyticsController.getTopSDGs);

/**
 * @route   GET /api/analytics/sdgs/distribution
 * @desc    Get SDG distribution (for pie charts)
 * @access  Public
 */
router.get('/sdgs/distribution', analyticsController.getSDGDistribution);

/**
 * @route   GET /api/analytics/sdgs/:sdgId
 * @desc    Get SDG stats by ID
 * @access  Public
 */
router.get('/sdgs/:sdgId', analyticsController.getSDGStats);

// ============================================
// CHALLENGE STATISTICS
// ============================================

/**
 * @route   GET /api/analytics/challenges
 * @desc    Get challenge performance statistics
 * @access  Public
 * @query   limit, offset
 */
router.get('/challenges', analyticsController.getChallengePerformance);

/**
 * @route   GET /api/analytics/challenges/top
 * @desc    Get top performing challenges
 * @access  Public
 * @query   limit
 */
router.get('/challenges/top', analyticsController.getTopChallenges);

/**
 * @route   GET /api/analytics/challenges/sdgs
 * @desc    Get challenges with SDG mappings
 * @access  Public
 * @query   is_active
 */
router.get('/challenges/sdgs', analyticsController.getChallengesWithSDGs);

/**
 * @route   GET /api/analytics/challenges/:challengeId
 * @desc    Get challenge stats by ID
 * @access  Public
 */
router.get('/challenges/:challengeId', analyticsController.getChallengeStats);

// ============================================
// TIMELINE DATA
// ============================================

/**
 * @route   GET /api/analytics/timeline/completions
 * @desc    Get completions timeline data (for charts)
 * @access  Public
 * @query   interval (day/week/month), limit
 */
// 2-min TTL — parameterised query; short SWR to avoid stale chart data.
router.get(
  '/timeline/completions',
  httpCache(120, 600),
  analyticsController.getCompletionsTimeline,
);

// ============================================
// RECENT ACTIVITY
// ============================================

/**
 * @route   GET /api/analytics/recent/completions
 * @desc    Get recent completions across all users
 * @access  Public
 * @query   limit
 */
// 1-min TTL — real-time feed; no SWR so stale entries don't linger.
router.get('/recent/completions', httpCache(60), analyticsController.getRecentCompletions);

/**
 * @route   GET /api/analytics/recent/users
 * @desc    Get recent user registrations
 * @access  Public
 * @query   limit
 */
router.get('/recent/users', httpCache(60), analyticsController.getRecentUsers);

// ── GET /api/analytics/moderation — moderation workload ──────────────────────
// Content moderation metrics: flagged/hidden posts & comments, pending
// verification queue, and 30-day AuditLog action breakdown.
// Analyst/Admin only — private cache (no public caching for auth'd responses).

router.get(
  '/moderation',
  authenticate,
  authorizeAnalyst,
  httpCache(0), // no-store for real-time counts behind auth
  async (req: Request, res: Response) => {
    try {
      const d30 = new Date(Date.now() - 30 * 24 * 3600 * 1000);

      const [
        flaggedPosts,
        hiddenPosts,
        flaggedComments,
        hiddenComments,
        pendingVerification,
        auditActions,
      ] = await Promise.all([
        prisma.post.count({ where: { isFlagged: true } }),
        prisma.post.count({ where: { isHidden: true } }),
        prisma.comment.count({ where: { isFlagged: true, deletedAt: null } }),
        prisma.comment.count({ where: { isHidden: true, deletedAt: null } }),
        prisma.userChallenge.count({ where: { completed: true, verificationStatus: 'PENDING' } }),
        prisma.$queryRaw<{ action: string; count: bigint }[]>`
          SELECT "action", COUNT(*) AS count
          FROM "AuditLog"
          WHERE "createdAt" >= ${d30}
          GROUP BY "action"
          ORDER BY count DESC
        `,
      ]);

      const auditByAction = Object.fromEntries(
        auditActions.map((r) => [r.action, Number(r.count)]),
      );

      return res.json({
        success: true,
        data: {
          content: { flaggedPosts, hiddenPosts, flaggedComments, hiddenComments },
          verification: { pendingQueue: pendingVerification },
          auditLast30Days: {
            total: Object.values(auditByAction).reduce((a, b) => a + b, 0),
            byAction: auditByAction,
          },
        },
      });
    } catch (error: unknown) {
      console.error('Moderation metrics error:', error);
      return res.status(500).json({ success: false, message: 'Error fetching moderation metrics' });
    }
  },
);

// ── POST /api/analytics/refresh — manual materialized view refresh ─────────────
// Analyst/Admin only — triggers the same logic as the PM2 cron job but on demand.
// Use when you need fresh data immediately without waiting for the next cron cycle.

router.post(
  '/refresh',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  async (req: Request, res: Response) => {
    const type = (req.query.type as string) ?? 'all';
    const valid = ['summary', 'analytics', 'all'];
    if (!valid.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid type. Use: ${valid.join(', ')}`,
      });
    }

    const VIEWS: Record<string, string[]> = {
      summary: ['vw_sdg_summary', 'vw_user_leaderboard'],
      analytics: ['mv_cohort_retention', 'mv_rfm_users'],
      all: ['vw_sdg_summary', 'vw_user_leaderboard', 'mv_cohort_retention', 'mv_rfm_users'],
    };

    const views = VIEWS[type];
    const results: { view: string; durationMs: number }[] = [];

    try {
      for (const view of views) {
        const start = Date.now();
        await prisma.$executeRawUnsafe(`REFRESH MATERIALIZED VIEW CONCURRENTLY ${view}`);
        results.push({ view, durationMs: Date.now() - start });
      }

      return res.json({
        success: true,
        message: `Refreshed ${views.length} view(s)`,
        data: results,
      });
    } catch (error: unknown) {
      console.error('Analytics refresh error:', error);
      return res.status(500).json({ success: false, message: 'Error refreshing views' });
    }
  },
);

// ── GET /api/analytics/experts — expert contribution quality ───────────────────
// Analyst/Admin only — per-expert: papers submitted/approved, challenges created,
// completions verified, avg review turnaround in hours.
// Mirrors CoGs /api/analytics/experts endpoint.

router.get(
  '/experts',
  authenticate,
  authorizeAnalyst,
  httpCache(300, 60),
  async (req: Request, res: Response) => {
    const limit = Math.min(200, Math.max(1, parseInt((req.query.limit as string) ?? '50')));

    try {
      type ExpertRow = {
        id: string;
        username: string;
        name: string | null;
        userType: string;
        papers_submitted: bigint;
        papers_approved: bigint;
        avg_review_hours: number | null;
        challenges_created: bigint;
        active_challenges: bigint;
        verifications_performed: bigint;
      };

      const rows = await prisma.$queryRaw<ExpertRow[]>`
        SELECT
          u."id",
          u."username",
          u."name",
          u."userType",
          COALESCE(es."papers_submitted",   0) AS papers_submitted,
          COALESCE(es."papers_approved",    0) AS papers_approved,
          es."avg_review_hours",
          COALESCE(ch."challenges_created", 0) AS challenges_created,
          COALESCE(ch."active_challenges",  0) AS active_challenges,
          COALESCE(v."verifications",       0) AS verifications_performed
        FROM "User" u
        LEFT JOIN (
          SELECT
            "userId",
            COUNT(*)                                                                          AS papers_submitted,
            COUNT(*) FILTER (WHERE status IN ('APPROVED', 'PUBLISHED'))                      AS papers_approved,
            ROUND(
              AVG(EXTRACT(EPOCH FROM ("reviewedAt" - "submittedAt")))
                FILTER (WHERE "reviewedAt" IS NOT NULL AND "submittedAt" IS NOT NULL)
              / 3600,
              1
            )::float                                                                          AS avg_review_hours
          FROM "ExpertSubmission"
          GROUP BY "userId"
        ) es ON es."userId" = u."id"
        LEFT JOIN (
          SELECT
            "createdById",
            COUNT(*)                                       AS challenges_created,
            COUNT(*) FILTER (WHERE "isActive" = true)     AS active_challenges
          FROM "Challenge"
          GROUP BY "createdById"
        ) ch ON ch."createdById" = u."id"
        LEFT JOIN (
          SELECT "verifiedBy", COUNT(*) AS verifications
          FROM "UserChallenge"
          WHERE "verifiedBy" IS NOT NULL
          GROUP BY "verifiedBy"
        ) v ON v."verifiedBy" = u."id"
        WHERE u."userType" IN ('EXPERT', 'ADMIN', 'ANALYST')
          AND u."deletedAt" IS NULL
        ORDER BY papers_approved DESC NULLS LAST, verifications_performed DESC
        LIMIT ${limit}
      `;

      return res.json({
        success: true,
        data: rows.map((r) => ({
          id: r.id,
          username: r.username,
          name: r.name,
          userType: r.userType,
          papersSubmitted: Number(r.papers_submitted),
          papersApproved: Number(r.papers_approved),
          avgReviewHours: r.avg_review_hours != null ? Number(r.avg_review_hours) : null,
          challengesCreated: Number(r.challenges_created),
          activeChallenges: Number(r.active_challenges),
          verificationsPerformed: Number(r.verifications_performed),
        })),
      });
    } catch (error: unknown) {
      console.error('Expert analytics error:', error);
      return res.status(500).json({ success: false, message: 'Error fetching expert analytics' });
    }
  },
);

export default router;
