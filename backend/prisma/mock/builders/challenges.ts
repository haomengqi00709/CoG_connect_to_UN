/**
 * Challenge builder — generates challenges programmatically from TARGETS data.
 *
 * Pattern: every UN target × every template = maximum combinations.
 *   169 targets × 24 templates = ~4,056 challenges covering all:
 *   - Difficulty levels (VERY_EASY → VERY_HARD)
 *   - Categories (individual, community, systemic)
 *   - Challenge types (INDIVIDUAL, TEAM, COMMUNITY, POLICY, EDUCATIONAL, ORGANIZATIONAL)
 *   - Age groups (ALL, ADULT, YOUTH, SENIOR, FAMILY)
 *   - Impact units (25+ distinct units)
 *   - Verification types (all 5)
 * challengeCode format: {sdgNumber}.{targetNumber}.{seq}
 *   Alpha suffixes (1.a → 1.10, 1.b → 1.11 …) are normalized to pass the
 *   COGS regex check: ^([1-9]|1[0-7])\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,6}$
 */

import type { PrismaClient } from '@prisma/client';
import {
  Difficulty,
  AgeGroup,
  RepetitionPeriod,
  ChallengeType,
  VerificationType,
} from '@prisma/client';
import { TARGETS } from '../../data/targets.js';
import {
  chance,
  dateBetween,
  future,
  past,
  weightedPick,
  randInt,
  normalizeCode,
} from '../helpers.js';

// ── Difficulty system (matches COGS point scale) ───────────────────────────

const DIFFICULTY_SYSTEM: Record<string, { points: number; time: string; cost: string }> = {
  VERY_EASY: { points: 100, time: '<1hr', cost: '<$5/month' },
  EASY: { points: 300, time: '1-4hrs', cost: '$5-$20/month' },
  MEDIUM: { points: 600, time: '4-8hrs', cost: '$20-$50/month' },
  HARD: { points: 1000, time: '8-16hrs', cost: '$50-$100/month' },
  VERY_HARD: { points: 1600, time: '>16hrs', cost: '>$100/month' },
};

const ESTIMATED_COST: Record<string, number> = {
  VERY_EASY: 5,
  EASY: 15,
  MEDIUM: 35,
  HARD: 75,
  VERY_HARD: 150,
};

// ── Challenge templates — full matrix ─────────────────────────────────────
// Each template is used for EVERY target, producing maximum combinations.
// 10 individual + 8 community + 6 systemic = 24 templates × 169 targets ≈ 4,056 challenges.

const TEMPLATES = {
  individual: [
    // Personal habits & tracking
    {
      difficulty: 'VERY_EASY',
      unit: 'days tracked',
      ageGroup: 'ALL',
      verificationType: 'SELF_REPORT',
    },
    { difficulty: 'EASY', unit: 'hours completed', ageGroup: 'ADULT', verificationType: 'TEXT' },
    { difficulty: 'EASY', unit: 'km walked or cycled', ageGroup: 'ALL', verificationType: 'PHOTO' },
    { difficulty: 'EASY', unit: 'items recycled', ageGroup: 'ALL', verificationType: 'PHOTO' },
    {
      difficulty: 'EASY',
      unit: 'meals prepared',
      ageGroup: 'FAMILY',
      verificationType: 'SELF_REPORT',
    },
    // Behaviour change
    { difficulty: 'MEDIUM', unit: 'percentage reduced', ageGroup: 'ALL', verificationType: 'TEXT' },
    {
      difficulty: 'MEDIUM',
      unit: 'posts or articles created',
      ageGroup: 'ALL',
      verificationType: 'TEXT',
    },
    {
      difficulty: 'MEDIUM',
      unit: 'kg of waste diverted',
      ageGroup: 'ALL',
      verificationType: 'PHOTO',
    },
    // Advanced personal
    {
      difficulty: 'HARD',
      unit: 'people directly helped',
      ageGroup: 'ADULT',
      verificationType: 'EXPERT_REVIEW',
    },
    {
      difficulty: 'VERY_HARD',
      unit: 'lives impacted',
      ageGroup: 'ADULT',
      verificationType: 'EXPERT_REVIEW',
    },
  ],
  community: [
    // Volunteer & engage
    {
      difficulty: 'VERY_EASY',
      unit: 'social media posts shared',
      ageGroup: 'ALL',
      verificationType: 'PHOTO',
    },
    {
      difficulty: 'EASY',
      unit: 'hours volunteered',
      ageGroup: 'ADULT',
      verificationType: 'SELF_REPORT',
    },
    {
      difficulty: 'EASY',
      unit: 'actions completed',
      ageGroup: 'ALL',
      verificationType: 'CHECKLIST',
    },
    {
      difficulty: 'MEDIUM',
      unit: 'participants engaged',
      ageGroup: 'ALL',
      verificationType: 'TEXT',
    },
    {
      difficulty: 'MEDIUM',
      unit: 'trees or plants grown',
      ageGroup: 'ALL',
      verificationType: 'PHOTO',
    },
    // Organise & recruit
    { difficulty: 'HARD', unit: 'members recruited', ageGroup: 'ADULT', verificationType: 'TEXT' },
    { difficulty: 'HARD', unit: 'events organised', ageGroup: 'ADULT', verificationType: 'PHOTO' },
    {
      difficulty: 'VERY_HARD',
      unit: 'organisations engaged',
      ageGroup: 'ADULT',
      verificationType: 'EXPERT_REVIEW',
    },
  ],
  systemic: [
    // Advocacy & policy
    {
      difficulty: 'MEDIUM',
      unit: 'meetings attended',
      ageGroup: 'ADULT',
      verificationType: 'TEXT',
    },
    {
      difficulty: 'HARD',
      unit: 'signatures collected',
      ageGroup: 'ADULT',
      verificationType: 'CHECKLIST',
    },
    {
      difficulty: 'HARD',
      unit: 'stakeholders engaged',
      ageGroup: 'ADULT',
      verificationType: 'TEXT',
    },
    {
      difficulty: 'HARD',
      unit: 'policies reviewed',
      ageGroup: 'ADULT',
      verificationType: 'EXPERT_REVIEW',
    },
    // Institutional change
    {
      difficulty: 'VERY_HARD',
      unit: 'policy changes supported',
      ageGroup: 'ADULT',
      verificationType: 'EXPERT_REVIEW',
    },
    {
      difficulty: 'VERY_HARD',
      unit: 'systems transformed',
      ageGroup: 'ADULT',
      verificationType: 'EXPERT_REVIEW',
    },
  ],
} as const;

type Category = keyof typeof TEMPLATES;
const CATEGORIES: Category[] = ['individual', 'community', 'systemic'];

// ── ChallengeType distribution ─────────────────────────────────────────────

function challengeTypeForCategory(category: Category): ChallengeType {
  if (category === 'individual') {
    return weightedPick([
      [ChallengeType.INDIVIDUAL, 80],
      [ChallengeType.TEAM, 20],
    ]);
  }
  if (category === 'community') {
    return weightedPick([
      [ChallengeType.COMMUNITY, 70],
      [ChallengeType.TEAM, 20],
      [ChallengeType.EDUCATIONAL, 10],
    ]);
  }
  return weightedPick([
    [ChallengeType.POLICY, 50],
    [ChallengeType.ORGANIZATIONAL, 30],
    [ChallengeType.EDUCATIONAL, 20],
  ]);
}

// ── Deadline distribution ──────────────────────────────────────────────────

function deadlineAndStatus(): { deadline: Date; isActive: boolean } {
  const r = Math.random();
  if (r < 0.1) return { deadline: dateBetween(past(180), past(1)), isActive: false };
  if (r < 0.3) return { deadline: future(randInt(60, 90)), isActive: true };
  if (r < 0.8) return { deadline: future(randInt(120, 180)), isActive: true };
  return { deadline: future(randInt(300, 365)), isActive: true };
}

// ── SDG-themed Unsplash image IDs ──────────────────────────────────────────

const CHALLENGE_IMAGE_IDS = [
  '1441974231531-c6227db76b6e',
  '1516912481800-cf5b86ca9d18',
  '1508057198265-0ae011cf3b90',
  '1491895200222-0fc4a4c35e38',
  '1544928147-79a2dbc1f389',
  '1450101499163-c8848c66ca85',
  '1416339134316-0e91dc9ded92',
  '1542601906991-ced236c43d99',
  '1557804506-669a67965ba0',
  '1521737604821-2e8ad5f77d79',
  '1534081333815-ae5019106622',
  '1466611653911-0265b1b7f09a',
];

// ── Title / description generators ────────────────────────────────────────

function buildTitle(desc: string, index: number): string {
  const prefixes = [
    // Individual (10)
    `Daily Habit: ${desc.substring(0, 55)}`,
    `30-Day Challenge: ${desc.substring(0, 48)}`,
    `Personal Action: ${desc.substring(0, 49)}`,
    `Track & Reduce: ${desc.substring(0, 50)}`,
    `Family Challenge: ${desc.substring(0, 49)}`,
    `Youth Action: ${desc.substring(0, 52)}`,
    `Behaviour Change: ${desc.substring(0, 48)}`,
    `Lifestyle Shift: ${desc.substring(0, 49)}`,
    `Individual Impact: ${desc.substring(0, 47)}`,
    `Monthly Habit: ${desc.substring(0, 51)}`,
    // Community (8)
    `Community Initiative: ${desc.substring(0, 43)}`,
    `Volunteer Drive: ${desc.substring(0, 49)}`,
    `Neighbourhood Action: ${desc.substring(0, 43)}`,
    `Grassroots Campaign: ${desc.substring(0, 44)}`,
    `Local Impact: ${desc.substring(0, 52)}`,
    `Team Challenge: ${desc.substring(0, 50)}`,
    `Community Pledge: ${desc.substring(0, 47)}`,
    `Collective Action: ${desc.substring(0, 47)}`,
    // Systemic (6)
    `Policy Advocacy: ${desc.substring(0, 49)}`,
    `System Change: ${desc.substring(0, 51)}`,
    `Institutional Reform: ${desc.substring(0, 43)}`,
    `Education & Awareness: ${desc.substring(0, 42)}`,
    `Stakeholder Engagement: ${desc.substring(0, 41)}`,
    `Workplace Practice: ${desc.substring(0, 45)}`,
  ];
  return prefixes[index % prefixes.length];
}

function buildDescription(desc: string, difficulty: string): string {
  const sys = DIFFICULTY_SYSTEM[difficulty];
  return `This challenge contributes to: ${desc}. Time commitment: ${sys.time}. Estimated cost: ${sys.cost}.`;
}

// ── Challenge steps ────────────────────────────────────────────────────────

const STEPS_BY_CATEGORY: Record<Category, string[]> = {
  individual: [
    'Research the challenge and set a clear personal goal.',
    'Take the required action on a consistent daily or weekly basis.',
    'Track your progress using a journal, app, or photos.',
    'Reflect on what you have learned and how your habits have changed.',
    'Submit your proof of completion with documented evidence.',
  ],
  community: [
    'Recruit at least five community members to join you.',
    'Hold a brief planning meeting to assign roles and responsibilities.',
    'Execute the community action together on the agreed date.',
    'Collect participant feedback and document the group impact.',
    'Share your results on the platform and submit collective proof.',
  ],
  systemic: [
    'Research existing policies or systems related to this challenge.',
    'Identify key stakeholders and decision-makers to engage.',
    'Develop a concrete proposal, petition, or action plan.',
    'Present your proposal or take coordinated systemic action.',
    'Document the outcome and submit verifiable evidence of impact.',
  ],
};

function buildSteps(
  category: Category,
  difficulty: string,
): { order: number; instruction: string }[] {
  const all = STEPS_BY_CATEGORY[category];
  const count = ['VERY_EASY', 'EASY'].includes(difficulty) ? 3 : difficulty === 'MEDIUM' ? 4 : 5;
  return all.slice(0, count).map((instruction, i) => ({ order: i + 1, instruction }));
}

export interface GeneratedChallenge {
  oldTargetId: string;
  sdgNumber: number;
  targetNumber: string;
  challengeCode: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  points: number;
  impactUnit: string;
  ageGroup: AgeGroup;
  isRepeatable: boolean;
  estimatedCost: number;
  challengeType: ChallengeType;
  verificationType: VerificationType;
  deadline: Date;
  isActive: boolean;
  startDate: Date | null;
  featuredUntil: Date | null;
  maxCompletionsPerUser: number | null;
  imageUrl: string | null;
  createdAt: Date;
  steps: { order: number; instruction: string }[];
}

// ── Generate all challenges in memory ─────────────────────────────────────
// Uses EVERY template for EVERY target — maximum combinations.
// 169 targets × 24 templates = ~4,056 challenges.

export function generateAllChallenges(): GeneratedChallenge[] {
  const all: GeneratedChallenge[] = [];

  for (const target of TARGETS) {
    let seq = 1001;
    let tplIdx = 0; // global title index for this target

    for (const category of CATEGORIES) {
      const templates = TEMPLATES[category];
      for (const tpl of templates) {
        const { deadline, isActive } = deadlineAndStatus();
        const rawCode = `${target.sdg_number}.${target.target_number}.${seq}`;

        const startDate = isActive && chance(0.1) ? future(randInt(7, 28)) : null;
        const featuredUntil =
          isActive && !startDate && chance(0.05) ? future(randInt(7, 30)) : null;
        const maxCompletionsPerUser = chance(0.2) ? randInt(1, 3) : null;
        const imageUrl = chance(0.6)
          ? `https://images.unsplash.com/photo-${CHALLENGE_IMAGE_IDS[seq % CHALLENGE_IMAGE_IDS.length]}?auto=format&fit=crop&w=800&q=80`
          : null;

        all.push({
          oldTargetId: target.id,
          sdgNumber: target.sdg_number,
          targetNumber: target.target_number,
          challengeCode: normalizeCode(rawCode),
          title: buildTitle(target.description, tplIdx),
          description: buildDescription(target.description, tpl.difficulty),
          difficulty: tpl.difficulty as Difficulty,
          points: DIFFICULTY_SYSTEM[tpl.difficulty].points,
          impactUnit: tpl.unit,
          ageGroup: tpl.ageGroup as AgeGroup,
          isRepeatable: category === 'individual',
          estimatedCost: ESTIMATED_COST[tpl.difficulty],
          challengeType: challengeTypeForCategory(category),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          verificationType: (tpl as any).verificationType as VerificationType,
          deadline,
          isActive,
          startDate,
          featuredUntil,
          maxCompletionsPerUser,
          imageUrl,
          createdAt: dateBetween(past(365), past(7)),
          steps: buildSteps(category, tpl.difficulty),
        });

        seq++;
        tplIdx++;
      }
    }
  }

  return all;
}

// ── Real-world cross-SDG pairs ─────────────────────────────────────────────

const CROSS_SDG: Record<number, number[]> = {
  1: [2, 3, 10],
  2: [1, 3, 12],
  3: [1, 6, 10],
  4: [5, 8, 10],
  5: [4, 8, 10],
  6: [3, 14, 15],
  7: [9, 11, 13],
  8: [4, 9, 10],
  9: [7, 8, 11],
  10: [1, 5, 16],
  11: [7, 9, 13],
  12: [2, 13, 15],
  13: [7, 11, 14, 15],
  14: [6, 13, 15],
  15: [6, 12, 13, 14],
  16: [10, 17],
  17: [1, 8, 16],
};

export async function seedChallenges(prisma: PrismaClient, creatorId: string): Promise<number> {
  const sdgs = await prisma.sDG.findMany({ select: { id: true, sdgNumber: true } });
  const sdgMap = new Map(sdgs.map((s) => [s.sdgNumber, s.id]));

  const targets = await prisma.target.findMany({
    select: { id: true, targetNumber: true, sdgId: true },
  });
  const targetMap = new Map(targets.map((t) => [`${t.sdgId}|${t.targetNumber}`, t.id]));

  const challenges = generateAllChallenges();
  let inserted = 0;
  const insertedIds: { id: string; sdgNumber: number; seq: number }[] = [];

  for (const c of challenges) {
    const sdgId = sdgMap.get(c.sdgNumber);
    if (!sdgId) continue;

    const targetId = targetMap.get(`${sdgId}|${c.targetNumber}`) ?? null;

    const existing = await prisma.challenge.findFirst({
      where: { sdgMappings: { some: { challengeCode: c.challengeCode } } },
      select: { id: true },
    });
    if (existing) {
      insertedIds.push({ id: existing.id, sdgNumber: c.sdgNumber, seq: inserted });
      continue;
    }

    const created = await prisma.challenge.create({
      data: {
        title: c.title,
        description: c.description,
        points: c.points,
        deadline: c.deadline,
        createdById: creatorId,
        difficulty: c.difficulty,
        estimatedCost: c.estimatedCost,
        isRepeatable: c.isRepeatable,
        repetitionPeriod: c.isRepeatable ? RepetitionPeriod.WEEKLY : RepetitionPeriod.NONE,
        ageGroup: c.ageGroup,
        impactUnit: c.impactUnit,
        isActive: c.isActive,
        challengeType: c.challengeType,
        verificationType: c.verificationType,
        startDate: c.startDate,
        featuredUntil: c.featuredUntil,
        maxCompletionsPerUser: c.maxCompletionsPerUser,
        imageUrl: c.imageUrl,
        createdAt: c.createdAt,
        steps: c.steps,
        sdgMappings: {
          create: { sdgId, targetId, isPrimary: true, challengeCode: c.challengeCode },
        },
      },
      select: { id: true },
    });

    insertedIds.push({ id: created.id, sdgNumber: c.sdgNumber, seq: inserted });
    inserted++;
    if (inserted % 50 === 0) {
      process.stdout.write(`\r   Challenges: ${inserted} / ~${challenges.length}`);
    }
  }

  // ── Secondary SDG mappings ────────────────────────────────────────────────
  let secondaryAdded = 0;
  for (const { id, sdgNumber, seq } of insertedIds) {
    if (Math.random() > 0.35) continue;
    const relatedSdgs = CROSS_SDG[sdgNumber] ?? [];
    if (relatedSdgs.length === 0) continue;

    const count = 1 + (Math.random() < 0.3 ? 1 : 0);
    const shuffled = [...relatedSdgs].sort(() => Math.random() - 0.5).slice(0, count);

    for (const secondarySdgNum of shuffled) {
      const secondarySdgId = sdgMap.get(secondarySdgNum);
      if (!secondarySdgId) continue;

      const alreadyMapped = await prisma.challengeSdgMapping.findFirst({
        where: { challengeId: id, sdgId: secondarySdgId },
        select: { id: true },
      });
      if (alreadyMapped) continue;

      const secondaryCode = normalizeCode(`${secondarySdgNum}.1.1.${9000 + seq + secondaryAdded}`);
      await prisma.challengeSdgMapping.create({
        data: {
          challengeId: id,
          sdgId: secondarySdgId,
          isPrimary: false,
          challengeCode: secondaryCode,
        },
      });
      secondaryAdded++;
    }
  }

  process.stdout.write(
    `\r   Challenges: ${inserted} (done) + ${secondaryAdded} secondary SDG mappings\n`,
  );
  return inserted;
}
