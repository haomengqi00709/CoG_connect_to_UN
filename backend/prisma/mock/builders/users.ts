import type { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';
import { UserType } from '@prisma/client';
import { CONFIG } from '../config.js';
import { chance, dateBetween, past } from '../helpers.js';

/** Pre-hash the shared password once — reuse for every user to stay fast. */
export async function hashPassword(): Promise<string> {
  return bcrypt.hash(CONFIG.PASSWORD_PLAIN, 10);
}

// ── Role assignment ────────────────────────────────────────────────────────
// First 9 regular users get elevated roles for richer analytics.
// Remaining users are all USER.

function userTypeForIndex(i: number): UserType {
  if (i <= 5) return UserType.EXPERT;
  if (i <= 7) return UserType.ANALYST;
  if (i <= 9) return UserType.MODERATOR;
  return UserType.USER;
}

// ── SDG points by role ─────────────────────────────────────────────────────

function sdgPointsForRole(userType: UserType): number {
  switch (userType) {
    case UserType.EXPERT:
    case UserType.ADMIN:
      return faker.number.int({ min: 5_000, max: 15_000 });
    case UserType.ANALYST:
    case UserType.MODERATOR:
      return faker.number.int({ min: 2_000, max: 8_000 });
    default:
      return faker.number.int({ min: 0, max: 2_000 });
  }
}

// ── lastLoginAt with four recency windows ──────────────────────────────────

function lastLoginAt(): Date | null {
  const r = Math.random();
  if (r < 0.1) return null; // 10% never logged in
  if (r < 0.4) return dateBetween(past(7), new Date()); // 30% active
  if (r < 0.65) return dateBetween(past(30), past(7)); // 25% recent
  if (r < 0.85) return dateBetween(past(90), past(30)); // 20% at-risk
  return dateBetween(past(365), past(90)); // 15% churned
}

// ── Notification preferences ───────────────────────────────────────────────

function notificationPreferences(): object | null {
  if (!chance(0.6)) return null;
  return {
    email: {
      challenges: chance(0.8),
      achievements: chance(0.7),
      follows: chance(0.5),
      comments: chance(0.6),
    },
    push: { challenges: chance(0.6), achievements: chance(0.8), newFollower: chance(0.7) },
    digest: { weekly: chance(0.4) },
  };
}

/** Build the two named VIP users. */
export function buildVipUsers(passwordHash: string) {
  return CONFIG.VIP_USERS.map((vip) => ({
    email: vip.email,
    username: vip.username,
    name: vip.name,
    password: passwordHash,
    bio: vip.bio,
    avatarUrl: vip.avatarUrl,
    userType: vip.userType as UserType,
    sdgPoints: vip.sdgPoints,
    assignedSdg: [...vip.assignedSdg],
    isVerified: vip.isVerified,
    lastLoginAt: dateBetween(past(3), new Date()),
    notificationPreferences: notificationPreferences(),
  }));
}

/** Build a single regular mock user at 1-based index i. */
export function buildRegularUser(i: number, passwordHash: string) {
  const seq = String(i).padStart(4, '0');
  const num = ((i - 1) % 70) + 1; // pravatar has 70 images (1–70)
  const userType = userTypeForIndex(i);

  return {
    email: `user_${seq}@example.com`,
    username: `user_${seq}`,
    name: faker.person.fullName(),
    password: passwordHash,
    bio: chance(0.6) ? faker.lorem.sentence() : null,
    avatarUrl: `https://i.pravatar.cc/150?img=${num}`,
    userType,
    sdgPoints: sdgPointsForRole(userType),
    assignedSdg: faker.helpers.arrayElements(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
      {
        min: 1,
        max: 5,
      },
    ),
    isVerified: userType !== UserType.USER || chance(0.75),
    // Spread signups over 18 months for cohort analytics
    createdAt: dateBetween(past(548), new Date()),
    lastLoginAt: lastLoginAt(),
    notificationPreferences: notificationPreferences(),
  };
}

/** Upsert VIP users (always idempotent — safe to re-run). */
export async function seedVipUsers(
  prisma: PrismaClient,
  passwordHash: string,
): Promise<{ id: string; email: string }[]> {
  const vipData = buildVipUsers(passwordHash);
  const results = [];
  for (const data of vipData) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: { sdgPoints: data.sdgPoints, avatarUrl: data.avatarUrl, userType: data.userType },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: data as any,
      select: { id: true, email: true },
    });
    results.push(user);
  }
  return results;
}

/**
 * Create regular users.
 * Phase 1: sequential upsert (safe for 100 rows).
 * Phase 2: createMany in batches (fast for 10K rows).
 */
export async function seedRegularUsers(
  prisma: PrismaClient,
  count: number,
  passwordHash: string,
  batchSize: number,
): Promise<{ id: string; email: string }[]> {
  const rows = Array.from({ length: count }, (_, i) => buildRegularUser(i + 1, passwordHash));

  if (count <= 200) {
    const created = [];
    for (const data of rows) {
      const user = await prisma.user.upsert({
        where: { email: data.email },
        update: {},
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        create: data as any,
        select: { id: true, email: true },
      });
      created.push(user);
    }
    return created;
  }

  for (let i = 0; i < rows.length; i += batchSize) {
    await prisma.user.createMany({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: rows.slice(i, i + batchSize) as any,
      skipDuplicates: true,
    });
    process.stdout.write(
      `\r   Regular users: ${Math.min(i + batchSize, rows.length).toLocaleString()} / ${rows.length.toLocaleString()}`,
    );
  }
  process.stdout.write('\n');

  return prisma.user.findMany({
    where: { email: { endsWith: '@example.com' } },
    select: { id: true, email: true },
  });
}
