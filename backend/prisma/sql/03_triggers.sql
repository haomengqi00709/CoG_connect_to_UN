-- 03_triggers.sql — updated_at triggers + enforcement triggers
-- Applied by: prisma/sql/apply.sql


-- ── 6. UPDATED_AT TRIGGERS ────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_user_updated_at
  BEFORE UPDATE ON "User" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_sdg_updated_at
  BEFORE UPDATE ON "SDG" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_challenge_updated_at
  BEFORE UPDATE ON "Challenge" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_post_updated_at
  BEFORE UPDATE ON "Post" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_comment_updated_at
  BEFORE UPDATE ON "Comment" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_page_layout_updated_at
  BEFORE UPDATE ON "PageLayout" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_page_layout_override_updated_at
  BEFORE UPDATE ON "PageLayoutOverride" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_app_config_updated_at
  BEFORE UPDATE ON "AppConfig" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_user_challenge_updated_at
  BEFORE UPDATE ON "UserChallenge" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_cache_metadata_updated_at
  BEFORE UPDATE ON "CacheMetadata" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_research_paper_updated_at
  BEFORE UPDATE ON "ResearchPaper" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_lesson_updated_at
  BEFORE UPDATE ON "Lesson" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_expert_submission_updated_at
  BEFORE UPDATE ON "ExpertSubmission" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER trigger_user_streak_updated_at
  BEFORE UPDATE ON "UserStreak" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ── 7. ENFORCEMENT TRIGGERS ───────────────────────────────────────────────────

-- 7a. Enforce Challenge.maxCompletionsPerUser
CREATE OR REPLACE FUNCTION check_max_completions_per_user()
RETURNS TRIGGER AS $$
DECLARE
  max_allowed   INTEGER;
  current_count INTEGER;
BEGIN
  SELECT "maxCompletionsPerUser" INTO max_allowed
  FROM "Challenge" WHERE "id" = NEW."challengeId" FOR UPDATE;

  IF max_allowed IS NULL THEN RETURN NEW; END IF;

  SELECT COUNT(*) INTO current_count
  FROM "UserChallenge"
  WHERE "userId" = NEW."userId" AND "challengeId" = NEW."challengeId"
    AND "completed" = true AND "id" != NEW."id";

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'User has reached the maximum completions (%) for this challenge', max_allowed;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_check_max_completions ON "UserChallenge";

CREATE OR REPLACE TRIGGER trigger_check_max_completions_insert
  BEFORE INSERT ON "UserChallenge" FOR EACH ROW
  WHEN (NEW."completed" = true)
  EXECUTE FUNCTION check_max_completions_per_user();

CREATE OR REPLACE TRIGGER trigger_check_max_completions_update
  BEFORE UPDATE ON "UserChallenge" FOR EACH ROW
  WHEN (OLD."completed" = false AND NEW."completed" = true)
  EXECUTE FUNCTION check_max_completions_per_user();


-- 7b. Enforce Challenge deadline, startDate, and active status
CREATE OR REPLACE FUNCTION check_challenge_deadline()
RETURNS TRIGGER AS $$
DECLARE
  challenge_deadline TIMESTAMP;
  challenge_active   BOOLEAN;
  challenge_start    TIMESTAMP;
BEGIN
  IF TG_OP = 'UPDATE' AND NOT (OLD."completed" = false AND NEW."completed" = true) THEN
    RETURN NEW;
  END IF;

  SELECT "deadline", "isActive", "startDate"
  INTO challenge_deadline, challenge_active, challenge_start
  FROM "Challenge" WHERE "id" = NEW."challengeId";

  IF challenge_deadline IS NULL THEN
    RAISE EXCEPTION 'Challenge % has no deadline set', NEW."challengeId";
  END IF;
  IF NOT challenge_active THEN
    RAISE EXCEPTION 'Challenge is no longer active';
  END IF;
  IF challenge_start IS NOT NULL AND CURRENT_TIMESTAMP < challenge_start THEN
    RAISE EXCEPTION 'Challenge has not started yet (startDate: %)', challenge_start;
  END IF;
  IF CURRENT_TIMESTAMP > challenge_deadline THEN
    RAISE EXCEPTION 'Challenge deadline has passed (deadline: %)', challenge_deadline;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_check_challenge_deadline
  BEFORE INSERT OR UPDATE ON "UserChallenge" FOR EACH ROW
  EXECUTE FUNCTION check_challenge_deadline();


-- 7c. Sync User.sdgPoints on completion / reversal
-- ⚠ SOLE SOURCE OF TRUTH — do NOT update sdgPoints in application code.
-- PointsTransaction logging is handled in the application layer (completeChallenge,
-- awardPoints) to avoid coupling this trigger to application-level tables.
CREATE OR REPLACE FUNCTION sync_sdg_points()
RETURNS TRIGGER AS $$
DECLARE pts INTEGER;
BEGIN
  SELECT "points" INTO pts FROM "Challenge" WHERE "id" = NEW."challengeId";
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Challenge % not found — cannot sync sdgPoints', NEW."challengeId";
  END IF;

  IF TG_OP = 'INSERT' AND NEW."completed" = true THEN
    UPDATE "User" SET "sdgPoints" = "sdgPoints" + pts WHERE "id" = NEW."userId";
  ELSIF TG_OP = 'UPDATE' AND (OLD."completed" IS NOT TRUE) AND NEW."completed" = true THEN
    UPDATE "User" SET "sdgPoints" = "sdgPoints" + pts WHERE "id" = NEW."userId";
  ELSIF TG_OP = 'UPDATE' AND OLD."completed" = true AND (NEW."completed" IS NOT TRUE) THEN
    UPDATE "User" SET "sdgPoints" = GREATEST(0, "sdgPoints" - pts) WHERE "id" = NEW."userId";
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_sync_sdg_points ON "UserChallenge";

CREATE OR REPLACE TRIGGER trigger_sync_sdg_points_insert
  AFTER INSERT ON "UserChallenge" FOR EACH ROW
  WHEN (NEW."completed" = true)
  EXECUTE FUNCTION sync_sdg_points();

CREATE OR REPLACE TRIGGER trigger_sync_sdg_points_update
  AFTER UPDATE ON "UserChallenge" FOR EACH ROW
  WHEN (OLD."completed" IS DISTINCT FROM NEW."completed")
  EXECUTE FUNCTION sync_sdg_points();


-- 7d. Clear completedAt on reversal (satisfies bidirectional chk_completed_at)
CREATE OR REPLACE FUNCTION clear_completed_at_on_reversal()
RETURNS TRIGGER AS $$
BEGIN
  NEW."completedAt" := NULL;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_clear_completed_at_on_reversal
  BEFORE UPDATE ON "UserChallenge" FOR EACH ROW
  WHEN (OLD."completed" = true AND NEW."completed" = false)
  EXECUTE FUNCTION clear_completed_at_on_reversal();
