# Database Schema Overview

**Database:** `sdg_dashboard`
**PostgreSQL:** 14+
**Status:** Fully operational ✅

---

## Tables

| Table | Records | Notes |
|-------|---------|-------|
| `users` | 30 | Includes soft delete (`deleted_at`) |
| `sdgs` | 17 | All 17 UN Sustainable Development Goals |
| `targets` | 169 | UN SDG target framework |
| `indicators` | 251 | UN SDG indicator framework |
| `challenges` | 497 | `challenge_number` range: 1001–1497 |
| `challenge_sdg_mappings` | 497 | Multi-SDG support via `is_primary` |
| `user_challenges` | 35 | Enforced: deadline + max_completions_per_user |
| `follows` | 81 | |
| `posts` | 45 | Includes `is_flagged`, `is_hidden` |
| `post_images` | 30 | |
| `likes` | 120 | |
| `comments` | 60 | Includes `is_flagged`, `is_hidden`, `deleted_at` |
| `audit_log` | — | Populated by app layer on sensitive operations |
| `schema_migrations` | — | Tracks applied incremental migrations |

**Total seed data:** ~1,300+ records across 12 data tables

---

## Views

| View | Purpose |
|------|---------|
| `vw_sdg_summary` | SDG statistics and impact totals |
| `vw_challenge_performance` | Challenge completion metrics |
| `vw_user_leaderboard` | User rankings by SDG points |
| `vw_challenge_multi_sdg` | Multi-SDG challenge mappings |
| `vw_user_feed` | Social feed with posts and engagement |

> See `TECH_DEBT.md` for planned materialized view upgrades at scale.

---

## Enums

| Enum | Values |
|------|--------|
| `user_type` | `USER`, `EXPERT` |
| `post_visibility` | `PUBLIC`, `PRIVATE` |
| `difficulty` | `VERY_EASY`, `EASY`, `MEDIUM`, `HARD`, `VERY_HARD` |
| `age_group` | `ALL`, `YOUTH`, `ADULT`, `SENIOR`, `FAMILY` |
| `repetition_period` | `NONE`, `DAILY`, `WEEKLY`, `MONTHLY`, `QUARTERLY`, `YEARLY` |

---

## Triggers

| Trigger | Table | Purpose |
|---------|-------|---------|
| `trigger_users_updated_at` | `users` | Auto-update `updated_at` |
| `trigger_sdgs_updated_at` | `sdgs` | Auto-update `updated_at` |
| `trigger_challenges_updated_at` | `challenges` | Auto-update `updated_at` |
| `trigger_posts_updated_at` | `posts` | Auto-update `updated_at` |
| `trigger_comments_updated_at` | `comments` | Auto-update `updated_at` |
| `trigger_check_max_completions` | `user_challenges` | Enforce `max_completions_per_user` |
| `trigger_check_challenge_deadline` | `user_challenges` | Block joins after `deadline` |

---

## Key Constraints

| Constraint | Details |
|-----------|---------|
| FK `posts.challenge_id` | `REFERENCES challenges(id) ON DELETE SET NULL` |
| FK `follows` | `ON DELETE RESTRICT` on both `follower_id` and `following_id` |
| Soft delete on `users` | `deleted_at` column; all lookups filter `WHERE deleted_at IS NULL` |
| Soft delete on `comments` | `deleted_at` column; `vw_user_feed` filters deleted comments |
| `password_reset_token_hash` | Stores SHA-256 hex hash — raw token sent to user only |

---

## Folder Structure

```
database/
├── schema.sql              # Full schema — drop + recreate
├── setup.sh                # Fresh local setup
├── export_to_csv.sh        # Export all tables to CSV
├── seeds/                  # Ordered seed files (01–12)
├── migrations/             # Incremental migration files (NNN_description.sql)
├── scripts/
│   ├── migrate.sh          # Run pending migrations against any DB
│   └── generateChallenges.js
├── docs/
│   ├── SCHEMA_OVERVIEW.md  # This file
│   ├── TECH_DEBT.md        # Known issues and deferred improvements
│   ├── SEEDS.md            # Seed data documentation
│   ├── SETUP_BEST_PRACTICES.md
│   ├── TROUBLESHOOTING.md
│   └── ANALYTICS_COMPREHENSIVE.md
└── archive/                # Legacy schemas and migrations
```

---

## Migration Workflow

- **Fresh DB** (local dev, new Neon project): run `setup.sh`
- **Existing DB** (staging, production): run `scripts/migrate.sh`
- Migration files live in `migrations/NNN_description.sql`
- Applied versions tracked in `schema_migrations` table

---

## Verification Queries

```sql
-- Record counts
SELECT table_name, record_count FROM (
  SELECT 'users' as table_name, COUNT(*)::text as record_count FROM users
  UNION ALL SELECT 'challenges', COUNT(*)::text FROM challenges
  UNION ALL SELECT 'user_challenges', COUNT(*)::text FROM user_challenges
  UNION ALL SELECT 'posts', COUNT(*)::text FROM posts
) t;

-- Check no orphaned user_challenges
SELECT COUNT(*) FROM user_challenges uc
LEFT JOIN challenges c ON uc.challenge_id = c.id
WHERE c.id IS NULL;  -- Expected: 0

-- Check soft-deleted users are excluded from lookups
SELECT COUNT(*) FROM users WHERE deleted_at IS NOT NULL;

-- Test views
SELECT * FROM vw_user_leaderboard LIMIT 5;
SELECT * FROM vw_sdg_summary ORDER BY total_completions DESC;
SELECT * FROM vw_challenge_performance LIMIT 5;
```

---

## Connection

```env
# Local
DATABASE_URL=postgresql://localhost:5432/sdg_dashboard

# Neon
DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
```
