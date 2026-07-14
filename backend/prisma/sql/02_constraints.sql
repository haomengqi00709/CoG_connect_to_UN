-- 02_constraints.sql — CHECK constraints + validation helper functions
-- Applied by: prisma/sql/apply.sql


-- ── Helper functions ───────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION array_is_distinct_integers(arr INTEGER[])
RETURNS BOOLEAN LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
    SELECT COUNT(*) = COUNT(DISTINCT e) FROM unnest(arr) AS e
$$;

-- Validates steps JSON: non-empty array, each element has numeric order >= 1 and instruction.
CREATE OR REPLACE FUNCTION steps_schema_valid(steps JSONB)
RETURNS BOOLEAN LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
    SELECT
        jsonb_typeof(steps) = 'array'
        AND jsonb_array_length(steps) > 0
        AND (
            SELECT bool_and(
                (step->>'order') IS NOT NULL
                AND (step->>'order') ~ '^[1-9][0-9]*$'
                AND (step->>'instruction') IS NOT NULL
            )
            FROM jsonb_array_elements(steps) AS step
        ) IS NOT DISTINCT FROM true
$$;


-- ── User ──────────────────────────────────────────────────────────────────────

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS chk_sdg_points_non_negative;
ALTER TABLE "User" ADD CONSTRAINT chk_sdg_points_non_negative
  CHECK ("sdgPoints" >= 0);

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS chk_failed_login_attempts_non_negative;
ALTER TABLE "User" ADD CONSTRAINT chk_failed_login_attempts_non_negative
  CHECK ("failedLoginAttempts" >= 0);

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS chk_assigned_sdg_range;
ALTER TABLE "User" ADD CONSTRAINT chk_assigned_sdg_range
  CHECK ("assignedSdg" <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]);

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS chk_assigned_sdg_no_duplicates;
ALTER TABLE "User" ADD CONSTRAINT chk_assigned_sdg_no_duplicates
  CHECK (array_is_distinct_integers("assignedSdg"));


-- ── Follow ────────────────────────────────────────────────────────────────────

ALTER TABLE "Follow" DROP CONSTRAINT IF EXISTS chk_no_self_follow;
ALTER TABLE "Follow" ADD CONSTRAINT chk_no_self_follow
  CHECK ("followerId" != "followingId");


-- ── SDG ───────────────────────────────────────────────────────────────────────

ALTER TABLE "SDG" DROP CONSTRAINT IF EXISTS chk_sdg_number_range;
ALTER TABLE "SDG" ADD CONSTRAINT chk_sdg_number_range
  CHECK ("sdgNumber" >= 1 AND "sdgNumber" <= 17);


-- ── Challenge ─────────────────────────────────────────────────────────────────

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_challenge_points_non_negative;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_challenge_points_non_negative
  CHECK ("points" >= 0);

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_estimated_cost_non_negative;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_estimated_cost_non_negative
  CHECK ("estimatedCost" IS NULL OR "estimatedCost" >= 0);

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_estimated_time_positive;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_estimated_time_positive
  CHECK ("estimatedTime" IS NULL OR "estimatedTime" > 0);

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_repetition_consistency;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_repetition_consistency
  CHECK ("isRepeatable" = true OR "repetitionPeriod" IS NOT DISTINCT FROM 'NONE'::"RepetitionPeriod");

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_max_completions_positive;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_max_completions_positive
  CHECK ("maxCompletionsPerUser" IS NULL OR "maxCompletionsPerUser" > 0);

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_min_participants_positive;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_min_participants_positive
  CHECK ("minParticipants" IS NULL OR "minParticipants" > 0);

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_max_participants_positive;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_max_participants_positive
  CHECK ("maxParticipants" IS NULL OR "maxParticipants" > 0);

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_participants_range;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_participants_range
  CHECK ("minParticipants" IS NULL OR "maxParticipants" IS NULL OR "minParticipants" <= "maxParticipants");

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_deadline_after_start;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_deadline_after_start
  CHECK ("startDate" IS NULL OR ("deadline" IS NOT NULL AND "deadline" > "startDate"));

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_impact_estimate_range;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_impact_estimate_range
  CHECK ("impactEstimateMin" IS NULL OR "impactEstimateMax" IS NULL OR "impactEstimateMin" <= "impactEstimateMax");

ALTER TABLE "Challenge" DROP CONSTRAINT IF EXISTS chk_steps_schema;
ALTER TABLE "Challenge" ADD CONSTRAINT chk_steps_schema
  CHECK ("steps" IS NULL OR steps_schema_valid("steps"));


-- ── ChallengeSdgMapping ───────────────────────────────────────────────────────

ALTER TABLE "ChallengeSdgMapping" DROP CONSTRAINT IF EXISTS chk_challenge_code_format;
-- SDG code = [goal].[target].[indicator].[challenge]. Target/indicator segments
-- allow a lowercase letter because the UN framework uses alpha targets
-- (e.g. 15.a, 16.b, 17.a) — codes like "16.b.1.5005" must be valid.
ALTER TABLE "ChallengeSdgMapping" ADD CONSTRAINT chk_challenge_code_format
  CHECK ("challengeCode" ~ '^([1-9]|1[0-7])\.[0-9a-z]{1,3}\.[0-9a-z]{1,3}\.[0-9]{1,6}$');


-- ── UserChallenge ─────────────────────────────────────────────────────────────

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_quantity_non_negative;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_quantity_non_negative
  CHECK ("quantity" IS NULL OR "quantity" >= 0);

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_proof_file_size_non_negative;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_proof_file_size_non_negative
  CHECK ("proofFileSize" IS NULL OR "proofFileSize" >= 0);

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_latitude;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_latitude
  CHECK ("latitude" IS NULL OR ("latitude" BETWEEN -90 AND 90));

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_longitude;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_longitude
  CHECK ("longitude" IS NULL OR ("longitude" BETWEEN -180 AND 180));

-- completedAt ↔ completed=true (bidirectional)
ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_completed_at;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_completed_at
  CHECK ("completed" = ("completedAt" IS NOT NULL));

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_verified_consistency;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_verified_consistency
  CHECK (
    "verificationStatus" != 'VERIFIED'::"VerificationStatus"
    OR ("verifiedBy" IS NOT NULL AND "verifiedAt" IS NOT NULL)
  );

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_rejected_consistency;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_rejected_consistency
  CHECK (
    "verificationStatus" != 'REJECTED'::"VerificationStatus"
    OR ("rejectedBy" IS NOT NULL AND "rejectedAt" IS NOT NULL AND "rejectionReason" IS NOT NULL)
  );

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_no_dual_resolution;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_no_dual_resolution
  CHECK ("verifiedAt" IS NULL OR "rejectedAt" IS NULL);

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_blockchain_chain_id;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_blockchain_chain_id
  CHECK ("blockchainChainId" IS NULL OR "blockchainChainId" IN (137, 80002));

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_proof_file_hash_format;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_proof_file_hash_format
  CHECK ("proofFileHash" IS NULL OR "proofFileHash" ~ '^[a-f0-9]{64}$');

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_proof_hash_format;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_proof_hash_format
  CHECK ("proofHash" IS NULL OR "proofHash" ~ '^[a-f0-9]{64}$');


-- ── Other tables ──────────────────────────────────────────────────────────────

ALTER TABLE "CacheMetadata" DROP CONSTRAINT IF EXISTS chk_ttl_seconds_positive;
ALTER TABLE "CacheMetadata" ADD CONSTRAINT chk_ttl_seconds_positive
  CHECK ("ttlSeconds" > 0);

-- Exactly one of userId or userType must be set
ALTER TABLE "PageLayoutOverride" DROP CONSTRAINT IF EXISTS chk_override_scope;
ALTER TABLE "PageLayoutOverride" ADD CONSTRAINT chk_override_scope
  CHECK (
    ("userId" IS NOT NULL AND "userType" IS NULL) OR
    ("userId" IS NULL     AND "userType" IS NOT NULL)
  );

ALTER TABLE "ResearchPaper" DROP CONSTRAINT IF EXISTS chk_full_text_size;
ALTER TABLE "ResearchPaper" ADD CONSTRAINT chk_full_text_size
  CHECK ("fullText" IS NULL OR octet_length("fullText") <= 10485760);

ALTER TABLE "ResearchPaper" DROP CONSTRAINT IF EXISTS chk_sdg_secondary_range;
ALTER TABLE "ResearchPaper" ADD CONSTRAINT chk_sdg_secondary_range
  CHECK ("sdgSecondary" <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]);

ALTER TABLE "ExpertSubmission" DROP CONSTRAINT IF EXISTS chk_reviewer_not_submitter;
ALTER TABLE "ExpertSubmission" ADD CONSTRAINT chk_reviewer_not_submitter
  CHECK ("reviewerId" IS NULL OR "reviewerId" != "userId");

ALTER TABLE "ExpertSubmission" DROP CONSTRAINT IF EXISTS chk_reviewed_at_requires_reviewer;
ALTER TABLE "ExpertSubmission" ADD CONSTRAINT chk_reviewed_at_requires_reviewer
  CHECK ("reviewedAt" IS NULL OR "reviewerId" IS NOT NULL);

ALTER TABLE "ExpertSubmission" DROP CONSTRAINT IF EXISTS chk_submitted_at_consistency;
ALTER TABLE "ExpertSubmission" ADD CONSTRAINT chk_submitted_at_consistency
  CHECK ("status" = 'DRAFT'::"SubmissionStatus" OR "submittedAt" IS NOT NULL);

ALTER TABLE "FeedPublishEvent" DROP CONSTRAINT IF EXISTS chk_feed_sdg_ids_range;
ALTER TABLE "FeedPublishEvent" ADD CONSTRAINT chk_feed_sdg_ids_range
  CHECK ("sdgIds" <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]);


-- ── UserChallenge — completedAt must not precede joinedAt ─────────────────────

ALTER TABLE "UserChallenge" DROP CONSTRAINT IF EXISTS chk_joined_before_completed;
ALTER TABLE "UserChallenge" ADD CONSTRAINT chk_joined_before_completed
  CHECK ("completedAt" IS NULL OR "completedAt" >= "joinedAt");


-- ── Badge — award mechanisms are mutually exclusive ───────────────────────────
-- A badge may use pointsRequired OR completionsRequired (or neither for manual awards),
-- but never both simultaneously.

ALTER TABLE "Badge" DROP CONSTRAINT IF EXISTS chk_badge_award_mechanism;
ALTER TABLE "Badge" ADD CONSTRAINT chk_badge_award_mechanism
  CHECK ("pointsRequired" IS NULL OR "completionsRequired" IS NULL);
