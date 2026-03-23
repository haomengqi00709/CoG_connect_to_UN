import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import Post from '../models/post.model.js';

/**
 * Feed Routes
 * Handles user feeds (posts from followed users)
 * @author Nishitha Thatha Anil
 */

/**
 * @route   GET /api/feed/user/:userId
 * @desc    Get user's personalized feed (posts from followed users + own posts)
 * @access  Private
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { limit = '20', offset = '0' } = req.query as Record<string, string>;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const feed = await Post.getUserFeed(req.params.userId as string, pagination);

    res.json({
      success: true,
      data: feed,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: feed.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get user feed error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user feed',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/feed/public
 * @desc    Get public feed (all public posts)
 * @access  Public
 */
router.get('/public', async (req: Request, res: Response) => {
  try {
    const { limit = '20', offset = '0' } = req.query as Record<string, string>;

    const filters = { visibility: 'PUBLIC' };
    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const feed = await Post.findAll(filters, pagination);

    res.json({
      success: true,
      data: feed,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: feed.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get public feed error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching public feed',
      error: (error as Error).message,
    });
  }
});

export default router;
