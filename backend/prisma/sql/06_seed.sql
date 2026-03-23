-- 06_seed.sql — CacheMetadata initial rows
-- Applied by: prisma/sql/apply.sql

INSERT INTO "CacheMetadata" ("key", "ttlSeconds", "lastRefreshedAt", "updatedAt") VALUES
    ('leaderboard',           300, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('sdg_summary',           600, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('challenge_performance', 600, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('challenge_multi_sdg',   600, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('user_feed',              60, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('user_feed_own',          30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cohort_retention',    21600, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('rfm_segments',        21600, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('sdg_impact',           3600, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
