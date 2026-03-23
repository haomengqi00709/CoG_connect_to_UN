#!/bin/bash

# ============================================
# Reload User Challenges
# ============================================
# Reloads user_challenges table after fixing challenge IDs

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

DB_NAME="sdg_dashboard"

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Reloading User Challenges${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Clear user_challenges table
echo -e "${YELLOW}Step 1: Clearing user_challenges table...${NC}"
psql $DB_NAME -c "DELETE FROM user_challenges;"
echo -e "${GREEN}✅ Table cleared${NC}"
echo ""

# Reload user challenges
echo -e "${YELLOW}Step 2: Loading user challenges...${NC}"
psql $DB_NAME -f 07_user_challenges.sql
echo -e "${GREEN}✅ User challenges loaded${NC}"
echo ""

# Verify
echo -e "${YELLOW}Step 3: Verifying data...${NC}"
psql $DB_NAME -c "SELECT COUNT(*) as user_challenges_count FROM user_challenges;"

echo ""
echo -e "${BLUE}================================================${NC}"
echo -e "${GREEN}✅ User challenges reloaded successfully!${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""
echo "Expected count: 35 user challenges"
