-- ============================================
-- Seed Data: Posts
-- Author: Nishitha Thatha Anil
-- ============================================
-- User posts with SDG tagging and challenge posts
-- Mix of public/private, challenge/general posts
-- ============================================

INSERT INTO posts (id, user_id, sdg_id, caption, visibility, is_challenge_post, challenge_id, created_at, updated_at) VALUES

-- ============================================
-- Nishitha Anil's posts (top contributor — 10 posts, earliest dates)
-- ============================================
('post_n01', 'user_nishitha_anil_000', 'sdg_013_climate_action', 'Just led a city-wide tree planting drive across 10 parks in Bangalore, with 200+ volunteers planting 50 trees over 2 weekends! This is what collective action looks like. The data shows every urban tree reduces ambient temperature by up to 8°C. #SDG13 #ClimateAction #Bangalore', 'PUBLIC', true, 'challenge_13_13_1_1001', '2023-11-10 11:00:00', '2023-11-10 11:00:00'),

('post_n02', 'user_nishitha_anil_000', 'sdg_004_quality_education', 'Completed our SDG awareness programme across 5 schools in Bangalore — 500 students reached! We developed a full curriculum and trained teachers. Education is the most powerful tool for lasting change. Resources will be shared openly on the platform. #SDG4 #Education', 'PUBLIC', true, 'challenge_4_4_1_1001', '2023-11-20 15:00:00', '2023-11-20 15:00:00'),

('post_n03', 'user_nishitha_anil_000', 'sdg_007_affordable_energy', 'Solar now powers 3 community buildings in our neighbourhood! 22kW installed in partnership with local government. Renewable energy should be a right, not a privilege. Subsidy navigation guide coming soon for those interested in doing the same. #SDG7 #SolarEnergy', 'PUBLIC', true, 'challenge_7_7_1_1001', '2023-12-05 16:00:00', '2023-12-05 16:00:00'),

('post_n04', 'user_nishitha_anil_000', 'sdg_006_clean_water', 'Distributed 30 clean water filters to underserved households across two neighbourhoods, and trained every resident on maintenance. Clean water access is non-negotiable. We need systemic solutions, but immediate action saves lives today. #SDG6 #WaterAccess', 'PUBLIC', true, 'challenge_6_6_1_1001', '2023-12-15 12:00:00', '2023-12-15 12:00:00'),

('post_n05', 'user_nishitha_anil_000', 'sdg_002_zero_hunger', 'Our food drive collected 500kg for local shelters — thank you to 15 restaurants and 3 supermarkets who partnered with us! Food waste and food insecurity exist side by side. Connecting surplus to need is one of the simplest and highest-impact things we can do. #SDG2 #ZeroHunger', 'PUBLIC', true, 'challenge_2_2_1_1001', '2024-01-08 17:00:00', '2024-01-08 17:00:00'),

('post_n06', 'user_nishitha_anil_000', 'sdg_003_good_health', 'Free health screening camp done — 800 people screened in a single day with 12 medical volunteers. Early detection saves lives. If you are an organisation in India wanting to replicate this model, reach out — I will share everything we learned. #SDG3 #HealthForAll', 'PUBLIC', true, 'challenge_3_3_1_1001', '2024-01-18 15:00:00', '2024-01-18 15:00:00'),

('post_n07', 'user_nishitha_anil_000', 'sdg_010_reduced_inequalities', '30 graduates from our free coding bootcamp for underprivileged youth have now been placed in tech jobs. 120 volunteer hours, zero cost to students. Inequality is not inevitable — it is a design choice. We can design differently. #SDG10 #TechForGood', 'PUBLIC', true, 'challenge_10_10_1_1001', '2024-01-28 13:00:00', '2024-01-28 13:00:00'),

('post_n08', 'user_nishitha_anil_000', 'sdg_011_sustainable_cities', 'After 4 council meetings and months of advocacy, Bangalore has a new 2km dedicated cycle lane! Policy change is slow but it is possible when communities speak consistently. Urban mobility is a climate issue and a health issue. #SDG11 #SustainableCities', 'PUBLIC', true, 'challenge_11_11_1_1001', '2024-02-05 11:00:00', '2024-02-05 11:00:00'),

('post_n09', 'user_nishitha_anil_000', 'sdg_017_partnerships', '12 cross-sector SDG partnerships formalised — NGOs, startups, and government bodies working together on shared goals. The SDGs cannot be achieved in silos. If you are a Bangalore-based organisation wanting to collaborate, this platform is our coordination layer. #SDG17 #Partnerships', 'PUBLIC', true, 'challenge_17_17_1_1001', '2024-02-10 14:00:00', '2024-02-10 14:00:00'),

('post_n10', 'user_nishitha_anil_000', 'sdg_015_life_on_land', '3.5 hectares of wetland restored with 60 volunteers and 400 native plants. Wetlands filter water, sequester carbon, and support biodiversity — yet 35% have been lost since 1970. Restoring what we have damaged is not optional. It is urgent. #SDG15 #Conservation', 'PUBLIC', true, 'challenge_15_15_1_1001', '2024-02-16 16:00:00', '2024-02-16 16:00:00'),

-- Challenge completion posts
('post_001', 'user_john_smith_001', 'sdg_013_climate_action', 'Just planted 5 beautiful Douglas Fir trees in our local park! 🌲 Every tree makes a difference in fighting climate change. #ClimateAction #SDG13', 'PUBLIC', true, 'challenge_13_13_1_1001', '2024-01-15 15:00:00', '2024-01-15 15:00:00'),

('post_002', 'user_sarah_johnson_002', 'sdg_004_quality_education', 'Completed my 8-week SDG curriculum with 150 amazing students! They created their own sustainability projects and I''m so proud of their creativity and commitment. Education is key to achieving all SDGs! 📚 #SDG4 #QualityEducation', 'PUBLIC', true, 'challenge_4_4_1_1001', '2024-02-14 18:00:00', '2024-02-14 18:00:00'),

('post_003', 'user_michael_chen_003', 'sdg_007_affordable_energy', 'Our office is now powered by the sun! ☀️ Installed an 8.5kW solar system that will generate 12,000 kWh annually. Clean energy is the future. #SDG7 #RenewableEnergy', 'PUBLIC', true, 'challenge_7_7_1_1001', '2024-02-05 15:00:00', '2024-02-05 15:00:00'),

('post_004', 'user_dr_emily_green_004', 'sdg_015_life_on_land', 'Incredible day restoring 1.5 hectares of wetland habitat with 25 dedicated volunteers! 🌿 This work is critical for biodiversity and ecosystem health. Thank you to everyone who came out! #SDG15 #Conservation', 'PUBLIC', true, 'challenge_15_15_1_1001', '2024-02-13 19:00:00', '2024-02-13 19:00:00'),

('post_005', 'user_maria_garcia_006', 'sdg_011_sustainable_cities', 'Community clean-up day was a huge success! 35 people came together and we collected 85kg of waste from our local beach and park. Proud of our community! 🧹 #SDG11 #CommunityAction', 'PUBLIC', true, 'challenge_11_11_1_1001', '2024-02-03 18:00:00', '2024-02-03 18:00:00'),

('post_006', 'user_alex_wilson_007', 'sdg_012_responsible_consumption', 'Organized my first fashion swap event! 42 items found new homes and we prevented so much textile waste. Sustainable fashion is possible! 👗 #SDG12 #SustainableFashion', 'PUBLIC', true, 'challenge_12_12_1_1001', '2024-02-09 17:00:00', '2024-02-09 17:00:00'),

('post_007', 'user_olivia_taylor_010', 'sdg_006_clean_water', 'Completed water quality testing at 5 coastal sites today. The data has been shared with local authorities - monitoring our water is crucial for ecosystem health. 💧 #SDG6 #WaterQuality', 'PUBLIC', true, 'challenge_6_6_1_1001', '2024-02-12 16:00:00', '2024-02-12 16:00:00'),

('post_008', 'user_daniel_lee_013', 'sdg_007_affordable_energy', 'My home is now solar-powered! 6kW system installed and already seeing the difference on our energy bills. Investing in clean energy feels amazing! ☀️ #SDG7 #SolarPower', 'PUBLIC', true, 'challenge_7_7_1_1001', '2024-02-02 17:00:00', '2024-02-02 17:00:00'),

('post_009', 'user_william_garcia_015', 'sdg_002_zero_hunger', 'Our community garden is thriving! 15 plots growing fresh vegetables for local families. Food security starts at home. 🥬 #SDG2 #ZeroHunger #CommunityGarden', 'PUBLIC', true, 'challenge_2_2_1_1001', '2024-02-08 18:00:00', '2024-02-08 18:00:00'),

('post_010', 'user_noah_white_017', 'sdg_012_responsible_consumption', 'Day 1 of plant-based eating complete! 🌱 It''s easier than I thought and I''ve discovered so many new recipes. Small changes add up! #SDG12 #PlantBased', 'PUBLIC', true, 'challenge_12_12_1_1001', '2024-02-14 21:00:00', '2024-02-14 21:00:00'),

-- General SDG-related posts (not challenge posts)
('post_011', 'user_dr_emily_green_004', 'sdg_013_climate_action', 'The science is clear: we must act NOW on climate change. Every fraction of a degree matters. What are you doing to reduce your carbon footprint? #ClimateAction #SDG13', 'PUBLIC', false, NULL, '2024-01-18 10:00:00', '2024-01-18 10:00:00'),

('post_012', 'user_prof_david_brown_005', 'sdg_017_partnerships', 'Partnerships are the foundation of achieving all SDGs. No single entity can solve these global challenges alone. Collaboration is key! 🤝 #SDG17 #Partnerships', 'PUBLIC', false, NULL, '2024-01-20 14:00:00', '2024-01-20 14:00:00'),

('post_013', 'user_sarah_johnson_002', 'sdg_004_quality_education', 'Education transforms lives and communities. When we invest in education, we invest in a sustainable future for all. #SDG4 #Education', 'PUBLIC', false, NULL, '2024-01-25 11:00:00', '2024-01-25 11:00:00'),

('post_014', 'user_michael_chen_003', 'sdg_009_innovation', 'Innovation isn''t just about technology - it''s about finding creative solutions to sustainability challenges. What innovative ideas are you working on? #SDG9 #Innovation', 'PUBLIC', false, NULL, '2024-01-28 16:00:00', '2024-01-28 16:00:00'),

('post_015', 'user_sophia_martinez_012', 'sdg_011_sustainable_cities', 'Designing sustainable cities isn''t just about buildings - it''s about creating livable, equitable spaces for everyone. Urban planning matters! 🏙️ #SDG11 #SustainableCities', 'PUBLIC', false, NULL, '2024-01-30 13:00:00', '2024-01-30 13:00:00'),

('post_016', 'user_isabella_scott_020', 'sdg_007_affordable_energy', 'Renewable energy isn''t the future - it''s the present. Solar, wind, and hydro are already outcompeting fossil fuels in many markets. #SDG7 #CleanEnergy', 'PUBLIC', false, NULL, '2024-02-01 10:00:00', '2024-02-01 10:00:00'),

('post_017', 'user_ava_thomas_016', 'sdg_001_no_poverty', 'Poverty isn''t just about money - it''s about lack of opportunity, education, healthcare. We need holistic solutions. #SDG1 #NoPoverty', 'PUBLIC', false, NULL, '2024-02-03 15:00:00', '2024-02-03 15:00:00'),

('post_018', 'user_ryan_anderson_011', 'sdg_003_good_health', 'Good health starts with daily choices. Movement, nutrition, sleep - all interconnected. Let''s prioritize well-being! 💪 #SDG3 #HealthAndWellbeing', 'PUBLIC', false, NULL, '2024-02-05 09:00:00', '2024-02-05 09:00:00'),

('post_019', 'user_ethan_hill_019', 'sdg_006_clean_water', 'Water is life. Yet billions lack access to clean water. Conservation and innovation are both needed. #SDG6 #WaterIsLife', 'PUBLIC', false, NULL, '2024-02-06 14:00:00', '2024-02-06 14:00:00'),

('post_020', 'user_charlotte_adams_022', 'sdg_008_decent_work', 'Decent work means fair wages, safe conditions, and opportunities for growth. Everyone deserves this! #SDG8 #DecentWork', 'PUBLIC', false, NULL, '2024-02-08 11:00:00', '2024-02-08 11:00:00'),

-- More challenge posts
('post_021', 'user_ethan_hill_019', 'sdg_006_clean_water', 'Built my rainwater harvesting system! 500L capacity means less municipal water use and a more resilient water supply. 💧 #SDG6 #WaterConservation', 'PUBLIC', true, 'challenge_6_6_1_1001', '2024-02-07 16:00:00', '2024-02-07 16:00:00'),

('post_022', 'user_dr_emily_green_004', 'sdg_007_affordable_energy', 'Wrapped up our renewable energy awareness campaign! Reached over 2,500 people across 5 community centers. Education leads to action! 📊 #SDG7', 'PUBLIC', true, 'challenge_7_7_1_1001', '2024-02-08 17:00:00', '2024-02-08 17:00:00'),

('post_023', 'user_charlotte_adams_022', 'sdg_010_reduced_inequalities', 'Completed 20 hours of volunteering at the job training center. Helping others access opportunities is so rewarding! #SDG10 #ReduceInequality', 'PUBLIC', true, 'challenge_10_10_1_1001', '2024-02-11 18:00:00', '2024-02-11 18:00:00'),

('post_024', 'user_noah_white_017', 'sdg_002_zero_hunger', 'Donated 25kg of food to the local shelter today. Small actions matter when we all do our part! 🍎 #SDG2 #ZeroHunger', 'PUBLIC', true, 'challenge_2_2_1_1001', '2024-02-06 17:00:00', '2024-02-06 17:00:00'),

('post_025', 'user_abigail_phillips_030', 'sdg_002_zero_hunger', 'First SDG challenge complete! Donated food to our community food bank. Excited to do more! #SDG2 #NewHere', 'PUBLIC', true, 'challenge_2_2_1_1001', '2024-02-14 17:00:00', '2024-02-14 17:00:00'),

-- Personal reflections and updates
('post_026', 'user_mia_lopez_018', 'sdg_013_climate_action', 'As a Gen Z activist, I''m not giving up on our planet. We''re inheriting these challenges but we''re also the generation that will solve them! 🌍 #SDG13 #YouthAction', 'PUBLIC', false, NULL, '2024-02-09 14:00:00', '2024-02-09 14:00:00'),

('post_027', 'user_lucas_carter_025', 'sdg_016_peace_justice', 'Peace isn''t just the absence of war - it''s justice, equity, and strong institutions. Let''s work for lasting peace! ☮️ #SDG16 #PeaceAndJustice', 'PUBLIC', false, NULL, '2024-02-10 12:00:00', '2024-02-10 12:00:00'),

('post_028', 'user_harper_mitchell_026', 'sdg_017_partnerships', 'Building bridges between NGOs and businesses - that''s where real change happens. Partnership isn''t always easy, but it''s necessary! #SDG17', 'PUBLIC', false, NULL, '2024-02-11 15:00:00', '2024-02-11 15:00:00'),

('post_029', 'user_amelia_nelson_024', 'sdg_015_life_on_land', 'Wildlife conservation is about preserving biodiversity for future generations. Every species matters in our ecosystem! 🦁 #SDG15 #Wildlife', 'PUBLIC', false, NULL, '2024-02-12 13:00:00', '2024-02-12 13:00:00'),

('post_030', 'user_liam_baker_023', 'sdg_011_sustainable_cities', 'Smart city tech can make urban living more sustainable - but only if we design with equity in mind. Technology + humanity! #SDG11 #SmartCities', 'PUBLIC', false, NULL, '2024-02-13 10:00:00', '2024-02-13 10:00:00'),

-- More daily challenge posts
('post_031', 'user_john_smith_001', 'sdg_011_sustainable_cities', 'Took public transit to work instead of driving. Small daily choices matter! 🚌 #SDG11 #SustainableTransport', 'PUBLIC', true, 'challenge_11_11_1_1001', '2024-02-14 08:30:00', '2024-02-14 08:30:00'),

('post_032', 'user_sophia_martinez_012', 'sdg_011_sustainable_cities', 'Biked to work today - saved gas, got exercise, reduced emissions. Win-win-win! 🚴‍♀️ #SDG11 #ActiveTransport', 'PUBLIC', true, 'challenge_11_11_1_1001', '2024-02-14 09:30:00', '2024-02-14 09:30:00'),

('post_033', 'user_sarah_johnson_002', 'sdg_012_responsible_consumption', 'Vegetarian day complete! Tried new plant-based recipes and loved them all. #SDG12 #PlantBased', 'PUBLIC', true, 'challenge_12_12_1_1001', '2024-02-13 20:00:00', '2024-02-13 20:00:00'),

-- Mix of visibility
('post_034', 'user_henry_turner_029', 'sdg_012_responsible_consumption', 'Starting to develop our company''s sustainability program. Lots of work ahead but excited for the impact! #SDG12', 'PRIVATE', false, NULL, '2024-02-15 16:00:00', '2024-02-15 16:00:00'),

('post_035', 'user_emma_davis_008', 'sdg_013_climate_action', 'Just learning about SDGs and feeling motivated to make a difference. Every journey starts with a single step! #SDG13 #NewToSDGs', 'PUBLIC', false, NULL, '2024-02-11 10:00:00', '2024-02-11 10:00:00'),

('post_036', 'user_james_miller_009', 'sdg_012_responsible_consumption', 'Thinking about how my business can be more sustainable. Responsible consumption starts with responsible production! #SDG12', 'PUBLIC', false, NULL, '2024-02-13 14:00:00', '2024-02-13 14:00:00'),

-- Expert insights
('post_037', 'user_dr_lisa_kim_014', 'sdg_013_climate_action', 'After 15 years in environmental policy, I can say that systemic change requires both policy reform AND individual action. Don''t underestimate your power! #SDG13 #ClimatePolicy', 'PUBLIC', false, NULL, '2024-02-10 09:00:00', '2024-02-10 09:00:00'),

('post_038', 'user_dr_robert_king_021', 'sdg_003_good_health', 'Global health equity isn''t just a moral imperative - it''s essential for pandemic preparedness and economic stability. Health is wealth! #SDG3 #GlobalHealth', 'PUBLIC', false, NULL, '2024-02-11 11:00:00', '2024-02-11 11:00:00'),

-- Recent posts
('post_039', 'user_michael_chen_003', 'sdg_009_innovation', 'Making good progress on the SDG tracking app! 40% complete. Open source tools for social good! 💻 #SDG9 #TechForGood', 'PUBLIC', false, NULL, '2024-02-14 16:00:00', '2024-02-14 16:00:00'),

('post_040', 'user_sophia_martinez_012', 'sdg_011_sustainable_cities', 'Working on a comprehensive sustainable transportation plan for our city. Policy + design + community input = better cities! #SDG11', 'PUBLIC', false, NULL, '2024-02-15 11:00:00', '2024-02-15 11:00:00'),

('post_041', 'user_isabella_scott_020', 'sdg_007_affordable_energy', 'Planning our next renewable energy awareness campaign. Education is the first step toward action! #SDG7 #RenewableEnergy', 'PUBLIC', false, NULL, '2024-02-14 13:00:00', '2024-02-14 13:00:00'),

('post_042', 'user_amelia_nelson_024', 'sdg_015_life_on_land', 'Planted 8 oak trees in our local conservation area! Every tree is a home for wildlife. 🌳 #SDG15 #Reforestation', 'PUBLIC', true, 'challenge_15_15_1_1001', '2024-02-13 15:00:00', '2024-02-13 15:00:00'),

-- Latest posts
('post_043', 'user_benjamin_perez_027', NULL, 'Just joined the SDG community! Excited to learn and take action. Where should I start? #NewMember', 'PUBLIC', false, NULL, '2024-02-16 09:45:00', '2024-02-16 09:45:00'),

('post_044', 'user_evelyn_roberts_028', 'sdg_013_climate_action', 'New to SDGs but not to caring about our planet! Planning my first tree planting this weekend! 🌱 #SDG13', 'PUBLIC', false, NULL, '2024-02-16 12:30:00', '2024-02-16 12:30:00'),

('post_045', 'user_john_smith_001', 'sdg_013_climate_action', 'Another month of climate action in the books! Loving this community and the impact we''re making together! 💚 #SDG13 #CommunityImpact', 'PUBLIC', false, NULL, '2024-02-16 18:00:00', '2024-02-16 18:00:00');

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 55 posts';
    RAISE NOTICE '  - Challenge posts: 28';
    RAISE NOTICE '  - General posts: 27';
    RAISE NOTICE '  - Public: 54';
    RAISE NOTICE '  - Private: 1';
    RAISE NOTICE '  - With SDG tags: 54';
    RAISE NOTICE '  - Top poster: nishitha_anil (10 posts, all verified challenge completions)';
END $$;
