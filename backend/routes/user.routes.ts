import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import User from '../models/user.model.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../config/multer.js';
import { uploadFile } from '../services/s3Service.js';
import {
  UpdateProfileSchema,
  UpdateProfileInput,
  AddPointsSchema,
  AddPointsInput,
} from '../schemas/user.schema.js';
import { prisma } from '../config/prisma.js';

/**
 * User Routes
 * Handles user profiles, follow/unfollow, and user stats
 * @author Nishitha Thatha Anil
 */

/**
 * @route   GET /api/users
 * @desc    Get all users with filters
 * @access  Public
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { user_type, search, limit = '50', offset = '0' } = req.query as Record<string, string>;

    const filters: { userType?: string; search?: string } = {};
    if (user_type) filters.userType = user_type;
    if (search) filters.search = search;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const users = await User.findAll(filters, pagination);

    res.json({
      success: true,
      data: users,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: users.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/users/by-username/:username
 * @desc    Resolve a username to a user record (CoGs compatibility).
 *          Prefer this over /api/users/:id when you only have a username.
 * @access  Public
 */
router.get('/by-username/:username', async (req: Request, res: Response) => {
  try {
    const user = await User.findByUsername(req.params.username as string);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error: unknown) {
    console.error('Get user by username error:', error);
    res.status(500).json({ success: false, message: 'Error fetching user' });
  }
});

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Public
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id as string);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error: unknown) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/users/:id/profile
 * @desc    Get user profile with statistics
 * @access  Public
 */
router.get('/:id/profile', async (req: Request, res: Response) => {
  try {
    const profile = await User.getProfileWithStats(req.params.id as string);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error: unknown) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user profile',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Update user profile. Accepts JSON or multipart/form-data (with avatar file).
 * @access  Private
 */
router.put('/:id', authenticate, upload.single('avatar'), async (req: Request, res: Response) => {
  try {
    if (req.user!.id !== (req.params.id as string)) {
      return res
        .status(403)
        .json({ success: false, message: 'You can only update your own profile' });
    }

    let avatarUrl: string | undefined;
    if (req.file) {
      const key = await uploadFile(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        'avatars',
      );
      avatarUrl = key; // store S3 key; frontend resolves to full URL via presigned URL
    }

    // Parse body — works for both JSON and multipart
    const parsed = UpdateProfileSchema.safeParse(req.body);
    const updates = parsed.success ? parsed.data : {};

    const user = await User.update(
      req.params.id as string,
      {
        ...(updates as UpdateProfileInput),
        ...(avatarUrl ? { avatarUrl } : {}),
      } as Parameters<typeof User.update>[1],
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, message: 'Profile updated successfully', data: user });
  } catch (error: unknown) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   POST /api/users/:id/follow
 * @desc    Follow a user
 * @access  Private
 */
router.post('/:id/follow', authenticate, async (req: Request, res: Response) => {
  try {
    const follower_id = req.user!.id;

    const follow = await User.follow(follower_id, req.params.id as string);

    res.json({
      success: true,
      message: 'User followed successfully',
      data: follow,
    });
  } catch (error: unknown) {
    console.error('Follow user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error following user',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   POST /api/users/:id/unfollow
 * @desc    Unfollow a user
 * @access  Private
 */
router.post('/:id/unfollow', authenticate, async (req: Request, res: Response) => {
  try {
    const follower_id = req.user!.id;

    const unfollow = await User.unfollow(follower_id, req.params.id as string);

    res.json({
      success: true,
      message: 'User unfollowed successfully',
      data: unfollow,
    });
  } catch (error: unknown) {
    console.error('Unfollow user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unfollowing user',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/users/:id/followers
 * @desc    Get user's followers
 * @access  Public
 */
router.get('/:id/followers', async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query as Record<string, string>;
    const followers = await User.getFollowers(req.params.id as string, parseInt(limit));

    res.json({
      success: true,
      data: followers,
      count: followers.length,
    });
  } catch (error: unknown) {
    console.error('Get followers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching followers',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/users/:id/following
 * @desc    Get users that this user is following
 * @access  Public
 */
router.get('/:id/following', async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query as Record<string, string>;
    const following = await User.getFollowing(req.params.id as string, parseInt(limit));

    res.json({
      success: true,
      data: following,
      count: following.length,
    });
  } catch (error: unknown) {
    console.error('Get following error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching following',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/users/:followerId/is-following/:followingId
 * @desc    Check if user is following another user
 * @access  Public
 */
router.get('/:followerId/is-following/:followingId', async (req: Request, res: Response) => {
  try {
    const isFollowing = await User.isFollowing(
      req.params.followerId as string,
      req.params.followingId as string,
    );

    res.json({
      success: true,
      data: { is_following: isFollowing },
    });
  } catch (error: unknown) {
    console.error('Check following error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking follow status',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   POST /api/users/:id/points
 * @desc    Add SDG points to user
 * @access  Private (admin/system)
 */
router.post(
  '/:id/points',
  authenticate,
  validate(AddPointsSchema),
  async (req: Request, res: Response) => {
    try {
      const { points } = req.body as AddPointsInput;
      const user = await User.addPoints(req.params.id as string, points);

      res.json({
        success: true,
        message: 'Points added successfully',
        data: user,
      });
    } catch (error: unknown) {
      console.error('Add points error:', error);
      res.status(500).json({
        success: false,
        message: 'Error adding points',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   GET /api/users/:id/streak
 * @desc    Get a user's current streak stats
 * @access  Public
 */
router.get('/:id/streak', async (req: Request, res: Response) => {
  try {
    const streak = await prisma.userStreak.findUnique({
      where: { userId: req.params.id as string },
    });
    res.json({
      success: true,
      data: streak ?? {
        userId: req.params.id,
        currentStreak: 0,
        longestStreak: 0,
        lastActivityAt: null,
      },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch streak' });
  }
});

// ── GET /api/users/me/points/history — paginated points transaction log ───────

router.get('/me/points/history', authenticate, async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1'));
    const limit = Math.min(100, Math.max(1, parseInt((req.query.limit as string) ?? '20')));
    const skip = (page - 1) * limit;

    const rows = await prisma.$queryRaw<
      {
        id: string;
        amount: number;
        balance: bigint;
        reason: string;
        challengeId: string | null;
        createdAt: Date;
      }[]
    >`
      SELECT
        pt.id,
        pt.amount,
        pt.reason,
        pt."challengeId",
        pt."createdAt",
        SUM(pt.amount) OVER (
          PARTITION BY pt."userId"
          ORDER BY pt."createdAt" ASC
          ROWS UNBOUNDED PRECEDING
        ) AS balance
      FROM "PointsTransaction" pt
      WHERE pt."userId" = ${req.user!.id}
      ORDER BY pt."createdAt" DESC
      LIMIT ${limit} OFFSET ${skip}
    `;

    const [{ count }] = await prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) AS count FROM "PointsTransaction" WHERE "userId" = ${req.user!.id}
    `;

    const totalEarned = await prisma.pointsTransaction.aggregate({
      where: { userId: req.user!.id, amount: { gt: 0 } },
      _sum: { amount: true },
    });

    res.json({
      success: true,
      data: rows.map((r) => ({
        id: r.id,
        amount: Number(r.amount),
        balance: Number(r.balance),
        reason: r.reason,
        challengeId: r.challengeId,
        createdAt: r.createdAt,
      })),
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
      meta: { totalEarned: totalEarned._sum.amount ?? 0 },
    });
  } catch (error: unknown) {
    console.error('Points history error:', error);
    res.status(500).json({ success: false, message: 'Error fetching points history' });
  }
});

// ── GET /api/users/me/activity/heatmap — 52-week activity heatmap ─────────────

router.get('/me/activity/heatmap', authenticate, async (req: Request, res: Response) => {
  try {
    const rows = await prisma.$queryRaw<
      { week: Date; activity_count: bigint; unique_verbs: bigint }[]
    >`
      SELECT week, activity_count, unique_verbs
      FROM vw_user_activity_heatmap
      WHERE "userId" = ${req.user!.id}
        AND week >= DATE_TRUNC('week', NOW()) - INTERVAL '52 weeks'
      ORDER BY week ASC
    `;

    res.json({
      success: true,
      data: rows.map((r) => ({
        week: r.week,
        activityCount: Number(r.activity_count),
        uniqueVerbs: Number(r.unique_verbs),
      })),
    });
  } catch (error: unknown) {
    console.error('Activity heatmap error:', error);
    res.status(500).json({ success: false, message: 'Error fetching activity heatmap' });
  }
});

// ── GET /api/users/:id/milestones — user achievement milestones ───────────────

router.get('/:id/milestones', async (req: Request, res: Response) => {
  try {
    const milestones = await prisma.userMilestone.findMany({
      where: { userId: req.params.id as string },
      orderBy: { achievedAt: 'asc' },
    });
    res.json({ success: true, data: milestones });
  } catch (error: unknown) {
    console.error('Get milestones error:', error);
    res.status(500).json({ success: false, message: 'Error fetching milestones' });
  }
});

export default router;
