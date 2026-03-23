import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import Post from '../models/post.model.js';
import Social from '../models/social.model.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../config/multer.js';
import { uploadFile } from '../services/s3Service.js';
import {
  CreatePostSchema,
  CreatePostInput,
  UpdatePostSchema,
  UpdatePostInput,
} from '../schemas/post.schema.js';
import { CreateCommentSchema, CreateCommentInput } from '../schemas/social.schema.js';

/**
 * Post Routes
 * Handles social posts with optional image uploads (multipart/form-data or JSON).
 * Also includes comment aliases at /api/posts/:postId/comments (CoGs compatibility).
 * @author Nishitha Thatha Anil
 */

/**
 * @route   GET /api/posts
 * @desc    Get all posts with filters
 * @access  Public
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      user_id,
      sdg_id,
      visibility = 'PUBLIC',
      limit = '20',
      offset = '0',
    } = req.query as Record<string, string>;

    const filters: { userId?: string; sdgId?: string; visibility?: string } = { visibility };
    if (user_id) filters.userId = user_id;
    if (sdg_id) filters.sdgId = sdg_id;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const posts = await Post.findAll(filters, pagination);

    res.json({
      success: true,
      data: posts,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: posts.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching posts',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/posts/:id
 * @desc    Get post by ID
 * @access  Public
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const post = await Post.findById(req.params.id as string);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error: unknown) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching post',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   POST /api/posts
 * @desc    Create a new post. Accepts JSON (images as {key,url} array) OR
 *          multipart/form-data (files uploaded to S3 automatically).
 * @access  Private
 */
router.post('/', authenticate, upload.array('images', 4), async (req: Request, res: Response) => {
  try {
    // Upload any attached files to S3 first
    const uploadedImages: { key: string; url: string | null }[] = [];
    const files = req.files as Express.Multer.File[] | undefined;
    if (files && files.length > 0) {
      for (const file of files) {
        const key = await uploadFile(file.buffer, file.originalname, file.mimetype, 'posts');
        uploadedImages.push({ key, url: null });
      }
    }

    // Support both JSON body (images array) and multipart (uploaded above)
    let bodyImages: { key: string; url?: string | null }[] = [];
    if (uploadedImages.length > 0) {
      bodyImages = uploadedImages;
    } else if (req.body.images) {
      bodyImages =
        typeof req.body.images === 'string' ? JSON.parse(req.body.images) : req.body.images;
    }

    const parsed = CreatePostSchema.parse({
      caption: req.body.caption,
      visibility: req.body.visibility,
      sdgId: req.body.sdgId,
      isChallengePost: req.body.isChallengePost === 'true' || req.body.isChallengePost === true,
      challengeId: req.body.challengeId,
      images: bodyImages,
    });

    const post = await Post.create({
      userId: req.user!.id,
      caption: parsed.caption,
      visibility: parsed.visibility,
      sdgId: parsed.sdgId,
      isChallengePost: parsed.isChallengePost,
      challengeId: parsed.challengeId,
      images: parsed.images,
    });

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: post,
    });
  } catch (error: unknown) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating post',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   PUT /api/posts/:id
 * @desc    Update post
 * @access  Private
 */
router.put(
  '/:id',
  authenticate,
  validate(UpdatePostSchema),
  async (req: Request, res: Response) => {
    try {
      const { caption, sdgId, visibility } = req.body as UpdatePostInput;
      const post = await Post.update(req.params.id as string, { caption, sdgId, visibility });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: 'Post not found',
        });
      }

      res.json({
        success: true,
        message: 'Post updated successfully',
        data: post,
      });
    } catch (error: unknown) {
      console.error('Update post error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating post',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete post
 * @access  Private
 */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    await Post.delete(req.params.id as string);

    res.json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error: unknown) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting post',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/posts/user/:userId
 * @desc    Get posts by user
 * @access  Public
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { limit = '20', offset = '0' } = req.query as Record<string, string>;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const posts = await Post.findByUser(req.params.userId as string, pagination);

    res.json({
      success: true,
      data: posts,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: posts.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user posts',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/posts/challenge/:challengeId
 * @desc    Get posts by challenge
 * @access  Public
 */
router.get('/challenge/:challengeId', async (req: Request, res: Response) => {
  try {
    const { limit = '20', offset = '0' } = req.query as Record<string, string>;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const posts = await Post.findByChallengeId(req.params.challengeId as string, pagination);

    res.json({
      success: true,
      data: posts,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: posts.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get challenge posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching challenge posts',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/posts/:postId/stats
 * @desc    Get post statistics
 * @access  Public
 */
router.get('/:postId/stats', async (req: Request, res: Response) => {
  try {
    const stats = await Post.getStats(req.params.postId as string);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error: unknown) {
    console.error('Get post stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching post stats',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/posts/:postId/is-owner/:userId
 * @desc    Check if user owns post
 * @access  Public
 */
router.get('/:postId/is-owner/:userId', async (req: Request, res: Response) => {
  try {
    const isOwner = await Post.isOwner(req.params.postId as string, req.params.userId as string);

    res.json({
      success: true,
      data: { is_owner: isOwner },
    });
  } catch (error: unknown) {
    console.error('Check ownership error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking ownership',
      error: (error as Error).message,
    });
  }
});

export default router;

// ── Comment aliases at /api/posts/:postId/comments (CoGs route compatibility) ─
// These mirror /api/social/posts/:postId/comments and /api/social/comments.

export const postCommentRouter: Router = express.Router({ mergeParams: true });

postCommentRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;
    const comments = await Social.findCommentsByPost(req.params.postId as string, {
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
    res.json({ success: true, data: comments, count: comments.length });
  } catch (error: unknown) {
    res.status(500).json({ success: false, message: 'Error fetching comments' });
  }
});

postCommentRouter.post(
  '/',
  authenticate,
  validate(CreateCommentSchema),
  async (req: Request, res: Response) => {
    try {
      const { content, parentId } = req.body as CreateCommentInput;
      const comment = await Social.createComment({
        userId: req.user!.id,
        postId: req.params.postId as string,
        content,
        parentId: parentId ?? null,
      });
      res.status(201).json({ success: true, data: comment });
    } catch (error: unknown) {
      res.status(500).json({ success: false, message: 'Error creating comment' });
    }
  },
);
