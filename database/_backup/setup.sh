#!/bin/bash

# ============================================
# SDG Dashboard Database Setup Script
# ============================================
# Creates database, runs schema, and loads seed data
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
echo -e "${BLUE}SDG Dashboard - Database Setup${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Display configuration
echo -e "${YELLOW}Configuration:${NC}"
echo -e "  Database: ${BLUE}$DB_NAME${NC}"
echo -e "  User:     ${BLUE}$DB_USER${NC}"
echo -e "  Host:     ${BLUE}$DB_HOST${NC}"
echo -e "  Port:     ${BLUE}$DB_PORT${NC}"
echo ""

# Check PostgreSQL
echo -e "${YELLOW}Step 1: Checking PostgreSQL...${NC}"
if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -q; then
    echo -e "${RED}❌ PostgreSQL is not running!${NC}"
    echo -e "${YELLOW}Please start PostgreSQL first:${NC}"
    echo -e "  brew services start postgresql@14"
    echo ""
    echo -e "${YELLOW}If you continue to have connection issues, see:${NC}"
    echo -e "  cat TROUBLESHOOTING.md"
    exit 1
fi
echo -e "${GREEN}✅ PostgreSQL is running${NC}"
echo ""

# Drop existing database if requested
echo -e "${YELLOW}Step 2: Checking database...${NC}"
if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo -e "${YELLOW}⚠️  Database '$DB_NAME' already exists!${NC}"
    read -p "Drop and recreate? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}Dropping database...${NC}"
        dropdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
        echo -e "${GREEN}✅ Database dropped${NC}"
    else
        echo -e "${RED}❌ Aborted. Cannot proceed with existing database.${NC}"
        exit 1
    fi
fi

# Create database
echo -e "${YELLOW}Step 3: Creating database...${NC}"
createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
echo -e "${GREEN}✅ Database '$DB_NAME' created${NC}"
echo ""

# Run schema
echo -e "${YELLOW}Step 4: Creating schema (tables, views, triggers)...${NC}"
if [ ! -f "$SCRIPT_DIR/schema.sql" ]; then
    echo -e "${RED}❌ schema.sql not found!${NC}"
    exit 1
fi
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -f "$SCRIPT_DIR/schema.sql" -q
echo -e "${GREEN}✅ Schema created${NC}"
echo ""

# Load seed data in correct order
echo -e "${YELLOW}Step 5: Loading seed data...${NC}"
echo -e "${BLUE}Loading complete UN framework (169 targets, 251 indicators, 497 challenges, 1531 users)${NC}"
echo ""
SEED_FILES=(
    "01_users.sql"
    "01b_users_extended.sql"
    "01c_users_extended2.sql"
    "02_sdgs.sql"
    "03_targets.sql"              # 169 UN targets (all 17 SDGs)
    "04_indicators.sql"            # 232 UN indicators (complete framework)
    "05_challenges.sql"            # 497 generated challenges from UN targets
    "06_challenge_sdg_mappings.sql" # Challenge-SDG-Target mappings
    "07_user_challenges.sql"
    "07b_user_challenges_extended.sql"
    "08_follows.sql"
    "08b_follows_extended.sql"
    "09_posts.sql"
    "09b_posts_extended.sql"
    "10_post_images.sql"
    "11_likes.sql"
    "11b_likes_extended.sql"
    "12_comments.sql"
)

for seed_file in "${SEED_FILES[@]}"; do
    if [ -f "$SCRIPT_DIR/seeds/$seed_file" ]; then
        echo -e "  Loading ${BLUE}$seed_file${NC}..."
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" -f "$SCRIPT_DIR/seeds/$seed_file" -q
    else
        echo -e "  ${RED}❌ Missing: $seed_file${NC}"
        exit 1
    fi
done
echo -e "${GREEN}✅ Seed data loaded${NC}"
echo ""

# Display summary
echo -e "${YELLOW}Step 6: Database summary...${NC}"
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
    UNION ALL SELECT 'audit_log', COUNT(*)::text, 13 FROM audit_log
    UNION ALL SELECT 'schema_migrations', COUNT(*)::text, 14 FROM schema_migrations
) t
ORDER BY sort_order;
EOF
echo ""

# Display views
echo -e "${YELLOW}Available Views:${NC}"
echo -e "  ${BLUE}vw_sdg_summary${NC}           - SDG statistics and impact"
echo -e "  ${BLUE}vw_challenge_performance${NC} - Challenge completion metrics"
echo -e "  ${BLUE}vw_user_leaderboard${NC}      - User rankings and achievements"
echo -e "  ${BLUE}vw_challenge_multi_sdg${NC}   - Multi-SDG challenge mappings"
echo -e "  ${BLUE}vw_user_feed${NC}             - Social feed with posts and engagement"
echo ""

# Success message
CONNECTION_STRING="postgresql://$DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}✅ Database setup complete!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "Database: ${BLUE}$DB_NAME${NC}"
echo -e "Connection: ${BLUE}$CONNECTION_STRING${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "  1. Update backend/.env:"
echo -e "     ${BLUE}DATABASE_URL=$CONNECTION_STRING${NC}"
echo -e "  2. Connect to database:"
echo -e "     ${BLUE}psql $DB_NAME${NC}"
echo -e "  3. Export to CSV:"
echo -e "     ${BLUE}./export_to_csv.sh${NC}"
echo ""
echo -e "${YELLOW}Useful Queries:${NC}"
echo -e "  ${BLUE}SELECT * FROM vw_user_leaderboard LIMIT 10;${NC}"
echo -e "  ${BLUE}SELECT * FROM vw_sdg_summary ORDER BY total_completions DESC;${NC}"
echo -e "  ${BLUE}SELECT * FROM vw_challenge_performance LIMIT 10;${NC}"
echo ""
