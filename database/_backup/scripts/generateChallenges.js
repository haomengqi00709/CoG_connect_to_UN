#!/usr/bin/env node

/**
 * Challenge Generation Script
 * Generates 400-500 challenges from UN targets using CoGs patterns
 * Author: Nishitha Thatha Anil
 *
 * Usage: node generateChallenges.js
 * Outputs:
 *   - 05_challenges_generated.sql (challenge INSERT statements)
 *   - 06_challenge_mappings_generated.sql (challenge_sdg_mappings INSERT statements)
 */

const fs = require('fs');
const path = require('path');

// CoGs difficulty-point system
const DIFFICULTY_SYSTEM = {
  VERY_EASY: { points: 100, time: '<1hr', cost: '<$5/month' },
  EASY: { points: 300, time: '1-4hrs', cost: '$5-$20/month' },
  MEDIUM: { points: 600, time: '4-8hrs', cost: '$20-$50/month' },
  HARD: { points: 1000, time: '8-16hrs', cost: '$50-$100/month' },
  VERY_HARD: { points: 1600, time: '>16hrs', cost: '>$100/month' }
};

// UN Targets data (extracted from 03_targets_complete.sql)
const TARGETS = [
  // Goal 1: No Poverty (7 targets)
  { id: 'target_1_1', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.1', description: 'Eradicate extreme poverty for all people everywhere' },
  { id: 'target_1_2', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.2', description: 'Reduce at least by half the proportion living in poverty' },
  { id: 'target_1_3', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.3', description: 'Implement social protection systems' },
  { id: 'target_1_4', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.4', description: 'Equal rights to economic resources and basic services' },
  { id: 'target_1_5', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.5', description: 'Build resilience to climate and economic shocks' },
  { id: 'target_1_a', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.a', description: 'Mobilize resources to end poverty' },
  { id: 'target_1_b', sdg_id: 'sdg_001_no_poverty', sdg_number: 1, target_number: '1.b', description: 'Create pro-poor policy frameworks' },

  // Goal 2: Zero Hunger (8 targets)
  { id: 'target_2_1', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.1', description: 'End hunger and ensure access to nutritious food' },
  { id: 'target_2_2', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.2', description: 'End all forms of malnutrition' },
  { id: 'target_2_3', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.3', description: 'Double agricultural productivity of small-scale producers' },
  { id: 'target_2_4', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.4', description: 'Ensure sustainable food production systems' },
  { id: 'target_2_5', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.5', description: 'Maintain genetic diversity of seeds and plants' },
  { id: 'target_2_a', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.a', description: 'Increase investment in rural infrastructure' },
  { id: 'target_2_b', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.b', description: 'Correct trade restrictions in agricultural markets' },
  { id: 'target_2_c', sdg_id: 'sdg_002_zero_hunger', sdg_number: 2, target_number: '2.c', description: 'Ensure proper functioning of food markets' },

  // Goal 3: Good Health (13 targets)
  { id: 'target_3_1', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.1', description: 'Reduce maternal mortality' },
  { id: 'target_3_2', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.2', description: 'End preventable deaths of newborns and children' },
  { id: 'target_3_3', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.3', description: 'End epidemics of AIDS, TB, malaria' },
  { id: 'target_3_4', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.4', description: 'Reduce mortality from non-communicable diseases' },
  { id: 'target_3_5', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.5', description: 'Strengthen prevention of substance abuse' },
  { id: 'target_3_6', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.6', description: 'Halve road traffic deaths and injuries' },
  { id: 'target_3_7', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.7', description: 'Ensure universal access to sexual and reproductive health' },
  { id: 'target_3_8', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.8', description: 'Achieve universal health coverage' },
  { id: 'target_3_9', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.9', description: 'Reduce deaths from pollution and contamination' },
  { id: 'target_3_a', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.a', description: 'Strengthen tobacco control' },
  { id: 'target_3_b', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.b', description: 'Support vaccine and medicine development' },
  { id: 'target_3_c', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.c', description: 'Increase health financing and workforce' },
  { id: 'target_3_d', sdg_id: 'sdg_003_good_health', sdg_number: 3, target_number: '3.d', description: 'Strengthen capacity for health risk management' },

  // Goal 4: Quality Education (10 targets)
  { id: 'target_4_1', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.1', description: 'Ensure free primary and secondary education' },
  { id: 'target_4_2', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.2', description: 'Ensure access to quality early childhood development' },
  { id: 'target_4_3', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.3', description: 'Ensure equal access to technical and tertiary education' },
  { id: 'target_4_4', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.4', description: 'Increase youth with relevant skills for employment' },
  { id: 'target_4_5', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.5', description: 'Eliminate gender disparities in education' },
  { id: 'target_4_6', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.6', description: 'Ensure literacy and numeracy for all' },
  { id: 'target_4_7', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.7', description: 'Promote education for sustainable development' },
  { id: 'target_4_a', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.a', description: 'Build and upgrade inclusive education facilities' },
  { id: 'target_4_b', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.b', description: 'Expand scholarships for developing countries' },
  { id: 'target_4_c', sdg_id: 'sdg_004_quality_education', sdg_number: 4, target_number: '4.c', description: 'Increase supply of qualified teachers' },

  // Goal 5: Gender Equality (9 targets)
  { id: 'target_5_1', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.1', description: 'End discrimination against women and girls' },
  { id: 'target_5_2', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.2', description: 'Eliminate violence against women and girls' },
  { id: 'target_5_3', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.3', description: 'Eliminate harmful practices like child marriage' },
  { id: 'target_5_4', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.4', description: 'Recognize and value unpaid care work' },
  { id: 'target_5_5', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.5', description: 'Ensure women participation in leadership' },
  { id: 'target_5_6', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.6', description: 'Universal access to sexual and reproductive health' },
  { id: 'target_5_a', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.a', description: 'Give women equal rights to economic resources' },
  { id: 'target_5_b', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.b', description: 'Enhance use of technology for women empowerment' },
  { id: 'target_5_c', sdg_id: 'sdg_005_gender_equality', sdg_number: 5, target_number: '5.c', description: 'Adopt policies for gender equality' },

  // Goal 6: Clean Water (8 targets)
  { id: 'target_6_1', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.1', description: 'Achieve universal access to safe drinking water' },
  { id: 'target_6_2', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.2', description: 'Achieve access to sanitation and hygiene' },
  { id: 'target_6_3', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.3', description: 'Improve water quality and reduce pollution' },
  { id: 'target_6_4', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.4', description: 'Increase water-use efficiency' },
  { id: 'target_6_5', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.5', description: 'Implement integrated water resources management' },
  { id: 'target_6_6', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.6', description: 'Protect water-related ecosystems' },
  { id: 'target_6_a', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.a', description: 'Expand water and sanitation support' },
  { id: 'target_6_b', sdg_id: 'sdg_006_clean_water', sdg_number: 6, target_number: '6.b', description: 'Support local community water management' },

  // Goal 7: Affordable Energy (5 targets)
  { id: 'target_7_1', sdg_id: 'sdg_007_affordable_energy', sdg_number: 7, target_number: '7.1', description: 'Ensure universal access to modern energy' },
  { id: 'target_7_2', sdg_id: 'sdg_007_affordable_energy', sdg_number: 7, target_number: '7.2', description: 'Increase share of renewable energy' },
  { id: 'target_7_3', sdg_id: 'sdg_007_affordable_energy', sdg_number: 7, target_number: '7.3', description: 'Double improvement in energy efficiency' },
  { id: 'target_7_a', sdg_id: 'sdg_007_affordable_energy', sdg_number: 7, target_number: '7.a', description: 'Enhance international cooperation on clean energy' },
  { id: 'target_7_b', sdg_id: 'sdg_007_affordable_energy', sdg_number: 7, target_number: '7.b', description: 'Expand infrastructure for sustainable energy' },

  // Goal 8: Decent Work (12 targets)
  { id: 'target_8_1', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.1', description: 'Sustain economic growth per capita' },
  { id: 'target_8_2', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.2', description: 'Achieve higher economic productivity' },
  { id: 'target_8_3', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.3', description: 'Promote job creation and entrepreneurship' },
  { id: 'target_8_4', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.4', description: 'Improve resource efficiency in production' },
  { id: 'target_8_5', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.5', description: 'Achieve full employment and decent work' },
  { id: 'target_8_6', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.6', description: 'Reduce youth not in employment or education' },
  { id: 'target_8_7', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.7', description: 'Eradicate forced labor and child labor' },
  { id: 'target_8_8', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.8', description: 'Protect labor rights and safe working environments' },
  { id: 'target_8_9', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.9', description: 'Promote sustainable tourism' },
  { id: 'target_8_10', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.10', description: 'Strengthen capacity of financial institutions' },
  { id: 'target_8_a', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.a', description: 'Increase Aid for Trade support' },
  { id: 'target_8_b', sdg_id: 'sdg_008_decent_work', sdg_number: 8, target_number: '8.b', description: 'Develop global youth employment strategy' },

  // Goal 9: Industry, Innovation, Infrastructure (8 targets)
  { id: 'target_9_1', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.1', description: 'Develop quality sustainable infrastructure' },
  { id: 'target_9_2', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.2', description: 'Promote inclusive sustainable industrialization' },
  { id: 'target_9_3', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.3', description: 'Increase access to financial services for enterprises' },
  { id: 'target_9_4', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.4', description: 'Upgrade infrastructure for sustainability' },
  { id: 'target_9_5', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.5', description: 'Enhance scientific research and innovation' },
  { id: 'target_9_a', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.a', description: 'Facilitate infrastructure development in developing countries' },
  { id: 'target_9_b', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.b', description: 'Support domestic technology development' },
  { id: 'target_9_c', sdg_id: 'sdg_009_industry_innovation', sdg_number: 9, target_number: '9.c', description: 'Increase access to ICT and Internet' },

  // Goal 10: Reduced Inequalities (10 targets)
  { id: 'target_10_1', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.1', description: 'Achieve income growth for bottom 40%' },
  { id: 'target_10_2', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.2', description: 'Promote social, economic, political inclusion' },
  { id: 'target_10_3', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.3', description: 'Ensure equal opportunity and reduce inequalities' },
  { id: 'target_10_4', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.4', description: 'Adopt policies for greater equality' },
  { id: 'target_10_5', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.5', description: 'Improve regulation of financial markets' },
  { id: 'target_10_6', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.6', description: 'Ensure voice for developing countries in institutions' },
  { id: 'target_10_7', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.7', description: 'Facilitate safe and responsible migration' },
  { id: 'target_10_a', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.a', description: 'Implement special treatment for developing countries' },
  { id: 'target_10_b', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.b', description: 'Encourage development assistance flows' },
  { id: 'target_10_c', sdg_id: 'sdg_010_reduced_inequalities', sdg_number: 10, target_number: '10.c', description: 'Reduce remittance transaction costs' },

  // Goal 11: Sustainable Cities (10 targets)
  { id: 'target_11_1', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.1', description: 'Ensure access to adequate housing' },
  { id: 'target_11_2', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.2', description: 'Provide access to sustainable transport' },
  { id: 'target_11_3', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.3', description: 'Enhance sustainable urbanization' },
  { id: 'target_11_4', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.4', description: 'Protect cultural and natural heritage' },
  { id: 'target_11_5', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.5', description: 'Reduce deaths from disasters' },
  { id: 'target_11_6', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.6', description: 'Reduce environmental impact of cities' },
  { id: 'target_11_7', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.7', description: 'Provide access to green public spaces' },
  { id: 'target_11_a', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.a', description: 'Support urban-rural development planning' },
  { id: 'target_11_b', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.b', description: 'Increase integrated climate policies' },
  { id: 'target_11_c', sdg_id: 'sdg_011_sustainable_cities', sdg_number: 11, target_number: '11.c', description: 'Support sustainable building in LDCs' },

  // Goal 12: Responsible Consumption (11 targets)
  { id: 'target_12_1', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.1', description: 'Implement sustainable consumption patterns' },
  { id: 'target_12_2', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.2', description: 'Achieve sustainable management of resources' },
  { id: 'target_12_3', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.3', description: 'Halve per capita food waste' },
  { id: 'target_12_4', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.4', description: 'Achieve sound management of chemicals' },
  { id: 'target_12_5', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.5', description: 'Reduce waste generation' },
  { id: 'target_12_6', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.6', description: 'Encourage sustainable practices in companies' },
  { id: 'target_12_7', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.7', description: 'Promote sustainable public procurement' },
  { id: 'target_12_8', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.8', description: 'Ensure awareness for sustainable development' },
  { id: 'target_12_a', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.a', description: 'Support developing countries capacity' },
  { id: 'target_12_b', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.b', description: 'Develop sustainable tourism monitoring' },
  { id: 'target_12_c', sdg_id: 'sdg_012_responsible_consumption', sdg_number: 12, target_number: '12.c', description: 'Rationalize fossil-fuel subsidies' },

  // Goal 13: Climate Action (5 targets)
  { id: 'target_13_1', sdg_id: 'sdg_013_climate_action', sdg_number: 13, target_number: '13.1', description: 'Strengthen resilience to climate hazards' },
  { id: 'target_13_2', sdg_id: 'sdg_013_climate_action', sdg_number: 13, target_number: '13.2', description: 'Integrate climate measures into policies' },
  { id: 'target_13_3', sdg_id: 'sdg_013_climate_action', sdg_number: 13, target_number: '13.3', description: 'Improve education on climate change' },
  { id: 'target_13_a', sdg_id: 'sdg_013_climate_action', sdg_number: 13, target_number: '13.a', description: 'Mobilize $100 billion for climate action' },
  { id: 'target_13_b', sdg_id: 'sdg_013_climate_action', sdg_number: 13, target_number: '13.b', description: 'Promote climate planning in LDCs' },

  // Goal 14: Life Below Water (10 targets)
  { id: 'target_14_1', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.1', description: 'Reduce marine pollution' },
  { id: 'target_14_2', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.2', description: 'Protect marine and coastal ecosystems' },
  { id: 'target_14_3', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.3', description: 'Minimize ocean acidification impacts' },
  { id: 'target_14_4', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.4', description: 'End overfishing and destructive practices' },
  { id: 'target_14_5', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.5', description: 'Conserve coastal and marine areas' },
  { id: 'target_14_6', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.6', description: 'Prohibit harmful fisheries subsidies' },
  { id: 'target_14_7', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.7', description: 'Increase economic benefits from marine resources' },
  { id: 'target_14_a', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.a', description: 'Increase scientific knowledge of oceans' },
  { id: 'target_14_b', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.b', description: 'Provide access for small-scale fishers' },
  { id: 'target_14_c', sdg_id: 'sdg_014_life_below_water', sdg_number: 14, target_number: '14.c', description: 'Implement international ocean law' },

  // Goal 15: Life on Land (12 targets)
  { id: 'target_15_1', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.1', description: 'Conserve terrestrial ecosystems' },
  { id: 'target_15_2', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.2', description: 'Promote sustainable forest management' },
  { id: 'target_15_3', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.3', description: 'Combat desertification' },
  { id: 'target_15_4', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.4', description: 'Conserve mountain ecosystems' },
  { id: 'target_15_5', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.5', description: 'Reduce habitat degradation and biodiversity loss' },
  { id: 'target_15_6', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.6', description: 'Promote sharing of genetic resources benefits' },
  { id: 'target_15_7', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.7', description: 'End poaching and trafficking of species' },
  { id: 'target_15_8', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.8', description: 'Prevent invasive alien species' },
  { id: 'target_15_9', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.9', description: 'Integrate ecosystem values into planning' },
  { id: 'target_15_a', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.a', description: 'Mobilize resources for biodiversity' },
  { id: 'target_15_b', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.b', description: 'Finance sustainable forest management' },
  { id: 'target_15_c', sdg_id: 'sdg_015_life_on_land', sdg_number: 15, target_number: '15.c', description: 'Support efforts to combat poaching' },

  // Goal 16: Peace, Justice (12 targets)
  { id: 'target_16_1', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.1', description: 'Reduce violence and death rates' },
  { id: 'target_16_2', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.2', description: 'End violence against children' },
  { id: 'target_16_3', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.3', description: 'Promote rule of law and access to justice' },
  { id: 'target_16_4', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.4', description: 'Reduce illicit financial and arms flows' },
  { id: 'target_16_5', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.5', description: 'Reduce corruption and bribery' },
  { id: 'target_16_6', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.6', description: 'Develop effective transparent institutions' },
  { id: 'target_16_7', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.7', description: 'Ensure inclusive decision-making' },
  { id: 'target_16_8', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.8', description: 'Strengthen participation in global governance' },
  { id: 'target_16_9', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.9', description: 'Provide legal identity for all' },
  { id: 'target_16_10', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.10', description: 'Ensure public access to information' },
  { id: 'target_16_a', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.a', description: 'Strengthen institutions to prevent violence' },
  { id: 'target_16_b', sdg_id: 'sdg_016_peace_justice', sdg_number: 16, target_number: '16.b', description: 'Promote non-discriminatory laws' },

  // Goal 17: Partnerships (19 targets)
  { id: 'target_17_1', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.1', description: 'Strengthen domestic resource mobilization' },
  { id: 'target_17_2', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.2', description: 'Implement development assistance commitments' },
  { id: 'target_17_3', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.3', description: 'Mobilize financial resources for developing countries' },
  { id: 'target_17_4', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.4', description: 'Assist with debt sustainability' },
  { id: 'target_17_5', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.5', description: 'Adopt investment promotion regimes' },
  { id: 'target_17_6', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.6', description: 'Enhance cooperation on technology' },
  { id: 'target_17_7', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.7', description: 'Promote transfer of environmentally sound technologies' },
  { id: 'target_17_8', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.8', description: 'Operationalize technology bank' },
  { id: 'target_17_9', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.9', description: 'Enhance capacity-building support' },
  { id: 'target_17_10', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.10', description: 'Promote universal trading system' },
  { id: 'target_17_11', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.11', description: 'Increase exports of developing countries' },
  { id: 'target_17_12', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.12', description: 'Realize duty-free market access for LDCs' },
  { id: 'target_17_13', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.13', description: 'Enhance global macroeconomic stability' },
  { id: 'target_17_14', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.14', description: 'Enhance policy coherence' },
  { id: 'target_17_15', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.15', description: 'Respect policy space for development' },
  { id: 'target_17_16', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.16', description: 'Enhance Global Partnership' },
  { id: 'target_17_17', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.17', description: 'Encourage effective partnerships' },
  { id: 'target_17_18', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.18', description: 'Enhance capacity-building for data' },
  { id: 'target_17_19', sdg_id: 'sdg_017_partnerships', sdg_number: 17, target_number: '17.19', description: 'Develop measurements of progress' }
];

// Challenge templates based on CoGs patterns
const CHALLENGE_TEMPLATES = {
  individual: [
    {
      pattern: 'Track and reduce your {resource} consumption for 30 days',
      difficulty: 'EASY',
      unit: 'days tracked',
      age_group: 'ALL'
    },
    {
      pattern: 'Learn about {topic} through online course or workshop',
      difficulty: 'EASY',
      unit: 'hours completed',
      age_group: 'ADULT'
    },
    {
      pattern: 'Calculate your {metric} footprint and take steps to reduce it',
      difficulty: 'MEDIUM',
      unit: 'percentage reduced',
      age_group: 'ALL'
    },
    {
      pattern: 'Create and share educational content about {topic}',
      difficulty: 'MEDIUM',
      unit: 'posts created',
      age_group: 'ALL'
    }
  ],
  community: [
    {
      pattern: 'Organize a {activity} event in your community',
      difficulty: 'MEDIUM',
      unit: 'participants',
      age_group: 'ALL'
    },
    {
      pattern: 'Volunteer at local {organization} for {duration}',
      difficulty: 'EASY',
      unit: 'hours volunteered',
      age_group: 'ADULT'
    },
    {
      pattern: 'Start a community {initiative} group',
      difficulty: 'HARD',
      unit: 'members recruited',
      age_group: 'ADULT'
    },
    {
      pattern: 'Participate in {cause} awareness campaign',
      difficulty: 'EASY',
      unit: 'actions completed',
      age_group: 'ALL'
    }
  ],
  systemic: [
    {
      pattern: 'Advocate for policy change on {issue}',
      difficulty: 'HARD',
      unit: 'signatures collected',
      age_group: 'ADULT'
    },
    {
      pattern: 'Install or upgrade to {technology} at home/business',
      difficulty: 'VERY_HARD',
      unit: 'installation completed',
      age_group: 'ADULT'
    },
    {
      pattern: 'Start social enterprise focused on {cause}',
      difficulty: 'VERY_HARD',
      unit: 'business plan completed',
      age_group: 'ADULT'
    }
  ]
};

// Generate challenges for a given target
function generateChallengesForTarget(target) {
  const challenges = [];
  const baseCode = target.target_number.replace('.', '_');
  let challengeCounter = 1001;

  // Generate 2-4 challenges per target
  const numChallenges = Math.floor(Math.random() * 3) + 2; // 2-4 challenges

  for (let i = 0; i < numChallenges; i++) {
    // Select template category based on index
    const categories = ['individual', 'community', 'systemic'];
    const categoryIndex = i % categories.length;
    const category = categories[categoryIndex];
    const templates = CHALLENGE_TEMPLATES[category];
    const template = templates[Math.floor(Math.random() * templates.length)];

    const challengeId = `challenge_${target.sdg_number}_${baseCode}_${challengeCounter}`;
    const challengeCode = `${target.sdg_number}.${target.target_number}.${challengeCounter}`;

    challenges.push({
      id: challengeId,
      target_id: target.id,
      sdg_id: target.sdg_id,
      sdg_number: target.sdg_number,
      target_number: target.target_number,
      challenge_code: challengeCode,
      title: generateTitle(target, template, i),
      description: generateDescription(target, template),
      difficulty: template.difficulty,
      points: DIFFICULTY_SYSTEM[template.difficulty].points,
      unit: template.unit,
      age_group: template.age_group,
      is_repeatable: category === 'individual',
      category: category.toUpperCase()
    });

    challengeCounter++;
  }

  return challenges;
}

function generateTitle(target, template, index) {
  const titles = {
    0: `Individual Action: ${target.description.substring(0, 50)}`,
    1: `Community Initiative: ${target.description.substring(0, 45)}`,
    2: `System Change: ${target.description.substring(0, 50)}`,
    3: `Education & Awareness: ${target.description.substring(0, 40)}`
  };
  return titles[index] || `Challenge: ${target.description.substring(0, 50)}`;
}

function generateDescription(target, template) {
  return `This challenge contributes to: ${target.description}. ` +
         `Time commitment: ${DIFFICULTY_SYSTEM[template.difficulty].time}. ` +
         `Estimated cost: ${DIFFICULTY_SYSTEM[template.difficulty].cost}.`;
}

// Generate SQL for challenges
function generateChallengeSQL(challenges) {
  let sql = `-- ============================================
-- Generated Challenges (${challenges.length} total)
-- Generated: ${new Date().toISOString()}
-- ============================================

INSERT INTO challenges (
  id, title, description, difficulty, points, unit,
  age_group, is_repeatable, estimated_cost, created_at
) VALUES\n`;

  const values = challenges.map((c, idx) => {
    const isLast = idx === challenges.length - 1;
    const estimatedCost = c.difficulty === 'VERY_EASY' ? 5 :
                         c.difficulty === 'EASY' ? 15 :
                         c.difficulty === 'MEDIUM' ? 35 :
                         c.difficulty === 'HARD' ? 75 : 150;

    return `('${c.id}', '${escapeSql(c.title)}', '${escapeSql(c.description)}', '${c.difficulty}', ${c.points}, '${c.unit}', '${c.age_group}', ${c.is_repeatable}, ${estimatedCost}, NOW())${isLast ? ';' : ','}`;
  }).join('\n');

  sql += values;
  sql += '\n\nON CONFLICT (id) DO NOTHING;\n';

  return sql;
}

// Generate SQL for challenge mappings
function generateMappingSQL(challenges) {
  let sql = `-- ============================================
-- Generated Challenge Mappings (${challenges.length} mappings)
-- Generated: ${new Date().toISOString()}
-- ============================================

INSERT INTO challenge_sdg_mappings (
  id, challenge_id, sdg_id, target_id, is_primary, challenge_code, created_at
) VALUES\n`;

  const values = challenges.map((c, idx) => {
    const isLast = idx === challenges.length - 1;
    const mappingId = `mapping_${c.id}`;

    return `('${mappingId}', '${c.id}', '${c.sdg_id}', '${c.target_id}', true, '${c.challenge_code}', NOW())${isLast ? ';' : ','}`;
  }).join('\n');

  sql += values;
  sql += '\n\nON CONFLICT (id) DO NOTHING;\n';

  return sql;
}

function escapeSql(str) {
  return str.replace(/'/g, "''");
}

// Main execution
function main() {
  console.log('🎯 Starting Challenge Generation...\n');

  // Generate challenges for all targets
  const allChallenges = [];
  TARGETS.forEach(target => {
    const challenges = generateChallengesForTarget(target);
    allChallenges.push(...challenges);
    console.log(`✓ Generated ${challenges.length} challenges for Target ${target.target_number}`);
  });

  console.log(`\n📊 Total challenges generated: ${allChallenges.length}\n`);

  // Generate SQL files
  const challengeSQL = generateChallengeSQL(allChallenges);
  const mappingSQL = generateMappingSQL(allChallenges);

  // Write to files
  const seedsDir = path.join(__dirname, '..', 'seeds');
  const challengeFile = path.join(seedsDir, '05_challenges_generated.sql');
  const mappingFile = path.join(seedsDir, '06_challenge_mappings_generated.sql');

  fs.writeFileSync(challengeFile, challengeSQL);
  fs.writeFileSync(mappingFile, mappingSQL);

  console.log(`✅ Challenge SQL written to: ${challengeFile}`);
  console.log(`✅ Mapping SQL written to: ${mappingFile}`);
  console.log('\n🎉 Challenge generation complete!\n');

  // Print statistics
  const stats = {
    VERY_EASY: allChallenges.filter(c => c.difficulty === 'VERY_EASY').length,
    EASY: allChallenges.filter(c => c.difficulty === 'EASY').length,
    MEDIUM: allChallenges.filter(c => c.difficulty === 'MEDIUM').length,
    HARD: allChallenges.filter(c => c.difficulty === 'HARD').length,
    VERY_HARD: allChallenges.filter(c => c.difficulty === 'VERY_HARD').length
  };

  console.log('📈 Difficulty Distribution:');
  Object.entries(stats).forEach(([difficulty, count]) => {
    console.log(`   ${difficulty}: ${count} challenges`);
  });
}

// Run the script
main();
