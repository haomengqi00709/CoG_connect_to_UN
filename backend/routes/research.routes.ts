/**
 * GRE / GLG Routes — Guardian Research Engine & Lesson Generator
 *
 * Research Papers:
 *   GET    /api/research                     — list published papers (paginated, filterable)
 *   GET    /api/research/:id                 — single paper with lessons
 *   POST   /api/research                     — upload a new paper (EXPERT / ADMIN)
 *   PUT    /api/research/:id                 — update metadata (EXPERT owner or ADMIN)
 *   DELETE /api/research/:id                 — soft-archive (ADMIN only)
 *   GET    /api/research/:id/lessons         — lessons for a paper
 *
 * Lessons:
 *   GET    /api/research/lessons/:id         — single lesson
 *   POST   /api/research/:id/lessons         — create lesson for a paper (ADMIN)
 *   PUT    /api/research/lessons/:id         — update lesson (ADMIN)
 *
 * Expert Submissions:
 *   GET    /api/research/submissions         — own submissions (EXPERT) or all (ADMIN)
 *   GET    /api/research/submissions/:id     — single submission
 *   POST   /api/research/submissions         — create draft submission (EXPERT)
 *   PUT    /api/research/submissions/:id     — update / submit for review (EXPERT)
 *   POST   /api/research/submissions/:id/review — approve / reject (ADMIN)
 *
 * Research Feed:
 *   GET    /api/research/feed                — latest published papers (with subscription boost)
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import httpCache from '../middleware/httpCache.js';
import { validate } from '../middleware/validate.js';
import {
  CreateResearchPaperSchema,
  UpdateResearchPaperSchema,
  CreateLessonSchema,
  UpdateLessonSchema,
  UpdateSubmissionSchema,
  ReviewSubmissionSchema,
} from '../schemas/research.schema.js';
import { ResearchStatus, LessonStatus, SubmissionStatus, ResearchSourceType } from '@prisma/client';

const router: Router = express.Router();

// ── Auth helpers ──────────────────────────────────────────────────────────────

const requireAuth = authenticate;

const requireExpert = (req: Request, res: Response, next: NextFunction): void => {
  const t = req.user?.userType;
  if (t === 'EXPERT' || t === 'ADMIN') return next();
  res.status(403).json({ success: false, message: 'Expert or Admin access required' });
};

const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.userType !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};

// ── Pagination helper ─────────────────────────────────────────────────────────
const parsePage = (query: Record<string, string>) => ({
  page: Math.max(1, parseInt(query['page'] || '1', 10)),
  limit: Math.min(50, parseInt(query['limit'] || '20', 10)),
});

// =============================================================================
// RESEARCH FEED
// =============================================================================

// GET /api/research/feed — published papers, newest first, subscription-boosted
// Must be before /:id to avoid route conflict
router.get('/feed', httpCache(600, 3600), async (req: Request, res: Response) => {
  const { page, limit } = parsePage(req.query as Record<string, string>);
  const sdgId = req.query['sdgId'] as string | undefined;

  try {
    const where = {
      status: ResearchStatus.PUBLISHED,
      ...(sdgId ? { sdgPrimaryId: sdgId } : {}),
    };

    const [papers, total] = await Promise.all([
      prisma.researchPaper.findMany({
        where,
        select: {
          id: true,
          title: true,
          authors: true,
          journal: true,
          year: true,
          doi: true,
          url: true,
          microSummaryGeneral: true,
          topicTags: true,
          actionability: true,
          publishedAt: true,
          sdgPrimary: {
            select: { id: true, sdgNumber: true, name: true, color: true, icon: true },
          },
        },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.researchPaper.count({ where }),
    ]);

    res.json({
      success: true,
      data: papers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch research feed' });
  }
});

// =============================================================================
// SUBMISSIONS (before /:id to avoid collision)
// =============================================================================

// GET /api/research/submissions
router.get('/submissions', requireAuth, async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const userType = req.user!.userType;
  const { page, limit } = parsePage(req.query as Record<string, string>);

  // Admins see all; experts see only their own
  const where = userType === 'ADMIN' ? {} : { userId };

  try {
    const [subs, total] = await Promise.all([
      prisma.expertSubmission.findMany({
        where,
        include: {
          researchPaper: { select: { id: true, title: true, status: true, sdgPrimaryId: true } },
          reviewer: { select: { id: true, username: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.expertSubmission.count({ where }),
    ]);
    res.json({
      success: true,
      data: subs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch submissions' });
  }
});

// GET /api/research/submissions/:id
router.get('/submissions/:id', requireAuth, async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const userType = req.user!.userType;
  const id = req.params['id'] as string;

  try {
    const sub = await prisma.expertSubmission.findUnique({
      where: { id },
      include: {
        researchPaper: true,
        reviewer: { select: { id: true, username: true, name: true } },
      },
    });
    if (!sub) {
      res.status(404).json({ success: false, message: 'Submission not found' });
      return;
    }
    // Experts can only see their own
    if (userType !== 'ADMIN' && sub.userId !== userId) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    res.json({ success: true, data: sub });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch submission' });
  }
});

// POST /api/research/submissions — create draft (Expert creates paper + submission together)
router.post(
  '/submissions',
  requireAuth,
  requireExpert,
  validate(CreateResearchPaperSchema),
  async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const {
      title,
      authors,
      journal,
      year,
      doi,
      url,
      abstract,
      sdgPrimaryId,
      sdgSecondary,
      topicTags,
      microSummaryGeneral,
      notes,
    } = req.body as Record<string, unknown>;

    try {
      const result = await prisma.$transaction(async (tx) => {
        const paper = await tx.researchPaper.create({
          data: {
            sourceType: ResearchSourceType.EXPERT_UPLOAD,
            title: title as string,
            authors: authors as string[],
            journal: journal as string | undefined,
            year: year as number | undefined,
            doi: doi as string | undefined,
            url: url as string | undefined,
            abstract: abstract as string | undefined,
            sdgPrimaryId: sdgPrimaryId as string | undefined,
            sdgSecondary: sdgSecondary as number[],
            topicTags: topicTags as string[],
            microSummaryGeneral: microSummaryGeneral as string | undefined,
            uploadedByUserId: userId,
            status: ResearchStatus.PENDING,
          },
        });
        const submission = await tx.expertSubmission.create({
          data: {
            userId,
            researchPaperId: paper.id,
            notes: notes as string | undefined,
            status: SubmissionStatus.DRAFT,
          },
        });
        return { paper, submission };
      });

      res.status(201).json({ success: true, data: result });
    } catch (err: unknown) {
      const isDupe = (err as { code?: string }).code === 'P2002';
      if (isDupe) {
        res.status(409).json({ success: false, message: 'A paper with that DOI already exists' });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to create submission' });
    }
  },
);

// PUT /api/research/submissions/:id — update notes or submit for review
router.put(
  '/submissions/:id',
  requireAuth,
  requireExpert,
  validate(UpdateSubmissionSchema),
  async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const id = req.params['id'] as string;
    const { notes, submit } = req.body as { notes?: string; submit?: boolean };

    try {
      const sub = await prisma.expertSubmission.findUnique({ where: { id } });
      if (!sub) {
        res.status(404).json({ success: false, message: 'Submission not found' });
        return;
      }
      if (sub.userId !== userId && req.user!.userType !== 'ADMIN') {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }
      if (
        sub.status !== SubmissionStatus.DRAFT &&
        sub.status !== SubmissionStatus.CHANGES_REQUESTED
      ) {
        res.status(400).json({
          success: false,
          message: `Cannot edit a submission with status '${sub.status}'`,
        });
        return;
      }

      const updated = await prisma.expertSubmission.update({
        where: { id },
        data: {
          ...(notes !== undefined && { notes }),
          ...(submit && {
            status: SubmissionStatus.SUBMITTED,
            submittedAt: new Date(),
          }),
        },
      });
      res.json({ success: true, data: updated });
    } catch {
      res.status(500).json({ success: false, message: 'Failed to update submission' });
    }
  },
);

// POST /api/research/submissions/:id/review — admin approve/reject
router.post(
  '/submissions/:id/review',
  requireAuth,
  requireAdmin,
  validate(ReviewSubmissionSchema),
  async (req: Request, res: Response) => {
    const reviewerId = req.user!.id;
    const id = req.params['id'] as string;
    const { action, reviewNotes } = req.body as {
      action: 'approve' | 'reject' | 'request_changes';
      reviewNotes?: string;
    };

    const STATUS_MAP: Record<string, SubmissionStatus> = {
      approve: SubmissionStatus.APPROVED,
      reject: SubmissionStatus.REJECTED,
      request_changes: SubmissionStatus.CHANGES_REQUESTED,
    };

    try {
      const sub = await prisma.expertSubmission.findUnique({
        where: { id },
        include: { researchPaper: { select: { id: true } } },
      });
      if (!sub) {
        res.status(404).json({ success: false, message: 'Submission not found' });
        return;
      }

      const newStatus = STATUS_MAP[action];

      const [updated] = await prisma.$transaction([
        prisma.expertSubmission.update({
          where: { id },
          data: {
            status: newStatus,
            reviewerId,
            reviewNotes: reviewNotes ?? null,
            reviewedAt: new Date(),
          },
        }),
        // If approved → publish the paper and create a feed event
        ...(action === 'approve'
          ? [
              prisma.researchPaper.update({
                where: { id: sub.researchPaperId },
                data: { status: ResearchStatus.PUBLISHED, publishedAt: new Date() },
              }),
              prisma.feedPublishEvent.create({
                data: {
                  researchPaperId: sub.researchPaperId,
                  publishedBy: reviewerId,
                },
              }),
            ]
          : []),
      ]);

      res.json({ success: true, data: updated });
    } catch {
      res.status(500).json({ success: false, message: 'Failed to review submission' });
    }
  },
);

// =============================================================================
// LESSONS (before /:id)
// =============================================================================

// GET /api/research/lessons/:id
router.get('/lessons/:id', httpCache(300, 3600), async (req: Request, res: Response) => {
  const id = req.params['id'] as string;
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: { researchPaper: { select: { id: true, title: true, sdgPrimaryId: true } } },
    });
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Lesson not found' });
      return;
    }
    res.json({ success: true, data: lesson });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch lesson' });
  }
});

// PUT /api/research/lessons/:id
router.put(
  '/lessons/:id',
  requireAuth,
  requireAdmin,
  validate(UpdateLessonSchema),
  async (req: Request, res: Response) => {
    const id = req.params['id'] as string;
    const { title, introParagraph, mainSummary, keyPoints, whyItMatters, audienceLevel, status } =
      req.body as Record<string, unknown>;

    try {
      const lesson = await prisma.lesson.update({
        where: { id },
        data: {
          ...(title !== undefined && { title: title as string }),
          ...(introParagraph !== undefined && { introParagraph: introParagraph as string }),
          ...(mainSummary !== undefined && { mainSummary: mainSummary as string }),
          ...(keyPoints !== undefined && { keyPoints: keyPoints as string[] }),
          ...(whyItMatters !== undefined && { whyItMatters: whyItMatters as string }),
          ...(audienceLevel !== undefined && { audienceLevel: audienceLevel as never }),
          ...(status !== undefined && { status: status as LessonStatus }),
        },
      });
      res.json({ success: true, data: lesson });
    } catch (err: unknown) {
      const notFound = (err as { code?: string }).code === 'P2025';
      if (notFound) {
        res.status(404).json({ success: false, message: 'Lesson not found' });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to update lesson' });
    }
  },
);

// =============================================================================
// RESEARCH PAPERS
// =============================================================================

// GET /api/research — published papers list
router.get('/', httpCache(300, 3600), async (req: Request, res: Response) => {
  const { page, limit } = parsePage(req.query as Record<string, string>);
  const { sdgId, status, search, tag } = req.query as Record<string, string>;

  // Non-admins only see published papers
  const isAdmin = req.user?.userType === 'ADMIN';
  const statusFilter = status && isAdmin ? (status as ResearchStatus) : ResearchStatus.PUBLISHED;

  try {
    const where = {
      status: statusFilter,
      ...(sdgId ? { sdgPrimaryId: sdgId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { abstract: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(tag ? { topicTags: { has: tag } } : {}),
    };

    const [papers, total] = await Promise.all([
      prisma.researchPaper.findMany({
        where,
        select: {
          id: true,
          title: true,
          authors: true,
          journal: true,
          year: true,
          doi: true,
          url: true,
          abstract: true,
          topicTags: true,
          microSummaryGeneral: true,
          actionability: true,
          status: true,
          publishedAt: true,
          createdAt: true,
          sdgPrimary: {
            select: { id: true, sdgNumber: true, name: true, color: true, icon: true },
          },
          _count: { select: { lessons: true } },
        },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.researchPaper.count({ where }),
    ]);

    res.json({
      success: true,
      data: papers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch research papers' });
  }
});

// GET /api/research/:id — single paper with full detail
router.get('/:id', httpCache(300, 3600), async (req: Request, res: Response) => {
  const id = req.params['id'] as string;
  const isAdmin = req.user?.userType === 'ADMIN';

  try {
    const paper = await prisma.researchPaper.findUnique({
      where: { id },
      include: {
        sdgPrimary: { select: { id: true, sdgNumber: true, name: true, color: true, icon: true } },
        lessons: {
          where: isAdmin ? {} : { status: LessonStatus.PUBLISHED },
          select: { id: true, title: true, audienceLevel: true, status: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        },
        submission: isAdmin
          ? {
              include: {
                user: { select: { id: true, username: true } },
                reviewer: { select: { id: true, username: true } },
              },
            }
          : false,
        _count: { select: { feedEvents: true } },
      },
    });

    if (!paper) {
      res.status(404).json({ success: false, message: 'Research paper not found' });
      return;
    }
    // Non-admins can only view published papers
    if (!isAdmin && paper.status !== ResearchStatus.PUBLISHED) {
      res.status(404).json({ success: false, message: 'Research paper not found' });
      return;
    }
    res.json({ success: true, data: paper });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch research paper' });
  }
});

// GET /api/research/:id/lessons
router.get('/:id/lessons', httpCache(300, 3600), async (req: Request, res: Response) => {
  const paperId = req.params['id'] as string;
  const isAdmin = req.user?.userType === 'ADMIN';

  try {
    const lessons = await prisma.lesson.findMany({
      where: {
        researchPaperId: paperId,
        ...(isAdmin ? {} : { status: LessonStatus.PUBLISHED }),
      },
      orderBy: [{ audienceLevel: 'asc' }, { createdAt: 'asc' }],
    });
    res.json({ success: true, data: lessons });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch lessons' });
  }
});

// POST /api/research/:id/lessons — admin creates a lesson for a paper
router.post(
  '/:id/lessons',
  requireAuth,
  requireAdmin,
  validate(CreateLessonSchema),
  async (req: Request, res: Response) => {
    const researchPaperId = req.params['id'] as string;
    const {
      title,
      introParagraph,
      mainSummary,
      keyPoints,
      whyItMatters,
      audienceLevel,
      createdBySource,
    } = req.body as Record<string, unknown>;

    try {
      const lesson = await prisma.lesson.create({
        data: {
          researchPaperId,
          title: title as string,
          introParagraph: introParagraph as string | undefined,
          mainSummary: mainSummary as string,
          keyPoints: keyPoints as string[],
          whyItMatters: whyItMatters as string | undefined,
          audienceLevel: audienceLevel as never,
          createdBySource: createdBySource as never,
          status: LessonStatus.DRAFT,
        },
      });
      res.status(201).json({ success: true, data: lesson });
    } catch (err: unknown) {
      const notFound = (err as { code?: string }).code === 'P2003';
      if (notFound) {
        res.status(404).json({ success: false, message: 'Research paper not found' });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to create lesson' });
    }
  },
);

// PUT /api/research/:id — update paper metadata
router.put(
  '/:id',
  requireAuth,
  requireExpert,
  validate(UpdateResearchPaperSchema),
  async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const userType = req.user!.userType;
    const id = req.params['id'] as string;

    try {
      const paper = await prisma.researchPaper.findUnique({
        where: { id },
        select: { id: true, uploadedByUserId: true },
      });
      if (!paper) {
        res.status(404).json({ success: false, message: 'Research paper not found' });
        return;
      }
      // Experts can only edit their own
      if (userType !== 'ADMIN' && paper.uploadedByUserId !== userId) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }

      const {
        title,
        authors,
        journal,
        year,
        doi,
        url,
        abstract,
        fullText,
        sdgPrimaryId,
        sdgSecondary,
        topicTags,
        microSummaryGeneral,
        microSummaryKids,
        microSummaryPolicy,
        actionability,
        status,
      } = req.body as Record<string, unknown>;

      const updated = await prisma.researchPaper.update({
        where: { id },
        data: {
          ...(title !== undefined && { title: title as string }),
          ...(authors !== undefined && { authors: authors as string[] }),
          ...(journal !== undefined && { journal: journal as string }),
          ...(year !== undefined && { year: year as number }),
          ...(doi !== undefined && { doi: doi as string }),
          ...(url !== undefined && { url: url as string }),
          ...(abstract !== undefined && { abstract: abstract as string }),
          ...(fullText !== undefined && { fullText: fullText as string }),
          ...(sdgPrimaryId !== undefined && { sdgPrimaryId: sdgPrimaryId as string }),
          ...(sdgSecondary !== undefined && { sdgSecondary: sdgSecondary as number[] }),
          ...(topicTags !== undefined && { topicTags: topicTags as string[] }),
          ...(microSummaryGeneral !== undefined && {
            microSummaryGeneral: microSummaryGeneral as string,
          }),
          ...(microSummaryKids !== undefined && { microSummaryKids: microSummaryKids as string }),
          ...(microSummaryPolicy !== undefined && {
            microSummaryPolicy: microSummaryPolicy as string,
          }),
          ...(actionability !== undefined && { actionability: actionability as string }),
          // Only admin can change status
          ...(status !== undefined && userType === 'ADMIN' && { status: status as ResearchStatus }),
        },
      });
      res.json({ success: true, data: updated });
    } catch {
      res.status(500).json({ success: false, message: 'Failed to update research paper' });
    }
  },
);

// DELETE /api/research/:id — archive (admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const id = req.params['id'] as string;
  try {
    await prisma.researchPaper.update({
      where: { id },
      data: { status: ResearchStatus.ARCHIVED },
    });
    res.json({ success: true, message: 'Research paper archived' });
  } catch (err: unknown) {
    const notFound = (err as { code?: string }).code === 'P2025';
    if (notFound) {
      res.status(404).json({ success: false, message: 'Research paper not found' });
      return;
    }
    res.status(500).json({ success: false, message: 'Failed to archive research paper' });
  }
});

// ── GET /api/lessons — standalone lesson list (CoGs compatibility) ─────────────
// Mirrors /api/research/lessons for clients that expect this path.
router.get('/lessons', httpCache(300, 3600), async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt((req.query.limit as string) ?? '20'), 100);
    const offset = parseInt((req.query.offset as string) ?? '0');
    const sdgId = req.query.sdg_id as string | undefined;

    const lessons = await prisma.lesson.findMany({
      where: {
        status: 'PUBLISHED',
        ...(sdgId ? { researchPaper: { sdgPrimaryId: sdgId } } : {}),
      },
      select: {
        id: true,
        title: true,
        introParagraph: true,
        keyPoints: true,
        audienceLevel: true,
        status: true,
        createdAt: true,
        researchPaper: { select: { id: true, title: true, sdgPrimaryId: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    res.json({
      success: true,
      data: lessons,
      pagination: { limit, offset, count: lessons.length },
    });
  } catch (error: unknown) {
    console.error('List lessons error:', error);
    res.status(500).json({ success: false, message: 'Failed to list lessons' });
  }
});

export default router;
