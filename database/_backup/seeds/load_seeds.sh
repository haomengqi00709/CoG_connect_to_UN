#!/bin/bash

# ============================================
# Load All Seed Data
# ============================================
# Loads all seed files in correct order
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

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Loading Seed Data${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Check if database exists
if ! psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo -e "${RED}❌ Database '$DB_NAME' doesn't exist!${NC}"
    echo -e "${YELLOW}Run ./setup.sh first to create the database.${NC}"
    exit 1
fi

echo -e "${YELLOW}Database: ${BLUE}$DB_NAME${NC}"
echo ""

# Load seed files in order
echo -e "${YELLOW}Loading complete UN framework (169 targets, 232 indicators, 497 challenges)${NC}"
echo ""
SEED_FILES=(
    "01_users.sql"
    "02_sdgs.sql"
    "03_targets.sql"              # 169 UN targets (all 17 SDGs)
    "04_indicators.sql"            # 232 UN indicators (complete framework)
    "05_challenges.sql"            # 497 generated challenges from UN targets
    "06_challenge_sdg_mappings.sql" # Challenge-SDG-Target mappings
    "07_user_challenges.sql"
    "08_follows.sql"
    "09_posts.sql"
    "10_post_images.sql"
    "11_likes.sql"
    "12_comments.sql"
)

echo -e "${YELLOW}Loading seed files...${NC}"
echo ""

for seed_file in "${SEED_FILES[@]}"; do
    if [ -f "$SCRIPT_DIR/$seed_file" ]; then
        echo -e "  ${YELLOW}Loading ${BLUE}$seed_file${NC}..."
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -f "$SCRIPT_DIR/$seed_file" -q
    else
        echo -e "  ${RED}❌ Missing: $seed_file${NC}"
        exit 1
    fi
done

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}✅ All seed data loaded successfully!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""

# Display summary
echo -e "${YELLOW}Data Summary:${NC}"
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" << 'EOF'
\set QUIET on
SELECT
    table_name as "Table",
    record_count as "Records"
FROM (
    SELECT 'users' as table_name, COUNT(*)::text as record_count, 1 as sort_order FROM users
    UNION ALL SELECT 'sdgs', COUNT(*)::text, 2 FROM sdgs
    UNION ALL SELECT 'targets', COUNT(*)::text, 3 FROM targets
    UNION ALL SELECT 'indicators', COUNT(*)::text, 4 FROM indicators
    UNION ALL SELECT 'challenges', COUNT(*)::text, 5 FROM challenges
    UNION ALL SELECT 'challenge_sdg_mappings', COUNT(*)::text, 6 FROM challenge_sdg_mappings
    UNION ALL SELECT 'user_challenges', COUNT(*)::text, 7 FROM user_challenges
    UNION ALL SELECT 'follows', COUNT(*)::text, 8 FROM follows
    UNION ALL SELECT 'posts', COUNT(*)::text, 9 FROM posts
    UNION ALL SELECT 'post_images', COUNT(*)::text, 10 FROM post_images
    UNION ALL SELECT 'likes', COUNT(*)::text, 11 FROM likes
    UNION ALL SELECT 'comments', COUNT(*)::text, 12 FROM comments
) t
ORDER BY sort_order;
EOF

echo ""
echo -e "${YELLOW}Quick Stats:${NC}"
echo -e "  ${BLUE}Top SDG by Completions:${NC}"
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -t -c "SELECT name FROM vw_sdg_summary ORDER BY total_completions DESC LIMIT 1;"

echo -e "  ${BLUE}User Leaderboard Top 3:${NC}"
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -t -c "SELECT username || ' (' || total_points || ' points)' FROM vw_user_leaderboard LIMIT 3;"

echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "  ${BLUE}Query data:      psql $DB_NAME${NC}"
echo -e "  ${BLUE}View leaderboard: SELECT * FROM vw_user_leaderboard LIMIT 10;${NC}"
echo -e "  ${BLUE}View SDG summary: SELECT * FROM vw_sdg_summary;${NC}"
echo ""
