// ============================================
// Shared types — SDG Dashboard Backend
// ============================================

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  id:       string;
  username: string;
  userType: string;  // camelCase — matches ORM schema
  iat?: number;
  exp?: number;
}

// ── Custom error class ────────────────────────────────────────────────────────

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

// ── Enums (mirrors schema.prisma) ─────────────────────────────────────────────

export type UserType =
  | 'USER' | 'EXPERT' | 'MODERATOR' | 'ANALYST'
  | 'ORGANIZATION' | 'RESEARCHER' | 'PARTNER' | 'ADMIN';

export type PostVisibility = 'PUBLIC' | 'PRIVATE';

export type Difficulty = 'VERY_EASY' | 'EASY' | 'MEDIUM' | 'HARD' | 'VERY_HARD';

export type AgeGroup = 'ALL' | 'YOUTH' | 'ADULT' | 'SENIOR' | 'FAMILY';

export type RepetitionPeriod = 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export type VerificationStatus =
  | 'PENDING' | 'VERIFIED' | 'REJECTED'
  | 'BLOCKCHAIN_PENDING' | 'BLOCKCHAIN_CONFIRMED';

// ── User rows ─────────────────────────────────────────────────────────────────

/** Public user fields returned to API consumers */
export interface UserRow {
  id: string;
  email: string;
  username: string;
  name: string | null;
  avatar_url: string | null;
  bio: string | null;
  sdg_points: number;
  assigned_sdg: number[];
  is_verified: boolean;
  user_type: UserType;
  password_setup_required: boolean;
  google_id: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

/** Full user row — includes sensitive fields used only within auth logic */
export interface UserRowFull extends UserRow {
  password: string | null;
  refresh_token: string | null;
  password_reset_token: string | null;
  password_reset_expires_at: Date | null;
  verification_code_hash: string | null;
  verification_code_expires_at: Date | null;
  failed_login_attempts: number;
  locked_until: Date | null;
}

export interface FollowRow {
  id: string;
  username: string;
  name: string | null;
  avatar_url: string | null;
  sdg_points: number;
  followed_at: Date;
}

export interface LeaderboardRow {
  id: string;
  username: string;
  name: string | null;
  avatar_url: string | null;
  total_points: number;
  total_completions: number;
  total_impact: number;
  unique_challenges_completed: number;
  sdgs_contributed_to: number;
  total_posts: number;
  follower_count: number;
  following_count: number;
  last_completion_date: Date | null;
  joined_date: Date;
}

// ── SDG rows ──────────────────────────────────────────────────────────────────

export interface SdgRow {
  id: string;
  sdg_number: number;
  name: string;
  description: string;
  color: string;
  icon: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface SdgSummaryRow extends SdgRow {
  total_challenges: number;
  total_completions: number;
  total_impact: number;
  total_posts: number;
}

export interface TargetRow {
  id: string;
  sdg_id: string;
  target_number: string;
  description: string;
  created_at: Date;
}

export interface IndicatorRow {
  id: string;
  target_id: string;
  sdg_id: string;
  indicator_number: string;
  description: string;
  measurement_unit: string | null;
  created_at: Date;
}

// ── Challenge rows ────────────────────────────────────────────────────────────

export interface ChallengeRow {
  id: string;
  challenge_number: number;
  title: string;
  description: string;
  points: number;
  deadline: Date;
  created_by_id: string;
  difficulty: Difficulty | null;
  estimated_time: number | null;
  estimated_cost: number | null;
  is_repeatable: boolean;
  repetition_period: RepetitionPeriod | null;
  max_completions_per_user: number | null;
  min_participants: number | null;
  max_participants: number | null;
  age_group: AgeGroup | null;
  impact_unit: string | null;
  is_active: boolean;
  featured_until: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface ChallengeMultiSdgRow {
  challenge_id: string;
  challenge_number: number;
  title: string;
  description: string;
  difficulty: Difficulty | null;
  points: number;
  impact_unit: string | null;
  is_repeatable: boolean;
  repetition_period: RepetitionPeriod | null;
  is_active: boolean;
  sdg_ids: string[];
  sdg_names: string[];
  challenge_codes: string[];
  sdg_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface ChallengePerformanceRow {
  id: string;
  challenge_number: number;
  challenge_code: string | null;
  title: string;
  difficulty: Difficulty | null;
  points: number;
  sdg_name: string | null;
  completion_count: number;
  total_impact: number;
  impact_unit: string | null;
  last_completed: Date | null;
  verified_count: number;
  blockchain_confirmed_count: number;
  is_active: boolean;
}

export interface SdgMappingRow {
  id: string;
  challenge_id: string;
  sdg_id: string;
  challenge_code: string;
  is_primary: boolean;
  sdg_name: string;
  sdg_number: number;
  sdg_color: string;
  sdg_description: string;
  target_id: string | null;
  target_number: string | null;
  target_description: string | null;
  indicator_id: string | null;
  indicator_number: string | null;
  indicator_description: string | null;
  measurement_unit: string | null;
}

// ── UserChallenge rows ────────────────────────────────────────────────────────

export interface UserChallengeRow {
  id: string;
  user_id: string;
  challenge_id: string;
  completed: boolean;
  completed_at: Date | null;
  joined_at: Date;
  quantity: number | null;
  unit: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  impact_description: string | null;
  notes: string | null;
  proof_url: string | null;
  proof_file_hash: string | null;
  proof_hash: string | null;
  proof_ipfs_cid: string | null;
  proof_file_size: number | null;
  proof_mime_type: string | null;
  verification_status: VerificationStatus;
  verified_by: string | null;
  verified_at: Date | null;
  verification_notes: string | null;
  rejection_reason: string | null;
  rejected_at: Date | null;
  rejected_by: string | null;
  blockchain_tx_id: string | null;
  blockchain_block: bigint | null;
  blockchain_chain_id: number | null;
  blockchain_confirmed_at: Date | null;
  blockchain_token_id: string | null;
  updated_at: Date;
}

export interface UserChallengeDetailRow extends UserChallengeRow {
  username: string;
  user_name: string | null;
  user_avatar: string | null;
  challenge_number: number;
  challenge_title: string;
  challenge_description: string | null;
  difficulty: Difficulty | null;
  points: number;
  impact_unit: string | null;
  sdgs: Array<{
    sdg_id: string;
    sdg_name: string;
    sdg_color: string;
    challenge_code: string;
    is_primary: boolean;
  }> | null;
}

// ── Post rows ─────────────────────────────────────────────────────────────────

export interface PostRow {
  id: string;
  user_id: string;
  sdg_id: string | null;
  caption: string;
  visibility: PostVisibility;
  is_challenge_post: boolean;
  challenge_id: string | null;
  is_flagged: boolean;
  is_hidden: boolean;
  is_edited: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface PostFeedRow {
  id: string;
  user_id: string;
  username: string;
  name: string | null;
  avatar_url: string | null;
  caption: string;
  sdg_id: string | null;
  sdg_name: string | null;
  sdg_color: string | null;
  is_challenge_post: boolean;
  challenge_id: string | null;
  visibility: PostVisibility;
  created_at: Date;
  like_count: number;
  comment_count: number;
  image_urls: string[] | null;
}

export interface PostDetailRow extends PostRow {
  username: string;
  user_name: string | null;
  user_avatar: string | null;
  sdg_name: string | null;
  sdg_color: string | null;
  like_count: number;
  comment_count: number;
  images: Array<{ id: string; url: string | null; key: string }> | null;
}

// ── Social rows ───────────────────────────────────────────────────────────────

export interface LikeRow {
  id: string;
  user_id: string;
  post_id: string;
  created_at: Date;
}

export interface LikeUserRow {
  id: string;
  created_at: Date;
  user_id: string;
  username: string;
  name: string | null;
  avatar_url: string | null;
}

export interface CommentRow {
  id: string;
  post_id: string;
  user_id: string;
  parent_id: string | null;
  content: string;
  is_edited: boolean;
  is_flagged: boolean;
  is_hidden: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface CommentDetailRow extends CommentRow {
  username: string;
  user_name: string | null;
  user_avatar: string | null;
  reply_count: number;
}

// ── Utility ───────────────────────────────────────────────────────────────────

/** Pagination parameters extracted from query string */
export interface Pagination {
  limit: number;
  offset: number;
}

/** Generic count row returned from COUNT queries */
export interface CountRow {
  count: bigint | number | string;
}
