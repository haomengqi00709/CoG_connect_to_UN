-- 04_views.sql — all regular + materialized views for core platform
-- Applied by: prisma/sql/apply.sql


-- ── 8a. vw_sdg_summary (materialized) ────────────────────────────────────────
-- Refresh: REFRESH MATERIALIZED VIEW CONCURRENTLY vw_sdg_summary;
DROP INDEX IF EXISTS idx_mv_sdg_summary_id;
DROP MATERIALIZED VIEW IF EXISTS vw_sdg_summary;
CREATE MATERIALIZED VIEW vw_sdg_summary AS
WITH challenge_stats AS (
    SELECT
        m."sdgId",
        COUNT(DISTINCT m."challengeId")                                      AS total_challenges,
        COUNT(uc."id") FILTER (WHERE uc."completed" = true)                  AS total_completions,
        COALESCE(SUM(uc."quantity") FILTER (WHERE uc."completed" = true), 0) AS total_impact
    FROM "ChallengeSdgMapping" m
    LEFT JOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId"
    WHERE m."isPrimary" = true
    GROUP BY m."sdgId"
),
post_stats AS (
    SELECT "sdgId", COUNT(*) AS total_posts
    FROM "Post"
    WHERE "sdgId" IS NOT NULL
      AND "visibility" = 'PUBLIC'::"PostVisibility"
      AND NOT "isFlagged" AND NOT "isHidden"
    GROUP BY "sdgId"
)
SELECT
    s."id", s."sdgNumber", s."name", s."description", s."color",
    COALESCE(cs.total_challenges,  0) AS total_challenges,
    COALESCE(cs.total_completions, 0) AS total_completions,
    COALESCE(cs.total_impact,      0) AS total_impact,
    COALESCE(ps.total_posts,       0) AS total_posts
FROM "SDG" s
LEFT JOIN challenge_stats cs ON cs."sdgId" = s."id"
LEFT JOIN post_stats       ps ON ps."sdgId" = s."id";

CREATE UNIQUE INDEX idx_mv_sdg_summary_id ON vw_sdg_summary("id");


-- ── 8b. vw_user_leaderboard (materialized) ───────────────────────────────────
-- Refresh: REFRESH MATERIALIZED VIEW CONCURRENTLY vw_user_leaderboard;
DROP INDEX IF EXISTS idx_mv_user_leaderboard_id;
DROP INDEX IF EXISTS idx_mv_user_leaderboard_points;
DROP MATERIALIZED VIEW IF EXISTS vw_user_leaderboard;
CREATE MATERIALIZED VIEW vw_user_leaderboard AS
WITH user_challenge_stats AS (
    SELECT
        "userId",
        COUNT(*) FILTER (WHERE "completed" = true)                       AS total_completions,
        COALESCE(SUM("quantity") FILTER (WHERE "completed" = true), 0)  AS total_impact,
        COUNT(DISTINCT "challengeId") FILTER (WHERE "completed" = true) AS unique_challenges_completed,
        MAX("completedAt")                                               AS last_completion_date
    FROM "UserChallenge"
    GROUP BY "userId"
),
user_sdg_stats AS (
    SELECT uc."userId", COUNT(DISTINCT m."sdgId") AS sdgs_contributed_to
    FROM "UserChallenge" uc
    JOIN "ChallengeSdgMapping" m ON m."challengeId" = uc."challengeId"
    WHERE uc."completed" = true
    GROUP BY uc."userId"
),
user_post_stats AS (
    SELECT "userId", COUNT(*) AS total_posts
    FROM "Post"
    WHERE "visibility" = 'PUBLIC'::"PostVisibility"
      AND NOT "isFlagged" AND NOT "isHidden"
    GROUP BY "userId"
),
user_follower_stats AS (
    SELECT f."followingId" AS "userId", COUNT(*) AS follower_count
    FROM "Follow" f
    JOIN "User" u ON u."id" = f."followerId" AND u."deletedAt" IS NULL
    GROUP BY f."followingId"
),
user_following_stats AS (
    SELECT f."followerId" AS "userId", COUNT(*) AS following_count
    FROM "Follow" f
    JOIN "User" u ON u."id" = f."followingId" AND u."deletedAt" IS NULL
    GROUP BY f."followerId"
)
SELECT
    u."id", u."username", u."name", u."avatarUrl",
    u."sdgPoints"                                            AS total_points,
    COALESCE(ucs.total_completions,           0)            AS total_completions,
    COALESCE(ucs.total_impact,                0)            AS total_impact,
    COALESCE(ucs.unique_challenges_completed, 0)            AS unique_challenges_completed,
    COALESCE(uss.sdgs_contributed_to,         0)            AS sdgs_contributed_to,
    COALESCE(ups.total_posts,                 0)            AS total_posts,
    COALESCE(ufs.follower_count,              0)            AS follower_count,
    COALESCE(ufws.following_count,            0)            AS following_count,
    ucs.last_completion_date,
    u."createdAt" AS joined_date
FROM "User" u
LEFT JOIN user_challenge_stats  ucs  ON ucs."userId"  = u."id"
LEFT JOIN user_sdg_stats        uss  ON uss."userId"  = u."id"
LEFT JOIN user_post_stats       ups  ON ups."userId"  = u."id"
LEFT JOIN user_follower_stats   ufs  ON ufs."userId"  = u."id"
LEFT JOIN user_following_stats  ufws ON ufws."userId" = u."id"
WHERE u."deletedAt" IS NULL;

CREATE UNIQUE INDEX idx_mv_user_leaderboard_id     ON vw_user_leaderboard("id");
CREATE INDEX        idx_mv_user_leaderboard_points ON vw_user_leaderboard(total_points DESC);


-- ── 8c. vw_challenge_performance ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_challenge_performance AS
WITH ccs AS (
    SELECT
        "challengeId",
        COUNT(*) FILTER (WHERE "completed" = true)                                               AS completion_count,
        COALESCE(SUM("quantity") FILTER (WHERE "completed" = true), 0)                          AS total_impact,
        MAX("completedAt")                                                                        AS last_completed,
        COUNT(*) FILTER (WHERE "verificationStatus" = 'VERIFIED'::"VerificationStatus")         AS verified_count,
        COUNT(*) FILTER (WHERE "verificationStatus" = 'BLOCKCHAIN_CONFIRMED'::"VerificationStatus") AS blockchain_confirmed_count
    FROM "UserChallenge"
    GROUP BY "challengeId"
)
SELECT
    c."id", c."challengeNumber", m."challengeCode", c."title", c."difficulty", c."points",
    s."name" AS sdg_name,
    (SELECT COUNT(*) > 0 FROM "ChallengeSdgMapping" WHERE "challengeId" = c."id") AS has_sdg_mapping,
    COALESCE(ccs.completion_count,           0) AS completion_count,
    COALESCE(ccs.total_impact,               0) AS total_impact,
    c."impactUnit",
    ccs.last_completed,
    COALESCE(ccs.verified_count,             0) AS verified_count,
    COALESCE(ccs.blockchain_confirmed_count, 0) AS blockchain_confirmed_count,
    c."isActive"
FROM "Challenge" c
LEFT JOIN "ChallengeSdgMapping" m ON m."challengeId" = c."id" AND m."isPrimary" = true
LEFT JOIN "SDG" s                  ON s."id" = m."sdgId"
LEFT JOIN ccs                      ON ccs."challengeId" = c."id";


-- ── 8d. vw_challenge_multi_sdg ───────────────────────────────────────────────
-- sdg_numbers[i] and sdg_names[i] are index-aligned (both ordered by sdgNumber).
-- challenge_codes is sorted independently and is NOT positionally aligned.
CREATE OR REPLACE VIEW vw_challenge_multi_sdg AS
WITH sdg_info_agg AS (
    SELECT "challengeId",
           ARRAY_AGG(sdg_num  ORDER BY sdg_num) AS sdg_numbers,
           ARRAY_AGG(sdg_name ORDER BY sdg_num) AS sdg_names
    FROM (
        SELECT DISTINCT m."challengeId", s."sdgNumber" AS sdg_num, s."name" AS sdg_name
        FROM "ChallengeSdgMapping" m
        JOIN "SDG" s ON s."id" = m."sdgId"
    ) sq
    GROUP BY "challengeId"
),
codes_agg AS (
    SELECT "challengeId",
           ARRAY_AGG(code ORDER BY code) AS challenge_codes
    FROM (
        SELECT DISTINCT "challengeId", "challengeCode" AS code
        FROM "ChallengeSdgMapping"
    ) sq
    GROUP BY "challengeId"
)
SELECT
    c."id" AS challenge_id,
    c."challengeNumber",
    c."title",
    c."description",
    c."difficulty",
    c."points",
    c."impactUnit",
    c."isRepeatable",
    c."repetitionPeriod",
    c."isActive",
    c."startDate",
    c."deadline",
    c."imageUrl",
    c."verificationType",
    c."challengeType",
    c."steps",
    c."lessonId",
    c."researchPaperId",
    c."impactEstimateMin",
    c."impactEstimateMax",
    c."estimatedTime",
    c."estimatedCost",
    c."ageGroup",
    c."maxCompletionsPerUser",
    c."minParticipants",
    c."maxParticipants",
    c."featuredUntil",
    c."createdById",
    COALESCE(sia.sdg_numbers,    ARRAY[]::INTEGER[]) AS sdg_numbers,
    COALESCE(sia.sdg_names,      ARRAY[]::TEXT[])    AS sdg_names,
    COALESCE(ca.challenge_codes, ARRAY[]::TEXT[])    AS challenge_codes,
    COALESCE(array_length(sia.sdg_numbers, 1), 0)   AS sdg_count,
    c."createdAt",
    c."updatedAt"
FROM "Challenge" c
LEFT JOIN sdg_info_agg sia ON sia."challengeId" = c."id"
LEFT JOIN codes_agg    ca  ON ca."challengeId"  = c."id";


-- ── 8e. vw_user_feed_base ────────────────────────────────────────────────────
-- Excludes flagged/hidden/deleted-user posts.
CREATE OR REPLACE VIEW vw_user_feed_base AS
WITH post_likes AS (
    SELECT "postId", COUNT(*) AS like_count FROM "Like" GROUP BY "postId"
),
post_comments AS (
    SELECT "postId", COUNT(*) AS comment_count
    FROM "Comment" WHERE "deletedAt" IS NULL GROUP BY "postId"
),
post_images_agg AS (
    SELECT "postId", ARRAY_AGG("url" ORDER BY "displayOrder" ASC) AS image_urls
    FROM "PostImage" WHERE "url" IS NOT NULL GROUP BY "postId"
)
SELECT
    p."id", p."userId",
    u."username", u."name", u."avatarUrl",
    p."caption", p."sdgId",
    s."name"  AS sdg_name,
    s."color" AS sdg_color,
    p."isChallengePost", p."challengeId", p."visibility", p."createdAt",
    COALESCE(pl.like_count,    0) AS like_count,
    COALESCE(pc.comment_count, 0) AS comment_count,
    pia.image_urls
FROM "Post" p
JOIN "User" u            ON u."id"    = p."userId" AND u."deletedAt" IS NULL
LEFT JOIN "SDG" s        ON s."id"    = p."sdgId"
LEFT JOIN post_likes      pl  ON pl."postId"  = p."id"
LEFT JOIN post_comments   pc  ON pc."postId"  = p."id"
LEFT JOIN post_images_agg pia ON pia."postId" = p."id"
WHERE NOT p."isFlagged" AND NOT p."isHidden";


-- ── 8f. vw_user_feed — public feed ───────────────────────────────────────────
CREATE OR REPLACE VIEW vw_user_feed AS
  SELECT * FROM vw_user_feed_base
  WHERE "visibility" = 'PUBLIC'::"PostVisibility";


-- ── 8g. vw_user_feed_own — owner feed including PRIVATE posts ────────────────
-- ⚠ SECURITY: use fn_user_feed_own(userId) to enforce single-user access.
CREATE OR REPLACE VIEW vw_user_feed_own AS
  SELECT * FROM vw_user_feed_base;


-- ── 8h. fn_user_feed_own — SECURITY DEFINER; enforces userId filter ──────────
CREATE OR REPLACE FUNCTION fn_user_feed_own(p_user_id TEXT)
RETURNS SETOF public.vw_user_feed_base
LANGUAGE sql SECURITY DEFINER
SET search_path = ''
STABLE AS $$
    SELECT * FROM public.vw_user_feed_base WHERE "userId" = p_user_id;
$$;


-- ── vw_post_engagement ────────────────────────────────────────────────────────
-- Per-post like and comment counts for all public, non-flagged, non-hidden posts.
-- Used by: GET /api/analytics/content-engagement
CREATE OR REPLACE VIEW vw_post_engagement AS
SELECT
  p."id",
  p."userId",
  p."sdgId",
  p."isChallengePost",
  p."visibility",
  p."createdAt",
  COUNT(DISTINCT l."id")                                                AS like_count,
  COUNT(DISTINCT c."id") FILTER (WHERE NOT c."isHidden"
                                    AND c."deletedAt" IS NULL)          AS comment_count
FROM "Post" p
LEFT JOIN "Like"    l ON l."postId" = p."id"
LEFT JOIN "Comment" c ON c."postId" = p."id"
WHERE p."visibility" = 'PUBLIC'::"PostVisibility"
  AND NOT p."isFlagged"
  AND NOT p."isHidden"
GROUP BY p."id", p."userId", p."sdgId", p."isChallengePost", p."visibility", p."createdAt";


-- ── vw_challenge_sdg_targets ─────────────────────────────────────────────────
-- Per-UN-target: mapped challenges, completions, unique completers, total impact.
-- Only targets with at least one mapped challenge are included.
-- Used by: GET /api/analytics/sdg-targets
CREATE OR REPLACE VIEW vw_challenge_sdg_targets AS
SELECT
  s."sdgNumber"      AS sdg_number,
  s."name"           AS sdg_name,
  s."color"          AS sdg_color,
  t."id"             AS target_id,
  t."targetNumber"   AS target_number,
  t."description"    AS target_description,
  COUNT(DISTINCT m."challengeId")                                       AS mapped_challenges,
  COUNT(uc."id")  FILTER (WHERE uc."completed" = true)                  AS total_completions,
  COUNT(DISTINCT uc."userId") FILTER (WHERE uc."completed" = true)      AS unique_completers,
  COALESCE(SUM(uc."quantity") FILTER (WHERE uc."completed" = true), 0)  AS total_impact
FROM "SDG" s
JOIN "Target" t              ON t."sdgId"       = s."id"
JOIN "ChallengeSdgMapping" m ON m."targetId"    = t."id"
LEFT JOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId"
GROUP BY s."sdgNumber", s."name", s."color",
         t."id", t."targetNumber", t."description"
ORDER BY s."sdgNumber", t."targetNumber";


-- ── vw_user_activity_heatmap ──────────────────────────────────────────────────
-- Weekly activity counts per user — powers the GitHub-style contribution graph.
-- Requires UserActivity table (populated by activityService.ts).
CREATE OR REPLACE VIEW vw_user_activity_heatmap AS
SELECT
  "userId",
  DATE_TRUNC('week', "createdAt")  AS week,
  COUNT(*)                          AS activity_count,
  COUNT(DISTINCT verb::text)        AS unique_verbs
FROM "UserActivity"
GROUP BY "userId", DATE_TRUNC('week', "createdAt")
ORDER BY "userId", week DESC;
