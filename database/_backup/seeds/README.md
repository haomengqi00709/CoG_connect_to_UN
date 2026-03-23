# SDG Dashboard - Seed Data

Complete seed data for the SDG Impact Measurement Dashboard with the **full UN Global Indicator Framework**.

## Data Overview

### Core UN Framework (Complete Implementation)
- **30 Users**: 24 regular users, 6 experts with varied experience levels
- **17 SDGs**: All official UN Sustainable Development Goals
- **169 Targets**: Complete UN 2030 Agenda targets (all 17 SDGs)
- **232 Indicators**: Complete UN Global Indicator Framework (2025 Review)

### Challenge System
- **497 Challenges**: AI-generated from UN targets using CoGs methodology
  - Difficulty levels: VERY_EASY (100-150pts), EASY (200-300pts), MEDIUM (350-500pts), HARD (600-800pts), VERY_HARD (900-1200pts)
  - CoGs = Community of Guardians (simplified difficulty classification)
  - Generated: 2026-02-19 via `/database/scripts/generate_challenges.py`
- **497 Challenge-SDG Mappings**: One-to-one mapping of challenges to targets and primary SDGs
- **35 User Challenges**: Completed and in-progress challenges with:
  - Impact tracking (quantities, locations, coordinates)
  - Expert verification (12 verified)
  - Proof URLs and notes

### Social Features
- **81 Follow Relationships**: Realistic social network with experts as influencers
- **45 Posts**: Mix of challenge completion posts and general SDG content
- **30 Post Images**: Photos attached to posts
- **120 Likes**: Distributed engagement across posts
- **60 Comments**: Threaded conversations with replies

## Loading Seed Data

### Option 1: Load All at Once

```bash
cd database/seeds

psql sdg_dashboard << EOF
\i 01_users.sql
\i 02_sdgs.sql
\i 03_targets.sql
\i 04_indicators.sql
\i 05_challenges.sql
\i 06_challenge_sdg_mappings.sql
\i 07_user_challenges.sql
\i 08_follows.sql
\i 09_posts.sql
\i 10_post_images.sql
\i 11_likes.sql
\i 12_comments.sql
EOF
```

### Option 2: Load Individually

```bash
psql sdg_dashboard < seeds/01_users.sql
psql sdg_dashboard < seeds/02_sdgs.sql
psql sdg_dashboard < seeds/03_targets.sql
psql sdg_dashboard < seeds/04_indicators.sql
psql sdg_dashboard < seeds/05_challenges.sql
psql sdg_dashboard < seeds/06_challenge_sdg_mappings.sql
psql sdg_dashboard < seeds/07_user_challenges.sql
psql sdg_dashboard < seeds/08_follows.sql
psql sdg_dashboard < seeds/09_posts.sql
psql sdg_dashboard < seeds/10_post_images.sql
psql sdg_dashboard < seeds/11_likes.sql
psql sdg_dashboard < seeds/12_comments.sql
```

### Option 3: Using setup.sh

The setup script automatically loads all seed files in order:

```bash
cd database
./setup.sh
```

## Data Highlights

### Sample Users

**Experts (Can verify challenges)**:
- Dr. Emily Green (`user_dr_emily_green_004`) - Environmental scientist, 5,600 points
- Prof. David Brown (`user_prof_david_brown_005`) - University professor, 4,800 points
- Dr. Lisa Kim (`user_dr_lisa_kim_014`) - Policy expert (OAuth), 6,200 points
- Dr. Robert King (`user_dr_robert_king_021`) - Public health expert, 5,100 points

**High-Point Users**:
- Michael Chen (`user_michael_chen_003`) - Tech entrepreneur, 4,100 points
- Sarah Johnson (`user_sarah_johnson_002`) - Teacher, 3,200 points
- Isabella Scott (`user_isabella_scott_020`) - Renewable energy, 3,400 points

**OAuth Users** (6 total with `google_id` set):
- Maria Garcia, Alex Wilson, Dr. Lisa Kim, Mia Lopez, Amelia Nelson, Henry Turner

### Challenge Examples

**Format**: `challenge_[SDG]_[Target]_[Sequence]_[ID]`

Example IDs:
- `challenge_1_1_1_1001` - SDG 1, Target 1.1, Challenge 1
- `challenge_13_13_2_1002` - SDG 13, Target 13.2, Challenge 2
- `challenge_17_17_19_1004` - SDG 17, Target 17.19, Challenge 4

**Sample Challenge Titles by Difficulty**:
- **VERY_EASY** (100-150pts): Community awareness workshops, local clean-up events, household actions
- **EASY** (200-300pts): School programs, neighborhood initiatives, small-scale projects
- **MEDIUM** (350-500pts): Community-wide campaigns, local policy advocacy, partnership building
- **HARD** (600-800pts): Multi-stakeholder programs, regional initiatives, technology solutions
- **VERY_HARD** (900-1200pts): National policy development, large-scale infrastructure, systemic change

**Challenge Distribution**:
- All 169 UN targets represented
- 2-4 challenges per target
- Challenges span all 17 SDGs
- Each challenge mapped to one primary SDG and target

**Coding System**:
- Challenge IDs: `challenge_[SDG]_[Target]_[Seq]_[ID]`
- Challenge codes: `[SDG].[Target].[Seq].[ID]` (e.g., `1.1.1.1001`)
- Mapping IDs: `mapping_challenge_[SDG]_[Target]_[Seq]_[ID]`

### Social Network

**Most Followed Users**:
1. Dr. Emily Green - 15 followers
2. Prof. David Brown - 12 followers
3. Dr. Lisa Kim - 10 followers

**Most Liked Posts**:
1. Dr. Emily's habitat restoration - 22 likes
2. Sarah's education curriculum - 18 likes
3. Mike's solar installation - 15 likes

**Most Active Commenters**:
- Dr. Emily Green - Providing expertise and encouragement
- Sarah Johnson - Sharing educational resources
- Michael Chen - Tech and innovation insights

## Data Quality Features

### Realistic Patterns
- ✅ Expert users have higher points and verification roles
- ✅ Challenge difficulty correlates with points awarded
- ✅ OAuth users have `password_setup_required = true`
- ✅ Verified challenges have expert verification with notes
- ✅ Impact tracking includes realistic quantities and locations
- ✅ Social engagement follows natural patterns (popular users get more likes)
- ✅ Comments have threading (replies to comments)

### Geographic Diversity
Users and completions across North America:
- Vancouver, Toronto (Canada)
- San Francisco, Los Angeles, Portland, Seattle, Denver, Phoenix (West Coast)
- Chicago, Minneapolis, Atlanta (Midwest/South)
- New York, Boston, Philadelphia (East Coast)
- Miami (Southeast)

### Temporal Spread
- Users joined: October 2023 - February 2026
- Challenges created: January - February 2024
- Challenge completions: January - February 2024
- Posts and engagement: January - February 2024
- Most recent activity: February 16, 2024

## Testing Queries

### Check Data Loaded Correctly

```sql
-- Count all records
SELECT
    'users' as table_name, COUNT(*) FROM users
UNION ALL SELECT 'sdgs', COUNT(*) FROM sdgs
UNION ALL SELECT 'targets', COUNT(*) FROM targets
UNION ALL SELECT 'indicators', COUNT(*) FROM indicators
UNION ALL SELECT 'challenges', COUNT(*) FROM challenges
UNION ALL SELECT 'challenge_sdg_mappings', COUNT(*) FROM challenge_sdg_mappings
UNION ALL SELECT 'user_challenges', COUNT(*) FROM user_challenges
UNION ALL SELECT 'follows', COUNT(*) FROM follows
UNION ALL SELECT 'posts', COUNT(*) FROM posts
UNION ALL SELECT 'post_images', COUNT(*) FROM post_images
UNION ALL SELECT 'likes', COUNT(*) FROM likes
UNION ALL SELECT 'comments', COUNT(*) FROM comments;
```

Expected output:
```
     table_name        | count
-----------------------+-------
 users                 |    30
 sdgs                  |    17
 targets               |   169
 indicators            |   232
 challenges            |   497
 challenge_sdg_mappings|   497
 user_challenges       |    35
 follows               |    81
 posts                 |    45
 post_images           |    30
 likes                 |   120
 comments              |    60
```

### Test Views

```sql
-- SDG Summary
SELECT * FROM vw_sdg_summary ORDER BY total_completions DESC LIMIT 5;

-- Challenge Performance
SELECT * FROM vw_challenge_performance ORDER BY completion_count DESC LIMIT 5;

-- User Leaderboard
SELECT * FROM vw_user_leaderboard LIMIT 10;

-- Multi-SDG Challenges
SELECT * FROM vw_challenge_multi_sdg WHERE sdg_count > 1 LIMIT 5;

-- User Feed
SELECT * FROM vw_user_feed LIMIT 10;
```

## Notes

- All passwords are hashed (placeholder: `$2b$10$abcdefghijklmnopqrstuvwxyz1234567890`)
- Image URLs use Unsplash placeholders
- All timestamps are in UTC
- OAuth users have empty password field and `password_setup_required = true`
- Some comments are soft-deleted (`deleted_at IS NOT NULL`)
- Geographic coordinates are accurate for listed cities

## Data Integrity

All foreign key relationships are maintained:
- Users → Challenges (created_by_id)
- Challenges → Challenge-SDG Mappings → SDGs/Targets/Indicators
- Users → User Challenges → Challenges
- Users → Follows → Users
- Users → Posts → SDGs
- Posts → Post Images
- Users + Posts → Likes
- Users + Posts → Comments → Comments (threading)

## Archived Data

Previous versions of seeds and schemas are archived in:
- `/database/seeds/oldSeeds/` - Previous partial UN framework files (51 targets, 68 indicators, 25 challenges)
- `/database/seeds/archive/` - Legacy challenge files from earlier versions
- `/database/schemas/archive/` - Old schema files

**Current Complete Files** (use these):
- `03_targets.sql` - 169 UN targets (38KB)
- `04_indicators.sql` - 232 UN indicators (52KB)
- `05_challenges.sql` - 497 generated challenges (136KB)
- `06_challenge_sdg_mappings.sql` - 497 mappings (63KB)

**Archived Partial Files** (reference only):
- `oldSeeds/03_targets.sql` - 51 targets (old)
- `oldSeeds/04_indicators.sql` - 68 indicators (old)
- `oldSeeds/05_challenges.sql` - 25 manual challenges (old)
- `oldSeeds/06_challenge_sdg_mappings.sql` - 58 mappings (old)

Only use files in the main `/database/seeds/` directory for current data.

## Challenge Generation

The complete challenge set was generated using:
```bash
cd /Users/aniltv/Claude/Riipen/SDG/database/scripts
python3 generate_challenges.py
```

This script:
- Reads all 169 UN targets from the database
- Generates 2-4 challenges per target using AI
- Assigns CoGs-based difficulty levels
- Assigns points based on difficulty (100-1200pts)
- Creates challenge-SDG-target mappings
- Outputs SQL files: `05_challenges_generated.sql` and `06_challenge_mappings_generated.sql`

Generated: 2026-02-19T05:24:13.663Z
