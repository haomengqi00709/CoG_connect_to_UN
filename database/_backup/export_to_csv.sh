#!/bin/bash

# ============================================
# Export Database to CSV
# ============================================
# Exports all tables and views to CSV files
# Author: Nishitha Thatha Anil
# ============================================

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
DB_NAME="${DB_NAME:-sdg_dashboard}"
DB_USER="${DB_USER:-$USER}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUTPUT_DIR="$SCRIPT_DIR/exports"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}SDG Dashboard - CSV Export${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Check database exists
if ! psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo -e "${RED}❌ Database '$DB_NAME' not found!${NC}"
    echo -e "${YELLOW}Run ./setup.sh first${NC}"
    exit 1
fi

# Create output directory
OUTPUT_DIR="$OUTPUT_DIR/$TIMESTAMP"
mkdir -p "$OUTPUT_DIR"
echo -e "${YELLOW}Output: $OUTPUT_DIR${NC}"
echo ""

# Export function
export_table() {
    local table_name=$1
    local filename=$2
    echo -ne "  ${BLUE}$filename${NC}..."
    local count=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -t -c "SELECT COUNT(*) FROM $table_name" 2>/dev/null | tr -d ' ')
    if [ -n "$count" ]; then
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -c "\COPY $table_name TO '$OUTPUT_DIR/$filename' WITH CSV HEADER" > /dev/null 2>&1
        echo -e " ${GREEN}✅ ($count rows)${NC}"
    else
        echo -e " ${YELLOW}⚠️  (empty or missing)${NC}"
    fi
}

# Export tables
echo -e "${YELLOW}Exporting Core Tables:${NC}"
export_table "users" "users.csv"
export_table "sdgs" "sdgs.csv"
export_table "targets" "targets.csv"
export_table "indicators" "indicators.csv"
export_table "challenges" "challenges.csv"
export_table "challenge_sdg_mappings" "challenge_sdg_mappings.csv"
export_table "user_challenges" "user_challenges.csv"
echo ""

echo -e "${YELLOW}Exporting Social Tables:${NC}"
export_table "follows" "follows.csv"
export_table "posts" "posts.csv"
export_table "post_images" "post_images.csv"
export_table "likes" "likes.csv"
export_table "comments" "comments.csv"
echo ""

echo -e "${YELLOW}Exporting Views:${NC}"
export_table "vw_sdg_summary" "vw_sdg_summary.csv"
export_table "vw_challenge_performance" "vw_challenge_performance.csv"
export_table "vw_user_leaderboard" "vw_user_leaderboard.csv"
export_table "vw_challenge_multi_sdg" "vw_challenge_multi_sdg.csv"
export_table "vw_user_feed" "vw_user_feed.csv"
echo ""

# Create README
echo -e "${YELLOW}Creating README...${NC}"
cat > "$OUTPUT_DIR/README.md" << 'EOF'
# SDG Dashboard CSV Export

Complete database export including all tables and analytical views.

## Core Tables

### users.csv
User accounts with authentication and profile data.

**Columns:**
- id, email, username, password, name, avatar_url, bio
- sdg_points, is_verified, user_type (USER/EXPERT)
- password_setup_required, google_id
- verification_code_hash, verification_code_expires_at
- password_reset_token, password_reset_expires_at
- refresh_token, created_at, updated_at

### sdgs.csv
17 UN Sustainable Development Goals.

**Columns:**
- id, sdg_number (1-17), name, description
- color (hex code), icon, created_at, updated_at

### targets.csv
SDG targets (169 official UN targets, 3 per SDG in seed data).

**Columns:**
- id, sdg_id, target_number (e.g. "1.1", "1.2")
- description, created_at

### indicators.csv
SDG indicators (231 official UN indicators, 1-2 per target in seed data).

**Columns:**
- id, target_id, sdg_id, indicator_number (e.g. "1.1.1")
- description, measurement_unit, created_at

### challenges.csv
User challenges for SDG impact.

**Columns:**
- id, challenge_number, title, description
- points, deadline, created_by_id
- difficulty (VERY_EASY/EASY/MEDIUM/HARD/VERY_HARD)
- estimated_time (minutes), estimated_cost
- is_repeatable, repetition_period (NONE/DAILY/WEEKLY/MONTHLY/QUARTERLY/YEARLY)
- max_completions_per_user, min_participants, max_participants
- age_group (ALL/YOUTH/ADULT/SENIOR/FAMILY)
- impact_unit, is_active, featured_until
- created_at, updated_at

### challenge_sdg_mappings.csv
Maps challenges to SDGs (many-to-many). One challenge can address multiple SDGs.

**Columns:**
- id, challenge_id, sdg_id, target_id, indicator_id
- is_primary (true for main SDG, false for secondary)
- challenge_code (formatted: "SDG.Target.Indicator.Challenge")
- created_at

### user_challenges.csv
User challenge completions and progress.

**Columns:**
- id, user_id, challenge_id
- completed (true/false), completed_at, joined_at
- quantity, unit, location, latitude, longitude
- impact_description, notes, proof_url
- verified_by (expert user_id), verified_at, verification_notes

## Social Tables

### follows.csv
User follow relationships.

**Columns:**
- id, follower_id, following_id, created_at

### posts.csv
User posts about challenges and SDG activities.

**Columns:**
- id, user_id, sdg_id, caption
- visibility (PUBLIC/PRIVATE)
- is_challenge_post, challenge_id
- created_at, updated_at

### post_images.csv
Images attached to posts.

**Columns:**
- id, post_id, key, url, created_at

### likes.csv
Post likes from users.

**Columns:**
- id, user_id, post_id, created_at

### comments.csv
Comments on posts with threading support.

**Columns:**
- id, post_id, user_id, parent_id (for replies)
- content, is_edited
- created_at, updated_at, deleted_at (soft delete)

## Analytical Views

### vw_sdg_summary.csv
Aggregate statistics per SDG.

**Columns:**
- id, sdg_number, name, description, color
- total_challenges (count of primary challenges)
- total_completions (completed user_challenges)
- total_impact (sum of quantities)
- total_posts (posts tagged with this SDG)

### vw_challenge_performance.csv
Challenge completion metrics (one row per challenge).

**Columns:**
- id, challenge_number, challenge_code, title
- difficulty, points, sdg_name (primary SDG)
- completion_count, total_impact, impact_unit
- last_completed, is_active

### vw_user_leaderboard.csv
User rankings by points and activity.

**Columns:**
- id, username, name, avatar_url, total_points
- total_completions, total_impact
- unique_challenges_completed, sdgs_contributed_to
- total_posts, follower_count, following_count
- last_completion_date, joined_date

### vw_challenge_multi_sdg.csv
Shows all SDG associations per challenge.

**Columns:**
- challenge_id, challenge_number, title, description
- difficulty, points, impact_unit
- is_repeatable, repetition_period, is_active
- sdg_ids (array), sdg_names (array)
- challenge_codes (array), sdg_count
- created_at, updated_at

### vw_user_feed.csv
Social feed with posts, likes, and comments.

**Columns:**
- id, user_id, username, name, avatar_url
- caption, sdg_id, sdg_name, sdg_color
- is_challenge_post, challenge_id, visibility
- created_at, like_count, comment_count
- image_urls (array)

## Data Relationships

```
users (30)
├── challenges (created_by_id)
├── user_challenges (user_id)
├── posts (user_id)
├── likes (user_id)
├── comments (user_id)
└── follows (follower_id, following_id)

sdgs (17)
├── targets (sdg_id) - 51 records
│   └── indicators (target_id) - 68 records
└── challenge_sdg_mappings (sdg_id)
    └── challenges (via challenge_id)

challenges (25)
├── challenge_sdg_mappings (challenge_id) - 58 mappings
└── user_challenges (challenge_id) - 35 completions

posts (45)
├── post_images (post_id) - 30 images
├── likes (post_id) - 120 likes
└── comments (post_id) - 60 comments
```

## Import Instructions

To import back into PostgreSQL:

```bash
# Core tables (in order)
psql sdg_dashboard -c "\COPY users FROM 'users.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY sdgs FROM 'sdgs.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY targets FROM 'targets.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY indicators FROM 'indicators.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY challenges FROM 'challenges.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY challenge_sdg_mappings FROM 'challenge_sdg_mappings.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY user_challenges FROM 'user_challenges.csv' WITH CSV HEADER"

# Social tables
psql sdg_dashboard -c "\COPY follows FROM 'follows.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY posts FROM 'posts.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY post_images FROM 'post_images.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY likes FROM 'likes.csv' WITH CSV HEADER"
psql sdg_dashboard -c "\COPY comments FROM 'comments.csv' WITH CSV HEADER"
```

**Note:** Views are automatically calculated from base tables - no import needed.

## Notes

- All timestamps are UTC
- Arrays in views are PostgreSQL array format: `{item1,item2,item3}`
- Soft-deleted comments have `deleted_at IS NOT NULL`
- Expert users can verify challenges (user_type = 'EXPERT')
- OAuth users have `google_id` and `password_setup_required = true`
- CSV encoding: UTF-8 with headers
EOF
echo -e "${GREEN}✅ README.md${NC}"

# Create summary
cat > "$OUTPUT_DIR/EXPORT_SUMMARY.txt" << EOF
SDG Dashboard Database Export
==============================

Export Date: $(date)
Database: $DB_NAME
Host: $DB_HOST:$DB_PORT

Tables Exported: 12
- users
- sdgs
- targets
- indicators
- challenges
- challenge_sdg_mappings
- user_challenges
- follows
- posts
- post_images
- likes
- comments

Views Exported: 5
- vw_sdg_summary
- vw_challenge_performance
- vw_user_leaderboard
- vw_challenge_multi_sdg
- vw_user_feed

Total Records: $(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -t -c "SELECT
    (SELECT COUNT(*) FROM users) +
    (SELECT COUNT(*) FROM sdgs) +
    (SELECT COUNT(*) FROM targets) +
    (SELECT COUNT(*) FROM indicators) +
    (SELECT COUNT(*) FROM challenges) +
    (SELECT COUNT(*) FROM challenge_sdg_mappings) +
    (SELECT COUNT(*) FROM user_challenges) +
    (SELECT COUNT(*) FROM follows) +
    (SELECT COUNT(*) FROM posts) +
    (SELECT COUNT(*) FROM post_images) +
    (SELECT COUNT(*) FROM likes) +
    (SELECT COUNT(*) FROM comments)" | tr -d ' ')

Files:
EOF

ls -lh "$OUTPUT_DIR"/*.csv | awk '{print "  " $9 " (" $5 ")"}' >> "$OUTPUT_DIR/EXPORT_SUMMARY.txt"
echo -e "${GREEN}✅ EXPORT_SUMMARY.txt${NC}"
echo ""

# Final summary
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}✅ Export complete!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "Location: ${BLUE}$OUTPUT_DIR${NC}"
echo ""
echo -e "${YELLOW}Files Created:${NC}"
ls -lh "$OUTPUT_DIR"/*.csv 2>/dev/null | awk '{print "  " $9 " (" $5 ")"}'
echo ""
echo -e "${YELLOW}Documentation:${NC}"
echo -e "  ${BLUE}README.md${NC}         - Schema documentation"
echo -e "  ${BLUE}EXPORT_SUMMARY.txt${NC} - Export details"
echo ""
