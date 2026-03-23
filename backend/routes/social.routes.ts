import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import Social from '../models/social.model.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import {
  LikeSchema,
  LikeInput,
  CreateCommentSchema,
  CreateCommentInput,
  UpdateCommentSchema,
  UpdateCommentInput,
} from '../schemas/social.schema.js';

/**
 * Social Routes
 * Handles likes and comments on posts
 * @author Nishitha Thatha Anil
 */

// ============================================
// LIKES
// ============================================

/**
 * @route   POST /api/social/likes
 * @desc    Like a post
 * @access  Private
 */
router.post('/likes', authenticate, validate(LikeSchema), async (req: Request, res: Response) => {
  try {
    const { postId } = req.body as LikeInput;
    const like = await Social.like(req.user!.id, postId);

    res.status(201).json({
      success: true,
      message: 'Post liked successfully',
      data: like,
    });
  } catch (error: unknown) {
    console.error('Like post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error liking post',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   DELETE /api/social/likes
 * @desc    Unlike a post
 * @access  Private
 */
router.delete('/likes', authenticate, validate(LikeSchema), async (req: Request, res: Response) => {
  try {
    const { postId } = req.body as LikeInput;
    await Social.unlike(req.user!.id, postId);

    res.json({
      success: true,
      message: 'Post unliked successfully',
    });
  } catch (error: unknown) {
    console.error('Unlike post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unliking post',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/posts/:postId/likes
 * @desc    Get all likes for a post
 * @access  Public
 */
router.get('/posts/:postId/likes', async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query as Record<string, string>;
    const likes = await Social.getLikesByPost(req.params.postId as string, parseInt(limit));

    res.json({
      success: true,
      data: likes,
      count: likes.length,
    });
  } catch (error: unknown) {
    console.error('Get likes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching likes',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/posts/:postId/likes/count
 * @desc    Get like count for a post
 * @access  Public
 */
router.get('/posts/:postId/likes/count', async (req: Request, res: Response) => {
  try {
    const count = await Social.getLikeCount(req.params.postId as string);

    res.json({
      success: true,
      data: { count },
    });
  } catch (error: unknown) {
    console.error('Get like count error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching like count',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/posts/:postId/likes/user/:userId
 * @desc    Check if user has liked a post
 * @access  Public
 */
router.get('/posts/:postId/likes/user/:userId', async (req: Request, res: Response) => {
  try {
    const hasLiked = await Social.hasUserLiked(
      req.params.userId as string,
      req.params.postId as string,
    );

    res.json({
      success: true,
      data: { has_liked: hasLiked },
    });
  } catch (error: unknown) {
    console.error('Check like status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking like status',
      error: (error as Error).message,
    });
  }
});

// ============================================
// COMMENTS
// ============================================

/**
 * @route   POST /api/social/comments
 * @desc    Create a comment
 * @access  Private
 */
router.post(
  '/comments',
  authenticate,
  validate(CreateCommentSchema),
  async (req: Request, res: Response) => {
    try {
      const { postId, content, parentId } = req.body as CreateCommentInput;

      const comment = await Social.createComment({
        userId: req.user!.id,
        postId,
        content,
        parentId: parentId ?? null,
      });

      res.status(201).json({
        success: true,
        message: 'Comment created successfully',
        data: comment,
      });
    } catch (error: unknown) {
      console.error('Create comment error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating comment',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   GET /api/social/comments/:id
 * @desc    Get comment by ID
 * @access  Public
 */
router.get('/comments/:id', async (req: Request, res: Response) => {
  try {
    const comment = await Social.findCommentById(req.params.id as string);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    res.json({
      success: true,
      data: comment,
    });
  } catch (error: unknown) {
    console.error('Get comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching comment',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/posts/:postId/comments
 * @desc    Get all comments for a post
 * @access  Public
 */
router.get('/posts/:postId/comments', async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const comments = await Social.findCommentsByPost(req.params.postId as string, pagination);

    res.json({
      success: true,
      data: comments,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: comments.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching comments',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/comments/:parentId/replies
 * @desc    Get replies to a comment
 * @access  Public
 */
router.get('/comments/:parentId/replies', async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const replies = await Social.getReplies(req.params.parentId as string, pagination);

    res.json({
      success: true,
      data: replies,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: replies.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get replies error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching replies',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   PUT /api/social/comments/:id
 * @desc    Update comment
 * @access  Private
 */
router.put(
  '/comments/:id',
  authenticate,
  validate(UpdateCommentSchema),
  async (req: Request, res: Response) => {
    try {
      const { content } = req.body as UpdateCommentInput;
      const comment = await Social.updateComment(req.params.id as string, content);

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: 'Comment not found',
        });
      }

      res.json({
        success: true,
        message: 'Comment updated successfully',
        data: comment,
      });
    } catch (error: unknown) {
      console.error('Update comment error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating comment',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   DELETE /api/social/comments/:id
 * @desc    Delete comment (soft delete)
 * @access  Private
 */
router.delete('/comments/:id', authenticate, async (req: Request, res: Response) => {
  try {
    await Social.deleteComment(req.params.id as string);

    res.json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error: unknown) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting comment',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/posts/:postId/comments/count
 * @desc    Get comment count for a post
 * @access  Public
 */
router.get('/posts/:postId/comments/count', async (req: Request, res: Response) => {
  try {
    const count = await Social.getCommentCount(req.params.postId as string);

    res.json({
      success: true,
      data: { count },
    });
  } catch (error: unknown) {
    console.error('Get comment count error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching comment count',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/social/comments/:commentId/is-owner/:userId
 * @desc    Check if user owns comment
 * @access  Public
 */
router.get('/comments/:commentId/is-owner/:userId', async (req: Request, res: Response) => {
  try {
    const isOwner = await Social.isCommentOwner(
      req.params.commentId as string,
      req.params.userId as string,
    );

    res.json({
      success: true,
      data: { is_owner: isOwner },
    });
  } catch (error: unknown) {
    console.error('Check comment ownership error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking comment ownership',
      error: (error as Error).message,
    });
  }
});

export default router;
