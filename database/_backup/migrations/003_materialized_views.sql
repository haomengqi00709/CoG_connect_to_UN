-- Migration 003: convert vw_sdg_summary and vw_user_leaderboard from
-- regular views to materialized views, and add supporting indexes.
--
-- Why: both views run expensive multi-CTE aggregations on every query.
-- As materialized views they are pre-computed; the backend refreshes
-- them on startup and every 5 minutes via Analytics.refreshMaterializedViews().
--
-- The UNIQUE indexes are required for REFRESH MATERIALIZED VIEW CONCURRENTLY
-- (allows reads to proceed without locking during refresh).

-- ── Track this migration ─────────────────────────────────────────────────────
INSERT INTO schema_migrations (version) VALUES ('003_materialized_views')
ON CONFLICT DO NOTHING;

-- ── Drop old regular views ───────────────────────────────────────────────────
DROP VIEW IF EXISTS vw_sdg_summary CASCADE;
DROP VIEW IF EXISTS vw_user_leaderboard CASCADE;

-- ── vw_sdg_summary (materialized) ───────────────────────────────────────────
CREATE MATERIALIZED VIEW vw_sdg_summary AS
WITH challenge_stats AS (
    SELECT
        m.sdg_id,
        COUNT(DISTINCT m.challenge_id)                                    AS total_challenges,
        COUNT(uc.id)        FILTER (WHERE uc.completed = true)            AS total_completions,
        COALESCE(SUM(uc.quantity) FILTER (WHERE uc.completed = true), 0)  AS total_impact
    FROM challenge_sdg_mappings m
    LEFT JOIN user_challenges uc ON uc.challenge_id = m.challenge_id
    WHERE m.is_primary = true
    GROUP BY m.sdg_id
),
post_stats AS (
    SELECT sdg_id, COUNT(*) AS total_posts
    FROM posts
    WHERE sdg_id IS NOT NULL
    GROUP BY sdg_id
)
SELECT
    s.id,
    s.sdg_number,
    s.name,
    s.description,
    s.color,
    COALESCE(cs.total_challenges,  0) AS total_challenges,
    COALESCE(cs.total_completions, 0) AS total_completions,
    COALESCE(cs.total_impact,      0) AS total_impact,
    COALESCE(ps.total_posts,       0) AS total_posts
FROM sdgs s
LEFT JOIN challenge_stats cs ON cs.sdg_id = s.id
LEFT JOIN post_stats       ps ON ps.sdg_id = s.id;

-- Required for REFRESH MATERIALIZED VIEW CONCURRENTLY
CREATE UNIQUE INDEX idx_mv_sdg_summary_id ON vw_sdg_summary(id);

-- ── vw_user_leaderboard (materialized) ──────────────────────────────────────
CREATE MATERIALIZED VIEW vw_user_leaderboard AS
WITH user_challenge_stats AS (
    SELECT
        user_id,
        COUNT(*)            FILTER (WHERE completed = true)               AS total_completions,
        COALESCE(SUM(quantity) FILTER (WHERE completed = true), 0)        AS total_impact,
        COUNT(DISTINCT challenge_id) FILTER (WHERE completed = true)      AS unique_challenges_completed,
        MAX(completed_at)                                                  AS last_completion_date
    FROM user_challenges
    GROUP BY user_id
),
user_sdg_stats AS (
    SELECT uc.user_id, COUNT(DISTINCT m.sdg_id) AS sdgs_contributed_to
    FROM user_challenges uc
    JOIN challenge_sdg_mappings m ON m.challenge_id = uc.challenge_id
    WHERE uc.completed = true
    GROUP BY uc.user_id
),
user_post_stats AS (
    SELECT user_id, COUNT(*) AS total_posts
    FROM posts
    GROUP BY user_id
),
user_follower_stats AS (
    SELECT following_id AS user_id, COUNT(*) AS follower_count
    FROM follows
    GROUP BY following_id
),
user_following_stats AS (
    SELECT follower_id AS user_id, COUNT(*) AS following_count
    FROM follows
    GROUP BY follower_id
)
SELECT
    u.id,
    u.username,
    u.name,
    u.avatar_url,
    u.sdg_points                                        AS total_points,
    COALESCE(ucs.total_completions,            0)       AS total_completions,
    COALESCE(ucs.total_impact,                 0)       AS total_impact,
    COALESCE(ucs.unique_challenges_completed,  0)       AS unique_challenges_completed,
    COALESCE(uss.sdgs_contributed_to,          0)       AS sdgs_contributed_to,
    COALESCE(ups.total_posts,                  0)       AS total_posts,
    COALESCE(ufs.follower_count,               0)       AS follower_count,
    COALESCE(ufws.following_count,             0)       AS following_count,
    ucs.last_completion_date,
    u.created_at                                        AS joined_date
FROM users u
LEFT JOIN user_challenge_stats ucs  ON ucs.user_id  = u.id
LEFT JOIN user_sdg_stats       uss  ON uss.user_id  = u.id
LEFT JOIN user_post_stats      ups  ON ups.user_id  = u.id
LEFT JOIN user_follower_stats  ufs  ON ufs.user_id  = u.id
LEFT JOIN user_following_stats ufws ON ufws.user_id = u.id
WHERE u.deleted_at IS NULL;

-- Required for REFRESH MATERIALIZED VIEW CONCURRENTLY
CREATE UNIQUE INDEX idx_mv_user_leaderboard_id ON vw_user_leaderboard(id);

-- ── Missing index on likes(created_at) ──────────────────────────────────────
-- Used by the active-users window in getDashboardSummary.
CREATE INDEX IF NOT EXISTS idx_likes_created_at ON likes(created_at);
