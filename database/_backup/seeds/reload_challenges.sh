#!/bin/bash

# ============================================
# Reload Challenge Data
# ============================================
# This script reloads the challenges, mappings, and user_challenges
# after fixing the SQL syntax errors

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

DB_NAME="sdg_dashboard"

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Reloading Challenge Data${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Step 1: Clear existing challenge data
echo -e "${YELLOW}Step 1: Clearing challenge tables...${NC}"
psql $DB_NAME << EOF
DELETE FROM user_challenges;
DELETE FROM challenge_sdg_mappings;
DELETE FROM challenges;
EOF
echo -e "${GREEN}✅ Tables cleared${NC}"
echo ""

# Step 2: Reload challenges
echo -e "${YELLOW}Step 2: Loading challenges...${NC}"
psql $DB_NAME -f 05_challenges.sql
echo -e "${GREEN}✅ Challenges loaded${NC}"
echo ""

# Step 3: Reload challenge mappings
echo -e "${YELLOW}Step 3: Loading challenge-SDG mappings...${NC}"
psql $DB_NAME -f 06_challenge_sdg_mappings.sql
echo -e "${GREEN}✅ Challenge mappings loaded${NC}"
echo ""

# Step 4: Reload user challenges
echo -e "${YELLOW}Step 4: Loading user challenges...${NC}"
psql $DB_NAME -f 07_user_challenges.sql
echo -e "${GREEN}✅ User challenges loaded${NC}"
echo ""

# Step 5: Verify
echo -e "${YELLOW}Step 5: Verifying data...${NC}"
psql $DB_NAME << EOF
SELECT
  'challenges' as table_name,
  COUNT(*) as records
FROM challenges
UNION ALL
SELECT
  'challenge_sdg_mappings',
  COUNT(*)
FROM challenge_sdg_mappings
UNION ALL
SELECT
  'user_challenges',
  COUNT(*)
FROM user_challenges;
EOF

echo ""
echo -e "${BLUE}================================================${NC}"
echo -e "${GREEN}✅ Challenge data reloaded successfully!${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""
echo "Expected counts:"
echo "  challenges:               497"
echo "  challenge_sdg_mappings:   497"
echo "  user_challenges:          35"
