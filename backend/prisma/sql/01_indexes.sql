-- 01_indexes.sql — FTS generated columns + all indexes
-- Applied by: prisma/sql/apply.sql


-- ── 1. FTS GENERATED COLUMNS ──────────────────────────────────────────────────

ALTER TABLE "Post"
  ADD COLUMN IF NOT EXISTS "captionTsv" TSVECTOR
  GENERATED ALWAYS AS (to_tsvector('english', coalesce("caption", ''))) STORED;

ALTER TABLE "Comment"
  ADD COLUMN IF NOT EXISTS "contentTsv" TSVECTOR
  GENERATED ALWAYS AS (to_tsvector('english', coalesce("content", ''))) STORED;


-- ── 2. GIN INDEXES ────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_posts_caption_fts          ON "Post"          USING GIN ("captionTsv");
CREATE INDEX IF NOT EXISTS idx_comments_content_fts       ON "Comment"       USING GIN ("contentTsv");
CREATE INDEX IF NOT EXISTS idx_users_assigned_sdg         ON "User"          USING GIN ("assignedSdg");
CREATE INDEX IF NOT EXISTS idx_research_paper_topic_tags  ON "ResearchPaper" USING GIN ("topicTags");
CREATE INDEX IF NOT EXISTS idx_research_paper_sdg_secondary ON "ResearchPaper" USING GIN ("sdgSecondary");


-- ── 3. PARTIAL INDEXES ────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_posts_is_flagged_partial
  ON "Post" ("isFlagged") WHERE "isFlagged" = true;

CREATE INDEX IF NOT EXISTS idx_posts_is_hidden_partial
  ON "Post" ("isHidden") WHERE "isHidden" = true;

CREATE INDEX IF NOT EXISTS idx_posts_user_id_created_at
  ON "Post" ("userId", "createdAt" DESC) WHERE NOT "isFlagged" AND NOT "isHidden";

CREATE INDEX IF NOT EXISTS idx_posts_user_id_created_at_owner
  ON "Post" ("userId", "createdAt" DESC);

CREATE INDEX IF NOT EXISTS idx_comments_is_flagged_partial
  ON "Comment" ("isFlagged") WHERE "isFlagged" = true;

CREATE INDEX IF NOT EXISTS idx_comments_is_hidden_partial
  ON "Comment" ("isHidden") WHERE "isHidden" = true;

CREATE INDEX IF NOT EXISTS idx_users_email_active
  ON "User" ("email") WHERE "deletedAt" IS NULL;

CREATE INDEX IF NOT EXISTS idx_users_username_active
  ON "User" ("username") WHERE "deletedAt" IS NULL;

CREATE INDEX IF NOT EXISTS idx_uc_proof_hash_partial
  ON "UserChallenge" ("proofHash") WHERE "proofHash" IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_uc_blockchain_tx_partial
  ON "UserChallenge" ("blockchainTxId") WHERE "blockchainTxId" IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_uc_rejected_by_partial
  ON "UserChallenge" ("rejectedBy") WHERE "rejectedBy" IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_uc_user_id_completed
  ON "UserChallenge" ("userId") WHERE "completed" = true;

CREATE INDEX IF NOT EXISTS idx_uc_user_challenge_completed
  ON "UserChallenge" ("userId", "challengeId", "completed");

CREATE INDEX IF NOT EXISTS idx_uc_pending_verification
  ON "UserChallenge" ("verificationStatus", "completedAt")
  WHERE "verificationStatus" = 'PENDING' AND "completed" = true;

CREATE INDEX IF NOT EXISTS idx_layout_overrides_is_active
  ON "PageLayoutOverride" ("isActive") WHERE "isActive" = true;

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_primary_per_challenge
  ON "ChallengeSdgMapping" ("challengeId") WHERE "isPrimary" = true;


-- ── 4. COVERING INDEX ─────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_csm_challenge_sdg
  ON "ChallengeSdgMapping" ("challengeId", "sdgId");


-- ── 5. ANALYTICS INDEXES ──────────────────────────────────────────────────────

-- Completion velocity: covers the completedAt - joinedAt calculation
CREATE INDEX IF NOT EXISTS idx_uc_velocity
  ON "UserChallenge" ("completedAt", "joinedAt")
  WHERE "completed" = true AND "completedAt" IS NOT NULL AND "joinedAt" IS NOT NULL;

-- Verification funnel: all completed rows grouped by verificationStatus
CREATE INDEX IF NOT EXISTS idx_uc_completed_status
  ON "UserChallenge" ("verificationStatus")
  WHERE "completed" = true;

-- Trends (posts metric): public posts ordered by creation date
CREATE INDEX IF NOT EXISTS idx_posts_created_at_public
  ON "Post" ("createdAt" DESC)
  WHERE "visibility" = 'PUBLIC'::"PostVisibility" AND NOT "isFlagged" AND NOT "isHidden";


-- ── 6. NOTIFICATION INDEXES ───────────────────────────────────────────────────

-- Fast unread count + feed per user (the most common notification query)
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON "Notification" ("userId", "createdAt" DESC)
  WHERE "read" = false;
