-- ============================================
-- SDG Dashboard Database Schema
-- PostgreSQL 14+
-- Author: Nishitha Thatha Anil
--
-- Primary key convention:
--   All PKs use prefixed UUIDs (e.g. 'user_<uuid>', 'post_<uuid>') for:
--     • Debuggability  — ID prefix identifies the owning table at a glance
--     • Client safety  — avoids cross-table ID collisions in URLs/logs
--     • Readability    — easier to trace foreign keys in application logs
--
-- FK delete-policy strategy:
--   CASCADE  — child data is owned by the user (posts, comments, likes, post_images)
--   RESTRICT — referential integrity required; prefer soft-deleting users (deleted_at)
--              over hard delete when dependent records exist (GDPR: anonymise, not delete)
--   SET NULL — attribution data may outlive the referenced row (verified_by, sdg_id, etc.)
-- ============================================

-- Drop existing materialized views
DROP MATERIALIZED VIEW IF EXISTS vw_user_leaderboard CASCADE;
DROP MATERIALIZED VIEW IF EXISTS vw_sdg_summary CASCADE;

-- Drop existing views
DROP VIEW IF EXISTS vw_challenge_performance CASCADE;
DROP VIEW IF EXISTS vw_challenge_multi_sdg CASCADE;
DROP VIEW IF EXISTS vw_user_feed CASCADE;
DROP VIEW IF EXISTS vw_user_feed_own CASCADE;
DROP VIEW IF EXISTS vw_audit_log_public CASCADE;

-- Drop existing tables
DROP TABLE IF EXISTS schema_migrations CASCADE;
DROP TABLE IF EXISTS cache_metadata CASCADE;
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS page_layout_overrides CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS likes CASCADE;
DROP TABLE IF EXISTS post_images CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS follows CASCADE;
DROP TABLE IF EXISTS user_challenges CASCADE;
DROP TABLE IF EXISTS challenge_sdg_mappings CASCADE;
DROP TABLE IF EXISTS challenges CASCADE;
DROP TABLE IF EXISTS indicators CASCADE;
DROP TABLE IF EXISTS targets CASCADE;
DROP TABLE IF EXISTS sdgs CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS page_layouts CASCADE;
DROP TABLE IF EXISTS app_configs CASCADE;

-- Drop existing functions
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS check_max_completions_per_user() CASCADE;
DROP FUNCTION IF EXISTS check_challenge_deadline() CASCADE;
DROP FUNCTION IF EXISTS array_is_distinct_integers(INTEGER[]) CASCADE;

-- Drop existing enums
DROP TYPE IF EXISTS user_type CASCADE;
DROP TYPE IF EXISTS post_visibility CASCADE;
DROP TYPE IF EXISTS difficulty CASCADE;
DROP TYPE IF EXISTS age_group CASCADE;
DROP TYPE IF EXISTS repetition_period CASCADE;
DROP TYPE IF EXISTS verification_status CASCADE;

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_type AS ENUM (
  'USER',           -- Regular platform member
  'EXPERT',         -- Verified domain expert, can review submissions and create challenges
  'MODERATOR',      -- Content moderation, can flag/remove posts and manage community
  'ANALYST',        -- Read-only access to analytics, DB explorer and platform data
  'ORGANIZATION',   -- NGO/company account, can post challenges on behalf of an org
  'RESEARCHER',     -- Academic/researcher, access to raw data exports and advanced analytics
  'PARTNER',        -- External partner with limited scoped API access
  'ADMIN'           -- Full platform access including dev tools and user management
);
CREATE TYPE post_visibility AS ENUM ('PUBLIC', 'PRIVATE');
CREATE TYPE difficulty AS ENUM ('VERY_EASY', 'EASY', 'MEDIUM', 'HARD', 'VERY_HARD');
CREATE TYPE age_group AS ENUM ('ALL', 'YOUTH', 'ADULT', 'SENIOR', 'FAMILY');
CREATE TYPE repetition_period AS ENUM ('NONE', 'DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY');
CREATE TYPE verification_status AS ENUM (
    'PENDING',
    'VERIFIED',
    'REJECTED',
    'BLOCKCHAIN_PENDING',
    'BLOCKCHAIN_CONFIRMED'
);

-- ============================================
-- HELPER FUNCTIONS (used in table constraints)
-- ============================================

-- Returns TRUE when an INTEGER array contains no duplicate elements.
-- Used by chk_assigned_sdg_no_duplicates on the users table.
CREATE OR REPLACE FUNCTION array_is_distinct_integers(arr INTEGER[])
RETURNS BOOLEAN LANGUAGE sql IMMUTABLE AS $$
    SELECT COUNT(*) = COUNT(DISTINCT e) FROM unnest(arr) AS e
$$;

-- ============================================
-- TABLES
-- ============================================

CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('user_' || replace(gen_random_uuid()::text, '-', '')),
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255),
    name VARCHAR(200),
    avatar_url TEXT,
    bio TEXT,
    sdg_points INTEGER NOT NULL DEFAULT 0 CHECK (sdg_points >= 0),
    assigned_sdg INTEGER[] NOT NULL DEFAULT '{}'
        CHECK (assigned_sdg <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]),  -- must be valid SDG numbers
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verification_code_hash VARCHAR(255),
    verification_code_expires_at TIMESTAMP,
    password_reset_token TEXT,              -- app layer hashes before storing (SHA-256); send raw token to user
    password_reset_expires_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    refresh_token TEXT,
    user_type user_type NOT NULL DEFAULT 'USER',
    password_setup_required BOOLEAN NOT NULL DEFAULT false,
    google_id VARCHAR(255) UNIQUE,
    deleted_at TIMESTAMP,
    -- Login lockout: incremented on each failed attempt; cleared on successful login
    failed_login_attempts INTEGER NOT NULL DEFAULT 0 CHECK (failed_login_attempts >= 0),
    locked_until          TIMESTAMP,  -- NULL = not locked; set to a future timestamp on lockout
    CONSTRAINT chk_assigned_sdg_no_duplicates CHECK (array_is_distinct_integers(assigned_sdg))
);

CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_username ON users(username) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_users_sdg_points ON users(sdg_points);

-- Security: both token columns store SHA-256 hashes, never the raw token value.
COMMENT ON COLUMN users.password_reset_token IS 'SHA-256 hash of the reset token; the raw token is emailed to the user. Never store the raw value here.';
COMMENT ON COLUMN users.refresh_token IS 'SHA-256 hash of the refresh token; the raw token is sent to the client. Never store the raw value here.';

CREATE TABLE follows (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('follow_' || replace(gen_random_uuid()::text, '-', '')),
    follower_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    following_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_follow UNIQUE(follower_id, following_id),
    CONSTRAINT chk_no_self_follow CHECK (follower_id != following_id)
);

CREATE INDEX idx_follows_follower_id ON follows(follower_id);
CREATE INDEX idx_follows_following_id ON follows(following_id);

CREATE TABLE sdgs (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('sdg_' || replace(gen_random_uuid()::text, '-', '')),
    sdg_number INTEGER NOT NULL UNIQUE CHECK (sdg_number >= 1 AND sdg_number <= 17),
    name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    color VARCHAR(7) NOT NULL,
    icon VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Note: sdg_number UNIQUE constraint already creates an index; no explicit index needed.

CREATE TABLE targets (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('target_' || replace(gen_random_uuid()::text, '-', '')),
    sdg_id VARCHAR(50) NOT NULL REFERENCES sdgs(id) ON DELETE RESTRICT,
    target_number VARCHAR(10) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_target_per_sdg UNIQUE(sdg_id, target_number)
);

CREATE INDEX idx_targets_sdg_id ON targets(sdg_id);
-- Note: unique_target_per_sdg UNIQUE(sdg_id, target_number) already creates a usable index.

CREATE TABLE indicators (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('indicator_' || replace(gen_random_uuid()::text, '-', '')),
    target_id VARCHAR(50) NOT NULL REFERENCES targets(id) ON DELETE RESTRICT,
    sdg_id VARCHAR(50) NOT NULL REFERENCES sdgs(id) ON DELETE RESTRICT,
    indicator_number VARCHAR(20) NOT NULL,
    description TEXT NOT NULL,
    measurement_unit VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_indicator_per_sdg UNIQUE(sdg_id, indicator_number)
);

CREATE INDEX idx_indicators_target_id ON indicators(target_id);
CREATE INDEX idx_indicators_sdg_id ON indicators(sdg_id);
-- Note: unique_indicator_per_sdg UNIQUE(sdg_id, indicator_number) already creates a usable index.

CREATE TABLE challenges (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('challenge_' || replace(gen_random_uuid()::text, '-', '')),
    challenge_number INTEGER NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
    deadline TIMESTAMP NOT NULL,
    created_by_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,  -- RESTRICT: reassign or remove challenges before hard-deleting creator; prefer soft-delete (deleted_at) for GDPR compliance
    difficulty difficulty,
    estimated_time INTEGER,
    estimated_cost DECIMAL(10,2) CHECK (estimated_cost >= 0),
    is_repeatable BOOLEAN NOT NULL DEFAULT false,
    repetition_period repetition_period DEFAULT 'NONE',
    CONSTRAINT chk_repetition_consistency CHECK (
        is_repeatable = true OR repetition_period = 'NONE'
    ),
    -- NOTE: max_completions_per_user > 1 is currently not enforceable at the DB level
    -- because UNIQUE(user_id, challenge_id) allows only one row per user per challenge.
    -- Values > 1 are stored and exposed to the API but the DB trigger can only enforce
    -- a cap of 1. If repeatable challenges with higher limits are needed, the UNIQUE
    -- constraint must be relaxed (e.g. allow multiple rows for is_repeatable challenges)
    -- and the trigger updated accordingly. For now, treat this as an app-layer config field.
    max_completions_per_user INTEGER CHECK (max_completions_per_user > 0),
    min_participants INTEGER CHECK (min_participants > 0),
    max_participants INTEGER CHECK (max_participants > 0),
    CONSTRAINT chk_participants_range CHECK (
        min_participants IS NULL OR max_participants IS NULL OR min_participants <= max_participants
    ),
    age_group age_group DEFAULT 'ALL',
    impact_unit VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT true,
    featured_until TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Note: challenge_number UNIQUE constraint already creates an index; no explicit index needed.
CREATE INDEX idx_challenges_created_by_id ON challenges(created_by_id);
CREATE INDEX idx_challenges_difficulty ON challenges(difficulty);
CREATE INDEX idx_challenges_is_active ON challenges(is_active);
CREATE INDEX idx_challenges_deadline ON challenges(deadline);
CREATE INDEX idx_challenges_active_deadline ON challenges(is_active, deadline); -- composite: active challenge filtering
CREATE INDEX idx_challenges_age_group ON challenges(age_group);
CREATE INDEX idx_challenges_featured_until ON challenges(featured_until);

CREATE TABLE challenge_sdg_mappings (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('mapping_' || replace(gen_random_uuid()::text, '-', '')),
    challenge_id VARCHAR(50) NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    sdg_id VARCHAR(50) NOT NULL REFERENCES sdgs(id) ON DELETE RESTRICT,
    target_id VARCHAR(50) REFERENCES targets(id) ON DELETE SET NULL,
    indicator_id VARCHAR(50) REFERENCES indicators(id) ON DELETE SET NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    challenge_code VARCHAR(30) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_challenge_sdg UNIQUE(challenge_id, sdg_id)
);

CREATE INDEX idx_mappings_challenge_id ON challenge_sdg_mappings(challenge_id);
CREATE INDEX idx_mappings_sdg_id ON challenge_sdg_mappings(sdg_id);
CREATE INDEX idx_mappings_target_id ON challenge_sdg_mappings(target_id);
CREATE INDEX idx_mappings_indicator_id ON challenge_sdg_mappings(indicator_id);
CREATE INDEX idx_mappings_challenge_code ON challenge_sdg_mappings(challenge_code);
-- idx_mappings_is_primary intentionally omitted: the plain boolean index has near-zero selectivity
-- and is fully superseded by the partial unique index below.
-- Enforce at most one primary SDG mapping per challenge; prevents double-counting in
-- vw_challenge_performance, vw_sdg_summary, and any aggregation over is_primary = true.
CREATE UNIQUE INDEX idx_one_primary_per_challenge ON challenge_sdg_mappings(challenge_id) WHERE is_primary = true;
-- Note: unique_challenge_sdg UNIQUE(challenge_id, sdg_id) already creates a b-tree index on
-- (challenge_id, sdg_id) — this satisfies migration 002's idx_csm_challenge_sdg requirement.
-- No separate index needed.

CREATE TABLE user_challenges (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('uc_' || replace(gen_random_uuid()::text, '-', '')),
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    challenge_id VARCHAR(50) NOT NULL REFERENCES challenges(id) ON DELETE RESTRICT,
    completed BOOLEAN NOT NULL DEFAULT false,
    completed_at TIMESTAMP,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    quantity DECIMAL(10,2) CHECK (quantity >= 0),
    unit VARCHAR(50),
    location VARCHAR(200),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    impact_description TEXT,
    notes TEXT,

    -- ── Proof file metadata ────────────────────────────────────────────
    proof_url TEXT,                                  -- S3/IPFS URL of the proof file
    proof_file_hash VARCHAR(64),                     -- SHA-256 of raw file bytes
    proof_hash VARCHAR(64),                          -- SHA-256 of full completion bundle
    proof_ipfs_cid VARCHAR(255),                     -- IPFS content ID (optional)
    proof_file_size INTEGER CHECK (proof_file_size >= 0), -- file size in bytes
    proof_mime_type VARCHAR(100),                    -- e.g. image/jpeg, application/pdf

    -- ── Verification ───────────────────────────────────────────────────
    verification_status verification_status NOT NULL DEFAULT 'PENDING',
    verified_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP,
    verification_notes TEXT,

    -- ── Rejection ──────────────────────────────────────────────────────
    rejection_reason TEXT,
    rejected_at TIMESTAMP,
    rejected_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,

    -- ── Blockchain ─────────────────────────────────────────────────────
    blockchain_tx_id VARCHAR(255),                   -- Polygon transaction hash
    blockchain_block BIGINT,                         -- block number of confirmation
    blockchain_chain_id INTEGER DEFAULT 137,         -- 137 = Polygon mainnet, 80002 = Amoy testnet
    blockchain_confirmed_at TIMESTAMP,              -- when tx was confirmed on-chain
    blockchain_token_id VARCHAR(255),               -- ERC-721 NFT token ID (optional)

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- ── Data integrity constraints ──────────────────────────────────────
    -- completed_at must be set when completed
    CONSTRAINT chk_completed_at CHECK (
        NOT completed OR completed_at IS NOT NULL
    ),
    -- lat/lon range validation
    CONSTRAINT chk_latitude  CHECK (latitude  IS NULL OR (latitude  BETWEEN -90  AND 90)),
    CONSTRAINT chk_longitude CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),
    -- verified_by + verified_at required when status is VERIFIED
    CONSTRAINT chk_verified_consistency CHECK (
        verification_status != 'VERIFIED' OR (verified_by IS NOT NULL AND verified_at IS NOT NULL)
    ),
    -- rejected_by + rejected_at + rejection_reason required when status is REJECTED
    CONSTRAINT chk_rejected_consistency CHECK (
        verification_status != 'REJECTED' OR (rejected_by IS NOT NULL AND rejected_at IS NOT NULL AND rejection_reason IS NOT NULL)
    ),

    CONSTRAINT unique_user_challenge UNIQUE(user_id, challenge_id)
);

CREATE INDEX idx_user_challenges_user_id ON user_challenges(user_id);
CREATE INDEX idx_user_challenges_challenge_id ON user_challenges(challenge_id);
CREATE INDEX idx_user_challenges_completed ON user_challenges(completed);
CREATE INDEX idx_user_challenges_completed_at ON user_challenges(completed_at);
CREATE INDEX idx_user_challenges_location ON user_challenges(location);
CREATE INDEX idx_user_challenges_verified_by ON user_challenges(verified_by);
CREATE INDEX idx_user_challenges_verification_status ON user_challenges(verification_status);
CREATE INDEX idx_user_challenges_proof_hash ON user_challenges(proof_hash) WHERE proof_hash IS NOT NULL;
CREATE INDEX idx_user_challenges_blockchain_tx ON user_challenges(blockchain_tx_id) WHERE blockchain_tx_id IS NOT NULL;
CREATE INDEX idx_user_challenges_rejected_by ON user_challenges(rejected_by) WHERE rejected_by IS NOT NULL;
-- Composite partial index: speeds up COUNT(*) FILTER (WHERE completed) per user
-- (used by getUserPercentileRankings and similar analytics queries)
CREATE INDEX idx_uc_user_id_completed ON user_challenges(user_id) WHERE completed = true;
-- Partial index: speeds up per-challenge completion counts and leaderboard aggregations
CREATE INDEX idx_uc_challenge_id_completed ON user_challenges(challenge_id) WHERE completed = true;

CREATE TABLE posts (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('post_' || replace(gen_random_uuid()::text, '-', '')),
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sdg_id VARCHAR(50) REFERENCES sdgs(id) ON DELETE SET NULL,
    caption TEXT NOT NULL,
    visibility post_visibility NOT NULL DEFAULT 'PUBLIC',
    is_challenge_post BOOLEAN NOT NULL DEFAULT false,
    challenge_id VARCHAR(50) REFERENCES challenges(id) ON DELETE SET NULL,
    is_flagged BOOLEAN NOT NULL DEFAULT false,
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    is_edited BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    caption_tsv TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', coalesce(caption, ''))) STORED
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_sdg_id ON posts(sdg_id);
CREATE INDEX idx_posts_visibility ON posts(visibility);
CREATE INDEX idx_posts_is_challenge_post ON posts(is_challenge_post);
CREATE INDEX idx_posts_challenge_id ON posts(challenge_id);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_posts_is_flagged ON posts(is_flagged) WHERE is_flagged = true;
CREATE INDEX idx_posts_is_hidden ON posts(is_hidden) WHERE is_hidden = true;
-- Both indexes above are used by the WHERE NOT is_flagged AND NOT is_hidden filters
-- in vw_user_feed, vw_user_feed_own, and idx_posts_user_id_created_at below.
CREATE INDEX idx_posts_caption_fts ON posts USING GIN (caption_tsv);
-- Composite partial index: speeds up per-user feed queries sorted by recency; excludes flagged/hidden posts
CREATE INDEX idx_posts_user_id_created_at ON posts(user_id, created_at DESC) WHERE NOT is_flagged AND NOT is_hidden;

CREATE TABLE post_images (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('image_' || replace(gen_random_uuid()::text, '-', '')),
    post_id VARCHAR(50) NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    key VARCHAR(255) NOT NULL,
    url TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_post_images_post_id ON post_images(post_id);
-- Prevents duplicate image keys per post (e.g. duplicate S3 key uploads)
CREATE UNIQUE INDEX idx_post_images_post_key ON post_images(post_id, key);

CREATE TABLE likes (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('like_' || replace(gen_random_uuid()::text, '-', '')),
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id VARCHAR(50) NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_post_like UNIQUE(user_id, post_id)
);

CREATE INDEX idx_likes_post_id ON likes(post_id);
CREATE INDEX idx_likes_user_id ON likes(user_id);
CREATE INDEX idx_likes_created_at ON likes(created_at);

CREATE TABLE comments (
    id VARCHAR(50) PRIMARY KEY DEFAULT ('comment_' || replace(gen_random_uuid()::text, '-', '')),
    post_id VARCHAR(50) NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id VARCHAR(50) REFERENCES comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_edited BOOLEAN NOT NULL DEFAULT false,
    is_flagged BOOLEAN NOT NULL DEFAULT false,
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    content_tsv TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', coalesce(content, ''))) STORED
);

CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_created_at ON comments(created_at);
CREATE INDEX idx_comments_is_flagged ON comments(is_flagged) WHERE is_flagged = true;
CREATE INDEX idx_comments_is_hidden ON comments(is_hidden) WHERE is_hidden = true;
CREATE INDEX idx_comments_content_fts ON comments USING GIN (content_tsv);

-- ============================================
-- SERVER-DRIVEN UI (Dynamic Component Engine)
-- ============================================

-- Stores page layout configurations served to the frontend dynamically.
-- The 'structure' JSON field defines which UI modules appear and their props.
CREATE TABLE page_layouts (
    id         VARCHAR(50)  PRIMARY KEY DEFAULT ('layout_' || replace(gen_random_uuid()::text, '-', '')),
    slug       VARCHAR(100) NOT NULL UNIQUE,  -- e.g. 'home', 'daily-quests'
    name       VARCHAR(200) NOT NULL,         -- human-readable label
    structure  JSONB        NOT NULL,         -- JSON config (modules, props)
    is_active  BOOLEAN      NOT NULL DEFAULT true,
    version    INTEGER      NOT NULL DEFAULT 1,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Note: slug UNIQUE constraint already creates an index; no explicit index needed.
CREATE INDEX idx_page_layouts_is_active ON page_layouts(is_active);

-- Stores dynamic application configuration key/value pairs.
-- Used for feature flags, navigation config, and runtime settings.
CREATE TABLE app_configs (
    id          VARCHAR(50)  PRIMARY KEY DEFAULT ('config_' || replace(gen_random_uuid()::text, '-', '')),
    key         VARCHAR(100) NOT NULL UNIQUE,  -- e.g. 'main_navigation', 'feature_flags'
    value       JSONB        NOT NULL,         -- dynamic config value
    description TEXT,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Note: key UNIQUE constraint already creates an index; no explicit index needed.

-- ============================================
-- PAGE LAYOUT OVERRIDES
-- ============================================

-- Allows per-user or per-group (user_type) customization of page layouts.
-- Resolution priority (highest to lowest):
--   1. User-specific override   (user_id IS NOT NULL)
--   2. Group override            (user_type IS NOT NULL)
--   3. Global default            (page_layouts table — no override)
--
-- If structure is NULL, the override inherits the parent layout's structure
-- unchanged (useful for marking a user/group as "active" on a layout without
-- changing its content).
--
-- Example resolution query:
--   SELECT COALESCE(o.structure, p.structure) AS structure
--   FROM page_layouts p
--   LEFT JOIN page_layout_overrides o
--     ON o.layout_id = p.id
--     AND o.is_active = true    -- kept in ON clause (not WHERE) so that inactive overrides
--                               -- produce NULL-joined rows; COALESCE then falls back to the
--                               -- global layout structure instead of filtering the row out
--     AND (o.user_id = $userId OR o.user_type = $userType::user_type)
--   WHERE p.slug = $slug AND p.is_active = true
--   ORDER BY
--     CASE WHEN o.user_id IS NOT NULL THEN 1
--          WHEN o.user_type IS NOT NULL THEN 2
--          ELSE 3
--     END
--   LIMIT 1;
CREATE TABLE page_layout_overrides (
    id            VARCHAR(50)  PRIMARY KEY DEFAULT ('layout_override_' || replace(gen_random_uuid()::text, '-', '')),
    layout_id     VARCHAR(50)  NOT NULL REFERENCES page_layouts(id) ON DELETE CASCADE,

    -- Scope: exactly one of user_id or user_type must be set
    user_id       VARCHAR(50)  REFERENCES users(id) ON DELETE CASCADE,
    user_type     user_type,

    -- NULL = inherit parent layout structure unchanged; set to override
    structure     JSONB,

    is_active     BOOLEAN      NOT NULL DEFAULT true,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Enforce that exactly one scope is set
    CONSTRAINT chk_override_scope CHECK (
        (user_id IS NOT NULL AND user_type IS NULL) OR
        (user_id IS NULL     AND user_type IS NOT NULL)
    ),
    -- Prevent duplicate overrides for the same layout + user
    CONSTRAINT unique_override_user      UNIQUE (layout_id, user_id),
    -- Prevent duplicate overrides for the same layout + group
    CONSTRAINT unique_override_user_type UNIQUE (layout_id, user_type)
);

CREATE INDEX idx_layout_overrides_layout_id ON page_layout_overrides(layout_id);
CREATE INDEX idx_layout_overrides_user_id   ON page_layout_overrides(user_id);
CREATE INDEX idx_layout_overrides_user_type ON page_layout_overrides(user_type);
CREATE INDEX idx_layout_overrides_is_active ON page_layout_overrides(is_active) WHERE is_active = true;

-- ============================================
-- MIGRATION TRACKING
-- ============================================

-- Placeholder for future migration runner integration.
-- Insert a row here each time a migration is applied against this database.
CREATE TABLE schema_migrations (
    version     VARCHAR(100) PRIMARY KEY,
    description VARCHAR(200) NOT NULL DEFAULT '',
    applied_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- VIEWS
-- ============================================

CREATE MATERIALIZED VIEW vw_sdg_summary AS
WITH challenge_stats AS (
    SELECT
        m.sdg_id,
        COUNT(DISTINCT m.challenge_id) as total_challenges,
        COUNT(uc.id) FILTER (WHERE uc.completed = true) as total_completions,
        COALESCE(SUM(uc.quantity) FILTER (WHERE uc.completed = true), 0) as total_impact
    FROM challenge_sdg_mappings m
    LEFT JOIN user_challenges uc ON uc.challenge_id = m.challenge_id
    WHERE m.is_primary = true
    GROUP BY m.sdg_id
),
post_stats AS (
    SELECT
        sdg_id,
        COUNT(*) as total_posts
    FROM posts
    WHERE sdg_id IS NOT NULL
      AND visibility = 'PUBLIC'
      AND NOT is_flagged
      AND NOT is_hidden
    GROUP BY sdg_id
)
SELECT
    s.id,
    s.sdg_number,
    s.name,
    s.description,
    s.color,
    COALESCE(cs.total_challenges, 0) as total_challenges,
    COALESCE(cs.total_completions, 0) as total_completions,
    COALESCE(cs.total_impact, 0) as total_impact,
    COALESCE(ps.total_posts, 0) as total_posts
FROM sdgs s
LEFT JOIN challenge_stats cs ON cs.sdg_id = s.id
LEFT JOIN post_stats ps ON ps.sdg_id = s.id;

-- Unique index required for REFRESH MATERIALIZED VIEW CONCURRENTLY
CREATE UNIQUE INDEX idx_mv_sdg_summary_id ON vw_sdg_summary(id);

CREATE OR REPLACE VIEW vw_challenge_performance AS
WITH challenge_completion_stats AS (
    SELECT
        challenge_id,
        COUNT(*) FILTER (WHERE completed = true) as completion_count,
        COALESCE(SUM(quantity) FILTER (WHERE completed = true), 0) as total_impact,
        MAX(completed_at) as last_completed,
        COUNT(*) FILTER (WHERE verification_status = 'VERIFIED') as verified_count,
        COUNT(*) FILTER (WHERE verification_status = 'BLOCKCHAIN_CONFIRMED') as blockchain_confirmed_count
    FROM user_challenges
    GROUP BY challenge_id
)
SELECT
    c.id,
    c.challenge_number,
    m.challenge_code,     -- NULL when challenge has no SDG mapping
    c.title,
    c.difficulty,
    c.points,
    s.name as sdg_name,   -- NULL when challenge has no primary SDG mapping
    COALESCE(ccs.completion_count, 0) as completion_count,
    COALESCE(ccs.total_impact, 0) as total_impact,
    c.impact_unit,
    ccs.last_completed,
    COALESCE(ccs.verified_count, 0) as verified_count,
    COALESCE(ccs.blockchain_confirmed_count, 0) as blockchain_confirmed_count,
    c.is_active
FROM challenges c
LEFT JOIN challenge_sdg_mappings m ON m.challenge_id = c.id AND m.is_primary = true
LEFT JOIN sdgs s ON m.sdg_id = s.id
LEFT JOIN challenge_completion_stats ccs ON ccs.challenge_id = c.id;
-- ORDER BY intentionally omitted from view definition — callers apply their own ordering.

CREATE MATERIALIZED VIEW vw_user_leaderboard AS
WITH user_challenge_stats AS (
    SELECT
        user_id,
        COUNT(*) FILTER (WHERE completed = true) as total_completions,
        COALESCE(SUM(quantity) FILTER (WHERE completed = true), 0) as total_impact,
        COUNT(DISTINCT challenge_id) FILTER (WHERE completed = true) as unique_challenges_completed,
        MAX(completed_at) as last_completion_date
    FROM user_challenges
    GROUP BY user_id
),
user_sdg_stats AS (
    SELECT
        uc.user_id,
        COUNT(DISTINCT m.sdg_id) as sdgs_contributed_to
    FROM user_challenges uc
    JOIN challenge_sdg_mappings m ON m.challenge_id = uc.challenge_id
    WHERE uc.completed = true
    GROUP BY uc.user_id
),
user_post_stats AS (
    SELECT
        user_id,
        COUNT(*) as total_posts
    FROM posts
    WHERE visibility = 'PUBLIC'
      AND NOT is_flagged
      AND NOT is_hidden
    GROUP BY user_id
),
user_follower_stats AS (
    SELECT
        following_id as user_id,
        COUNT(*) as follower_count
    FROM follows
    GROUP BY following_id
),
user_following_stats AS (
    SELECT
        follower_id as user_id,
        COUNT(*) as following_count
    FROM follows
    GROUP BY follower_id
)
SELECT
    u.id,
    u.username,
    u.name,
    u.avatar_url,
    u.sdg_points as total_points,
    COALESCE(ucs.total_completions, 0) as total_completions,
    COALESCE(ucs.total_impact, 0) as total_impact,
    COALESCE(ucs.unique_challenges_completed, 0) as unique_challenges_completed,
    COALESCE(uss.sdgs_contributed_to, 0) as sdgs_contributed_to,
    COALESCE(ups.total_posts, 0) as total_posts,
    COALESCE(ufs.follower_count, 0) as follower_count,
    COALESCE(ufws.following_count, 0) as following_count,
    ucs.last_completion_date,
    u.created_at as joined_date
FROM users u
LEFT JOIN user_challenge_stats ucs ON ucs.user_id = u.id
LEFT JOIN user_sdg_stats uss ON uss.user_id = u.id
LEFT JOIN user_post_stats ups ON ups.user_id = u.id
LEFT JOIN user_follower_stats ufs ON ufs.user_id = u.id
LEFT JOIN user_following_stats ufws ON ufws.user_id = u.id
WHERE u.deleted_at IS NULL;

-- Unique index required for REFRESH MATERIALIZED VIEW CONCURRENTLY
CREATE UNIQUE INDEX idx_mv_user_leaderboard_id ON vw_user_leaderboard(id);
-- Sort index: speeds up ORDER BY total_points DESC for all leaderboard queries
CREATE INDEX idx_mv_user_leaderboard_points ON vw_user_leaderboard(total_points DESC);

CREATE OR REPLACE VIEW vw_challenge_multi_sdg AS
SELECT
    c.id as challenge_id,
    c.challenge_number,
    c.title,
    c.description,
    c.difficulty,
    c.points,
    c.impact_unit,
    c.is_repeatable,
    c.repetition_period,
    c.is_active,
    ARRAY_AGG(DISTINCT m.sdg_id ORDER BY m.sdg_id) as sdg_ids,
    ARRAY_AGG(DISTINCT s.name ORDER BY s.name) as sdg_names,
    ARRAY_AGG(DISTINCT m.challenge_code ORDER BY m.challenge_code) as challenge_codes,
    COUNT(DISTINCT m.sdg_id) as sdg_count,
    c.created_at,
    c.updated_at
FROM challenges c
LEFT JOIN challenge_sdg_mappings m ON m.challenge_id = c.id
LEFT JOIN sdgs s ON s.id = m.sdg_id
GROUP BY c.id, c.challenge_number, c.title, c.description, c.difficulty,
         c.points, c.impact_unit, c.is_repeatable, c.repetition_period,
         c.is_active, c.created_at, c.updated_at;

CREATE OR REPLACE VIEW vw_user_feed AS
WITH post_likes AS (
    SELECT
        post_id,
        COUNT(*) as like_count
    FROM likes
    GROUP BY post_id
),
post_comments AS (
    SELECT
        post_id,
        COUNT(*) as comment_count
    FROM comments
    WHERE deleted_at IS NULL
    GROUP BY post_id
),
post_images_agg AS (
    SELECT
        post_id,
        ARRAY_AGG(url) as image_urls
    FROM post_images
    WHERE url IS NOT NULL
    GROUP BY post_id
)
SELECT
    p.id,
    p.user_id,
    u.username,
    u.name,
    u.avatar_url,
    p.caption,
    p.sdg_id,
    s.name as sdg_name,
    s.color as sdg_color,
    p.is_challenge_post,
    p.challenge_id,
    p.visibility,
    p.created_at,
    COALESCE(pl.like_count, 0) as like_count,
    COALESCE(pc.comment_count, 0) as comment_count,
    pia.image_urls
FROM posts p
JOIN users u ON u.id = p.user_id AND u.deleted_at IS NULL
LEFT JOIN sdgs s ON s.id = p.sdg_id
LEFT JOIN post_likes pl ON pl.post_id = p.id
LEFT JOIN post_comments pc ON pc.post_id = p.id
LEFT JOIN post_images_agg pia ON pia.post_id = p.id
WHERE NOT p.is_flagged AND NOT p.is_hidden
  AND p.visibility = 'PUBLIC';  -- public feed: excludes private posts
-- ORDER BY intentionally omitted from view definition — callers apply their own ordering.

-- vw_user_feed_own: thin wrapper over vw_user_feed that re-adds PRIVATE posts for the owner.
-- Use this when serving a user their own profile feed (caller must add WHERE p.user_id = $userId).
-- Do NOT expose this view to unauthenticated callers or roles without row-level filtering.
--
-- MAINTENANCE NOTE: this view shares no CTEs with vw_user_feed — if the feed logic changes
-- (e.g. comment/like aggregation), both views must be updated. Consider a shared base view
-- if divergence becomes a maintenance burden.
CREATE OR REPLACE VIEW vw_user_feed_own AS
WITH post_likes AS (
    SELECT post_id, COUNT(*) as like_count FROM likes GROUP BY post_id
),
post_comments AS (
    SELECT post_id, COUNT(*) as comment_count FROM comments WHERE deleted_at IS NULL GROUP BY post_id
),
post_images_agg AS (
    SELECT post_id, ARRAY_AGG(url) as image_urls FROM post_images WHERE url IS NOT NULL GROUP BY post_id
)
SELECT
    p.id, p.user_id, u.username, u.name, u.avatar_url,
    p.caption, p.sdg_id, s.name as sdg_name, s.color as sdg_color,
    p.is_challenge_post, p.challenge_id, p.visibility,
    p.created_at,
    COALESCE(pl.like_count, 0) as like_count,
    COALESCE(pc.comment_count, 0) as comment_count,
    pia.image_urls
FROM posts p
JOIN users u ON u.id = p.user_id AND u.deleted_at IS NULL
LEFT JOIN sdgs s ON s.id = p.sdg_id
LEFT JOIN post_likes pl ON pl.post_id = p.id
LEFT JOIN post_comments pc ON pc.post_id = p.id
LEFT JOIN post_images_agg pia ON pia.post_id = p.id
WHERE NOT p.is_flagged AND NOT p.is_hidden;
-- visibility intentionally unfiltered — caller must apply WHERE p.user_id = $currentUserId
-- ORDER BY intentionally omitted from view definition — callers apply their own ordering.

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_sdgs_updated_at
    BEFORE UPDATE ON sdgs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_challenges_updated_at
    BEFORE UPDATE ON challenges
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_comments_updated_at
    BEFORE UPDATE ON comments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_page_layouts_updated_at
    BEFORE UPDATE ON page_layouts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_app_configs_updated_at
    BEFORE UPDATE ON app_configs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_user_challenges_updated_at
    BEFORE UPDATE ON user_challenges
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_layout_overrides_updated_at
    BEFORE UPDATE ON page_layout_overrides
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- NOTE: trigger_cache_metadata_updated_at is defined in the CACHE METADATA section after CREATE TABLE cache_metadata.

-- ============================================
-- AUDIT LOG
-- ============================================

-- NOTE: audit_log can grow unboundedly in production. Consider:
--   • Range-partitioning on created_at (e.g. monthly partitions via pg_partman)
--   • Archiving partitions older than 12 months to cold storage or a separate DB
--   • old_data/new_data JSONB may contain PII — grant access via vw_audit_log_public
CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    record_id VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL,          -- INSERT, UPDATE, DELETE, SOFT_DELETE, VERIFY, FLAG, HIDE
    changed_by VARCHAR(50),  -- plain VARCHAR (no FK): preserves actor identity after user deletion
    old_data JSONB,
    new_data JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_changed_by ON audit_log(changed_by);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);
CREATE INDEX idx_audit_log_action ON audit_log(action);

-- Sanitized view for ANALYST role — omits PII-bearing old_data/new_data columns.
-- Grant SELECT on this view (not the base table) to the analyst DB role.
CREATE OR REPLACE VIEW vw_audit_log_public AS
SELECT id, table_name, record_id, action, changed_by, created_at
FROM audit_log;

-- ============================================
-- ENFORCEMENT TRIGGERS
-- ============================================

-- 1. Enforce max_completions_per_user
--    Blocks INSERT into user_challenges when the user has already reached
--    max_completions_per_user completed rows for that challenge.
--    INSERT-only: on UPDATE the old row is still visible in the table, so
--    COUNT(*) would include it and incorrectly block updates to notes/verification.
CREATE OR REPLACE FUNCTION check_max_completions_per_user()
RETURNS TRIGGER AS $$
DECLARE
    max_allowed INTEGER;
    current_count INTEGER;
BEGIN
    SELECT max_completions_per_user INTO max_allowed
    FROM challenges
    WHERE id = NEW.challenge_id;

    -- NULL means no limit
    IF max_allowed IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT COUNT(*) INTO current_count
    FROM user_challenges
    WHERE user_id = NEW.user_id
      AND challenge_id = NEW.challenge_id
      AND completed = true;

    IF current_count >= max_allowed THEN
        RAISE EXCEPTION 'User has reached the maximum completions (%) for this challenge', max_allowed;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_check_max_completions
    BEFORE INSERT ON user_challenges  -- INSERT-only: UPDATE would double-count the existing row
    FOR EACH ROW
    WHEN (NEW.completed = true)
    EXECUTE FUNCTION check_max_completions_per_user();

-- 2. Enforce challenge deadline
--    Blocks new joins and completions after the challenge deadline.
--    TOCTOU note: the deadline is checked at trigger evaluation time within the inserting
--    transaction. A long-running transaction that began before the deadline can still
--    commit an INSERT after it passes. This is an acceptable trade-off for typical web
--    workloads (transactions are short-lived), but batch importers or retried jobs
--    should re-validate the deadline at the application layer before inserting.
CREATE OR REPLACE FUNCTION check_challenge_deadline()
RETURNS TRIGGER AS $$
DECLARE
    challenge_deadline TIMESTAMP;
    challenge_active BOOLEAN;
BEGIN
    SELECT deadline, is_active INTO challenge_deadline, challenge_active
    FROM challenges
    WHERE id = NEW.challenge_id;

    IF NOT challenge_active THEN
        RAISE EXCEPTION 'Challenge is no longer active';
    END IF;

    IF CURRENT_TIMESTAMP > challenge_deadline THEN
        RAISE EXCEPTION 'Challenge deadline has passed (deadline: %)', challenge_deadline;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_check_challenge_deadline
    BEFORE INSERT ON user_challenges  -- INSERT only: post-deadline updates (verification, notes) must remain allowed
    FOR EACH ROW
    EXECUTE FUNCTION check_challenge_deadline();

-- ============================================
-- CACHE METADATA
-- ============================================

-- Tracks when each cacheable resource was last refreshed.
-- The API layer reads this to decide whether to serve from cache
-- (Redis/Memcached) or re-query the database.
--
-- Suggested TTLs:
--   leaderboard          → 5 minutes
--   sdg_summary          → 10 minutes
--   challenge_performance→ 10 minutes
--   user_feed            → 1 minute
CREATE TABLE cache_metadata (
    key                VARCHAR(100) PRIMARY KEY,   -- e.g. 'leaderboard', 'sdg_summary'
    last_refreshed_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ttl_seconds        INTEGER      NOT NULL DEFAULT 300 CHECK (ttl_seconds > 0),
    is_enabled         BOOLEAN      NOT NULL DEFAULT true,
    updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cache_metadata_is_enabled ON cache_metadata(is_enabled);

CREATE TRIGGER trigger_cache_metadata_updated_at
    BEFORE UPDATE ON cache_metadata
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Seed with the four cacheable views
INSERT INTO cache_metadata (key, ttl_seconds) VALUES
    ('leaderboard',           300),   -- 5 minutes
    ('sdg_summary',           600),   -- 10 minutes
    ('challenge_performance', 600),   -- 10 minutes
    ('user_feed',              60)    -- 1 minute
ON CONFLICT (key) DO NOTHING;
