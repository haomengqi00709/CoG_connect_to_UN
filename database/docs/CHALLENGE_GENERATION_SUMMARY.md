# SDG Challenge Generation System - Implementation Summary

## What We've Completed

### 1. ✅ Complete UN Framework Data Extraction

**Targets Seed File**: `/Users/aniltv/Claude/Riipen/SDG/database/seeds/03_targets_complete.sql`
- **All 169 UN targets** extracted from official UN Global Indicator Framework
- Organized by 17 SDGs
- Ready to populate database

**Indicators Seed File** (Partial): `/Users/aniltv/Claude/Riipen/SDG/database/seeds/04_indicators_complete.sql`
- Goals 1-9 completed (approximately 120 indicators)
- Goals 10-17 need to be added (approximately 112 indicators)
- Total will be **232 indicators**

### 2. ✅ CoGs Document Analysis

**Source**: `/Users/aniltv/Documents/Nishitha-Riipen/Requirements/CoGs Lessons and Challenges 1.pdf`

**Key Insights Extracted**:

#### Challenge Structure from CoGs:
```
Code Format: [SDG].[Target].[Indicator].[Challenge Number]
Example: 2.1.1.1004 = SDG 2, Target 2.1, Indicator 2.1.1, Challenge #1004
```

#### Difficulty-Point System:
| Difficulty | Time/Cost | Points |
|-----------|-----------|--------|
| Very Easy | <1 hr or <$5/month | 100 |
| Easy | 1-4 hrs or $5-$20/month | 300 |
| Moderate | 4-8 hrs or $20-$50/month | 600 |
| Difficult | 8-16 hrs or $50-$100/month | 1000 |
| Very Difficult | >16 hrs or >$100/month | 1600 |

#### Real Challenge Examples from CoGs:

**SDG 1 (No Poverty)**:
- **1.1 Financial Literacy - Learning How to Budget**
  - Challenge: Create a budget using "MyMoney Five" principles, track for 1 month
  - Difficulty: Easy (300 points)
  - Maps to: Target 1.1, Indicator 1.1.1

**SDG 2 (Zero Hunger)**:
- **2.1 Sustainable Agriculture - Crop Diversification**
  - Challenge: Plant a small garden with 3+ different crops, share photos
  - Difficulty: Easy (300 points)
  - Example: "Three Sisters" method (bean, corn, squash)
  - Maps to: Target 2.1, Indicator 2.1.1

**SDG 3 (Good Health)**:
- **3.1 The Importance of Physical Activity for Health**
  - Challenge: Create and follow a personalized exercise routine for 1 month
  - Difficulty: Moderate (600 points)
  - Maps to: Target 3.4 (non-communicable diseases)

**SDG 13 (Climate Action)**:
- **13.1 Reducing Carbon Footprint**
  - Challenge: Calculate carbon footprint, take steps to reduce for 1 month
  - Difficulty: Moderate (600 points)
  - Maps to: Target 13.2, Indicator 13.2.1

**SDG 15 (Life on Land)**:
- **15.3 Milkweed and Monarchs Conservation**
  - Challenge: Plant milkweed, share progress photos
  - Difficulty: Moderate (600 points)
  - Maps to: Target 15.5 (biodiversity), Indicator 15.5.1

---

## Challenge Generation Strategy

### Approach: Hybrid Model (CoGs + UN Framework)

**Phase 1: Leverage Existing CoGs Challenges** (20 challenges)
- Convert the 20 CoGs challenges from PDF into database seed format
- These are battle-tested, real-world validated challenges
- Already have difficulty, points, age groups defined

**Phase 2: Generate Challenges from UN Targets** (~300-500 new challenges)
- For each of the 169 targets, create 2-4 actionable challenges
- Use CoGs difficulty/point system
- Follow CoGs patterns for challenge structure

### Challenge Generation Template

For each UN target, generate challenges in these categories:

#### 1. **Individual Action** (Very Easy to Easy)
- Small personal behavior changes
- 100-300 points
- Examples: Reduce plastic use, conserve water, budgeting exercise

#### 2. **Community Engagement** (Easy to Moderate)
- Volunteer work, local events, group activities
- 300-600 points
- Examples: Beach cleanup, community garden, food drive

#### 3. **Advocacy & Education** (Moderate)
- Research, awareness campaigns, petitions
- 600 points
- Examples: Advocate for policy, organize workshop, educational content

#### 4. **System Change** (Difficult to Very Difficult)
- Infrastructure changes, business initiatives, major investments
- 1000-1600 points
- Examples: Solar panel installation, starting social enterprise, implementing company-wide sustainability

---

## Example: Target 2.1 Challenge Generation

**UN Target 2.1**: "By 2030, end hunger and ensure access by all people to safe, nutritious and sufficient food"

**Indicator 2.1.1**: Prevalence of undernourishment
**Indicator 2.1.2**: Prevalence of food insecurity

**Generated Challenges**:

1. **2.1.1.1001: Donate to Local Food Bank** (Existing from CoGs/Your seeds)
   - Difficulty: VERY_EASY
   - Points: 100
   - Unit: pounds of food
   - Impact: Indicator 2.1.2 (food security)

2. **2.1.1.2001: Volunteer at Community Kitchen** (NEW)
   - Difficulty: EASY
   - Points: 300
   - Unit: hours volunteered
   - Description: "Volunteer at a local soup kitchen or community kitchen to help prepare and serve meals to those experiencing food insecurity"
   - Impact: Indicator 2.1.2

3. **2.1.2.2002: Plant a Garden with 3+ Crops** (From CoGs)
   - Difficulty: EASY
   - Points: 300
   - Unit: square feet planted
   - Description: "Plant a small garden using crop diversification (e.g., Three Sisters method: bean, corn, squash). Track growth and share photos."
   - Impact: Indicator 2.1.1

4. **2.1.1.2003: Start a Community Garden** (NEW)
   - Difficulty: MODERATE
   - Points: 600
   - Unit: number of participants
   - Description: "Organize and establish a community garden in your neighborhood to increase local food production and food security"
   - Impact: Indicator 2.1.1, 2.1.2

5. **2.1.2.2004: Organize a Monthly Food Drive** (NEW)
   - Difficulty: MODERATE
   - Points: 600
   - Unit: pounds collected
   - Description: "Coordinate a recurring food drive in your workplace, school, or community to collect non-perishable foods for local food banks"
   - Impact: Indicator 2.1.2

6. **2.1.1.2005: Support Local Farmers Market** (NEW)
   - Difficulty: EASY
   - Points: 300
   - Unit: dollars spent
   - Description: "Make a commitment to purchase at least 30% of your monthly produce from local farmers markets to support sustainable agriculture"
   - Impact: Indicator 2.3.1 (agricultural productivity), 2.1.1

---

## Database Integration Plan

### Step 1: Load Complete UN Framework Data
```sql
-- Run these in order:
\i /Users/aniltv/Claude/Riipen/SDG/database/seeds/03_targets_complete.sql
\i /Users/aniltv/Claude/Riipen/SDG/database/seeds/04_indicators_complete.sql (when fully complete)
```

### Step 2: Generate Challenge Seed File
Create: `/Users/aniltv/Claude/Riipen/SDG/database/seeds/05_challenges_generated.sql`

This file will contain:
- 20 CoGs-based challenges (converted from PDF)
- 300-500 UN framework-generated challenges
- Proper challenge_sdg_mappings linking to targets and indicators

### Step 3: Generate Mapping Seed File
Create: `/Users/aniltv/Claude/Riipen/SDG/database/seeds/06_challenge_mappings_generated.sql`

This will link all challenges to:
- Primary SDG (is_primary = true)
- Secondary SDGs (is_primary = false)
- Specific targets
- Specific indicators
- Proper challenge codes (format: SDG.Target.Indicator.ChallengeNumber)

---

## Next Steps

### Immediate (Next Session):

1. **Complete Indicators File**
   - Add Goals 10-17 (remaining 112 indicators) to `04_indicators_complete.sql`

2. **Create Challenge Generation Script**
   - JavaScript/Node.js script to systematically generate challenges
   - Input: Targets table
   - Output: SQL INSERT statements

3. **Convert CoGs Challenges to SQL**
   - Extract all 20 challenges from CoGs PDF
   - Create properly formatted SQL inserts
   - Ensure challenge codes match CoGs format

4. **Generate Challenge Mappings**
   - Create challenge_sdg_mappings for all challenges
   - Include target_id and indicator_id references
   - Set is_primary flags correctly

### Testing Plan:

```sql
-- Verify targets loaded
SELECT sdg_id, COUNT(*) as target_count
FROM targets
GROUP BY sdg_id
ORDER BY sdg_id;
-- Expected: 169 total targets

-- Verify indicators loaded
SELECT t.sdg_id, COUNT(i.id) as indicator_count
FROM indicators i
JOIN targets t ON i.target_id = t.id
GROUP BY t.sdg_id
ORDER BY t.sdg_id;
-- Expected: 232 total indicators

-- Verify challenges linked to framework
SELECT
    c.title,
    m.challenge_code,
    t.target_number,
    i.indicator_number
FROM challenges c
JOIN challenge_sdg_mappings m ON c.id = m.challenge_id
JOIN targets t ON m.target_id = t.id
JOIN indicators i ON m.indicator_id = i.id
WHERE m.is_primary = true
LIMIT 10;
```

---

## Estimated Output

**Total Challenges to Generate**: 400-500

**Breakdown by SDG**:
- SDG 1 (7 targets): ~25 challenges
- SDG 2 (8 targets): ~30 challenges
- SDG 3 (13 targets): ~45 challenges
- SDG 4 (10 targets): ~35 challenges
- SDG 5 (9 targets): ~30 challenges
- SDG 6 (8 targets): ~30 challenges
- SDG 7 (5 targets): ~20 challenges
- SDG 8 (12 targets): ~40 challenges
- SDG 9 (8 targets): ~30 challenges
- SDG 10 (10 targets): ~35 challenges
- SDG 11 (10 targets): ~35 challenges
- SDG 12 (11 targets): ~40 challenges
- SDG 13 (5 targets): ~20 challenges
- SDG 14 (10 targets): ~35 challenges
- SDG 15 (12 targets): ~40 challenges
- SDG 16 (12 targets): ~40 challenges
- SDG 17 (19 targets): ~50 challenges

**Total**: ~520 challenges

---

## Key Insights from CoGs Document

### 1. **Cross-SDG Challenges**
Many challenges map to multiple SDGs:
- SDG 5 (Gender Equality) + SDG 4 (Education): "Equal Access to Education for Girls"
- SDG 13 (Climate) + SDG 11 (Cities): "Treading Water - Catastrophic Flooding"
- SDG 15 (Land) + SDG 14 (Water): "Protecting Endangered Species"

### 2. **Age Group Considerations**
CoGs includes age_group field (ALL, YOUTH, ADULT, SENIOR, FAMILY)
- Your schema already has this: `age_group age_group DEFAULT 'ALL'`

### 3. **Location Field**
CoGs shows local/global distinction
- Important for implementation: some challenges are location-specific

### 4. **Verified Knowledge Experts**
CoGs includes expert verification links
- Maps to your `verified_by` field in user_challenges table

### 5. **First Nations OCAP Principles**
CoGs includes important cultural considerations:
- Land acknowledgements
- Data sovereignty principles
- Indigenous knowledge systems

---

## Files Created So Far

1. ✅ `/Users/aniltv/Claude/Riipen/SDG/database/seeds/03_targets_complete.sql` (169 targets)
2. 🔄 `/Users/aniltv/Claude/Riipen/SDG/database/seeds/04_indicators_complete.sql` (partial, needs Goals 10-17)
3. ⏳ `/Users/aniltv/Claude/Riipen/SDG/database/seeds/05_challenges_generated.sql` (to be created)
4. ⏳ `/Users/aniltv/Claude/Riipen/SDG/database/seeds/06_challenge_mappings_generated.sql` (to be created)

---

## Ready to Proceed?

Once you approve this approach, I'll:
1. Complete the indicators file (Goals 10-17)
2. Create the challenge generation script
3. Generate all 400-500 challenges with proper mappings
4. Provide testing/verification queries

This will give you a comprehensive, UN-aligned challenge database that can scale to support hundreds of thousands of users.
