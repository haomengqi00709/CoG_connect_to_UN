/**
 * Research mock builder — GRE/GLG models.
 *
 * Creates:
 *   ResearchPaper     — 20–25 papers across 17 SDGs, all statuses represented
 *   Lesson            — 1–2 per published/classified paper (GENERAL + POLICY/KIDS)
 *   ExpertSubmission  — for EXPERT_UPLOAD papers, all submission statuses
 *   FeedPublishEvent  — for PUBLISHED papers with sdgIds
 *
 * Idempotent via DOI upsert on ResearchPaper.
 */

import type { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import {
  ResearchSourceType,
  ResearchStatus,
  LessonStatus,
  SubmissionStatus,
  AudienceLevel,
  ContentSource,
} from '@prisma/client';
import { pick, chance, dateBetween, past, weightedPick, randInt } from '../helpers.js';

// ── Research topics (25 entries) ──────────────────────────────────────────

const RESEARCH_TOPICS = [
  { title: 'Universal Basic Income Pilots and Poverty Reduction Outcomes', sdg: 1 },
  { title: 'Sustainable Agriculture Techniques for Small-Scale Farmers', sdg: 2 },
  { title: 'Impact of Urban Green Spaces on Mental Health Outcomes', sdg: 3 },
  { title: 'Early Childhood Education ROI: Long-Term Economic Benefits', sdg: 4 },
  { title: 'Closing the Gender Pay Gap: Evidence from Nordic Countries', sdg: 5 },
  { title: 'Community-Led Water Sanitation in Rural Kenya', sdg: 6 },
  { title: 'Reducing Carbon Footprint Through Community Solar Initiatives', sdg: 7 },
  { title: 'Digital Financial Services for Underbanked Populations', sdg: 8 },
  { title: 'Blockchain for Transparent Supply Chains in the Garment Industry', sdg: 12 },
  { title: 'Youth Climate Activism and Policy Change: Global Survey Results', sdg: 13 },
  { title: 'Ocean Microplastics and the Marine Food Web: A 10-Year Study', sdg: 14 },
  { title: 'Reforestation Projects and Biodiversity Recovery Rates', sdg: 15 },
  { title: 'Restorative Justice Programs and Recidivism Rates', sdg: 16 },
  { title: 'Smart City Infrastructure and Carbon Emission Reductions', sdg: 11 },
  { title: 'Renewable Energy Transition in Sub-Saharan Africa: Case Studies', sdg: 7 },
  { title: 'Measuring SDG Partnership Effectiveness Across 40 Countries', sdg: 17 },
  { title: 'Circular Economy Models and Waste Reduction in Urban Areas', sdg: 12 },
  { title: 'Access to Clean Cooking Fuels and Respiratory Health Outcomes', sdg: 3 },
  { title: 'Women in STEM: Longitudinal Study of Intervention Effectiveness', sdg: 5 },
  { title: 'Groundwater Depletion and Agricultural Sustainability', sdg: 6 },
  { title: 'Fair Trade Certification and Producer Income in Coffee Farming', sdg: 8 },
  { title: 'Urban Biodiversity Corridors: Planning for Climate Resilience', sdg: 15 },
  { title: 'Participatory Budgeting and Civic Engagement in Latin America', sdg: 16 },
  { title: 'Decentralised Renewable Energy and Rural Electrification', sdg: 7 },
  { title: 'Child Nutrition Outcomes in Community Garden Programmes', sdg: 2 },
];

const JOURNALS = [
  'Nature Sustainability',
  'Science of the Total Environment',
  'Global Environmental Change',
  'Ecological Economics',
  'World Development',
  'The Lancet Planetary Health',
  'Environmental Science & Policy',
  'Sustainability Science',
  'One Earth',
  'Global Food Security',
  'Energy Research & Social Science',
  'Journal of Cleaner Production',
];

const TOPIC_TAGS_POOL = [
  'climate',
  'energy',
  'biodiversity',
  'food-security',
  'gender',
  'education',
  'health',
  'water',
  'poverty',
  'inequality',
  'urban',
  'agriculture',
  'ocean',
  'forest',
  'circular-economy',
  'governance',
  'technology',
  'finance',
  'youth',
  'community',
  'renewable',
  'carbon',
  'adaptation',
  'resilience',
  'policy',
  'innovation',
  'supply-chain',
  'sanitation',
  'nutrition',
  'justice',
];

const MICRO_SUMMARY_PREFIXES = [
  'New research from',
  'Scientists at',
  'A landmark study published in',
  'Researchers have found that',
  'Evidence from',
  'A comprehensive review by',
  'Findings from a multi-country study show that',
];

const ACTIONABILITY = ['community_action', 'individual_action', 'policy_action', 'systemic_change'];

const REJECTION_NOTES = [
  'Methodology does not meet our peer-review standards.',
  'Insufficient sample size for the claims made.',
  'Conflict of interest not adequately disclosed.',
  'Results not reproducible based on provided data.',
];

// ── Helpers ───────────────────────────────────────────────────────────────

function buildMicroSummary(topic: string): string {
  const prefix = pick(MICRO_SUMMARY_PREFIXES);
  return `${prefix} ${faker.company.name()} demonstrates that ${topic.toLowerCase()} initiatives can achieve measurable impact within 12–24 months when supported by coordinated community action and transparent measurement frameworks.`;
}

function buildAbstract(topic: string): string {
  return (
    faker.lorem.paragraphs(3, ' ') +
    ` This study specifically examines ${topic.toLowerCase()}, drawing on data from ` +
    `${faker.number.int({ min: 3, max: 15 })} countries across ` +
    `${faker.number.int({ min: 2, max: 6 })} years of observation.`
  );
}

function lessonTitle(topic: string, audience: AudienceLevel): string {
  const suffix = {
    [AudienceLevel.GENERAL]: 'Community Guide',
    [AudienceLevel.KIDS]: 'Kids Edition',
    [AudienceLevel.POLICY]: 'Policy Brief',
    [AudienceLevel.TEENS]: 'Youth Action Guide',
  }[audience];
  return `${topic} — ${suffix}`;
}

// ── Status distributions ──────────────────────────────────────────────────

const PAPER_STATUS_WEIGHTS: [ResearchStatus, number][] = [
  [ResearchStatus.PUBLISHED, 40],
  [ResearchStatus.CLASSIFIED, 20],
  [ResearchStatus.PROCESSING, 15],
  [ResearchStatus.PENDING, 10],
  [ResearchStatus.REJECTED, 10],
  [ResearchStatus.ARCHIVED, 5],
];

// ── Seed function ─────────────────────────────────────────────────────────

export async function seedResearch(
  prisma: PrismaClient,
  expertIds: string[],
  count = 20,
): Promise<{ papers: number; lessons: number; submissions: number; feedEvents: number }> {
  if (expertIds.length === 0) {
    return { papers: 0, lessons: 0, submissions: 0, feedEvents: 0 };
  }

  const sdgs = await prisma.sDG.findMany({ select: { id: true, sdgNumber: true } });
  const sdgByNumber = new Map(sdgs.map((s) => [s.sdgNumber, s.id]));

  const topics = faker.helpers.arrayElements(
    RESEARCH_TOPICS,
    Math.min(count, RESEARCH_TOPICS.length),
  );

  let paperCount = 0,
    lessonCount = 0,
    subCount = 0,
    feedCount = 0;

  for (const topic of topics) {
    const sdgPrimaryId = sdgByNumber.get(topic.sdg) ?? null;
    const isExpertUpload = chance(0.65);
    const uploader = isExpertUpload ? pick(expertIds) : null;
    const sourceType = uploader
      ? ResearchSourceType.EXPERT_UPLOAD
      : ResearchSourceType.AUTO_HARVEST;
    const year = faker.number.int({ min: 2019, max: 2025 });
    const status = weightedPick(PAPER_STATUS_WEIGHTS);
    const isPublished = status === ResearchStatus.PUBLISHED;
    const isUsable = isPublished || status === ResearchStatus.CLASSIFIED;

    const createdAt = dateBetween(past(365), past(7));
    const publishedAt = isPublished ? dateBetween(createdAt, new Date()) : null;

    const doi = `10.${faker.number.int({ min: 1000, max: 9999 })}/${faker.string.alphanumeric(8).toLowerCase()}`;

    const paper = await prisma.researchPaper.upsert({
      where: { doi },
      update: {},
      create: {
        sourceType,
        title: topic.title,
        authors: Array.from({ length: randInt(2, 5) }, () => faker.person.fullName()),
        journal: chance(0.8) ? pick(JOURNALS) : null,
        year,
        doi,
        url: `https://doi.org/${doi}`,
        abstract: buildAbstract(topic.title),
        pdfKey: uploader ? `papers/${doi.replace('/', '_')}.pdf` : null,
        sdgPrimaryId,
        sdgSecondary: faker.helpers.arrayElements(
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].filter(
            (n) => n !== topic.sdg,
          ),
          { min: 0, max: 3 },
        ),
        topicTags: faker.helpers.arrayElements(TOPIC_TAGS_POOL, { min: 3, max: 7 }),
        microSummaryGeneral: isUsable ? buildMicroSummary(topic.title) : null,
        microSummaryKids:
          isUsable && chance(0.6) ? `Did you know? ${faker.lorem.sentence()}` : null,
        microSummaryPolicy:
          isUsable && chance(0.6) ? `Policymakers should note: ${faker.lorem.sentence()}` : null,
        actionability: isUsable ? pick(ACTIONABILITY) : null,
        status,
        publishedAt,
        uploadedByUserId: uploader,
        createdAt,
      },
      select: { id: true },
    });

    paperCount++;

    // Lessons — only for published/classified papers
    if (isUsable) {
      const numLessons = randInt(1, 2);
      const audiences: AudienceLevel[] = [
        AudienceLevel.GENERAL,
        pick([AudienceLevel.KIDS, AudienceLevel.POLICY, AudienceLevel.TEENS]),
      ];

      for (let i = 0; i < numLessons; i++) {
        const audience = audiences[i];
        const exists = await prisma.lesson.findFirst({
          where: { researchPaperId: paper.id, audienceLevel: audience },
          select: { id: true },
        });
        if (exists) continue;

        await prisma.lesson.create({
          data: {
            researchPaperId: paper.id,
            title: lessonTitle(topic.title, audience),
            introParagraph: faker.lorem.paragraph(),
            mainSummary: faker.lorem.paragraphs(2, ' '),
            keyPoints: Array.from({ length: randInt(3, 5) }, () => faker.lorem.sentence()),
            whyItMatters: faker.lorem.paragraph(),
            audienceLevel: audience,
            createdBySource: ContentSource.AI,
            status: weightedPick<LessonStatus>([
              [LessonStatus.PUBLISHED, 60],
              [LessonStatus.APPROVED, 25],
              [LessonStatus.IN_REVIEW, 15],
            ]),
          },
        });
        lessonCount++;
      }

      // FeedPublishEvent — for published papers
      if (isPublished) {
        const existing = await prisma.feedPublishEvent.findFirst({
          where: { researchPaperId: paper.id },
          select: { id: true },
        });
        if (!existing) {
          const sdgIds = [
            topic.sdg,
            ...faker.helpers.arrayElements(
              [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].filter(
                (n) => n !== topic.sdg,
              ),
              { min: 0, max: 2 },
            ),
          ];
          await prisma.feedPublishEvent.create({
            data: {
              researchPaperId: paper.id,
              sdgIds,
              publishedBy: uploader ?? pick(expertIds),
              publishedAt: publishedAt!,
            },
          });
          feedCount++;
        }
      }
    }

    // ExpertSubmission — for expert-uploaded papers
    if (uploader && expertIds.length >= 2) {
      const reviewer = pick(expertIds.filter((id) => id !== uploader));

      const existing = await prisma.expertSubmission.findUnique({
        where: { researchPaperId: paper.id },
        select: { id: true },
      });
      if (!existing) {
        const submissionStatus = weightedPick<SubmissionStatus>([
          [SubmissionStatus.PUBLISHED, 30],
          [SubmissionStatus.APPROVED, 20],
          [SubmissionStatus.IN_REVIEW, 20],
          [SubmissionStatus.SUBMITTED, 15],
          [SubmissionStatus.CHANGES_REQUESTED, 8],
          [SubmissionStatus.REJECTED, 5],
          [SubmissionStatus.DRAFT, 2],
        ]);

        const isDraft = submissionStatus === SubmissionStatus.DRAFT;
        const reviewableStatuses: SubmissionStatus[] = [
          SubmissionStatus.PUBLISHED,
          SubmissionStatus.APPROVED,
          SubmissionStatus.CHANGES_REQUESTED,
          SubmissionStatus.REJECTED,
        ];
        const isReviewed = reviewableStatuses.includes(submissionStatus);

        const submittedAt = isDraft ? null : dateBetween(createdAt, new Date());
        const reviewedAt = isReviewed && submittedAt ? dateBetween(submittedAt, new Date()) : null;

        await prisma.expertSubmission.create({
          data: {
            userId: uploader,
            researchPaperId: paper.id,
            notes: chance(0.6) ? faker.lorem.sentence() : null,
            status: submissionStatus,
            reviewerId: isReviewed ? reviewer : null,
            reviewNotes:
              isReviewed && chance(0.6)
                ? submissionStatus === SubmissionStatus.REJECTED
                  ? pick(REJECTION_NOTES)
                  : faker.lorem.sentence()
                : null,
            submittedAt,
            reviewedAt,
          },
        });
        subCount++;
      }
    }
  }

  return { papers: paperCount, lessons: lessonCount, submissions: subCount, feedEvents: feedCount };
}
