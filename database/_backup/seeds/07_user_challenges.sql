-- @author Nishitha Thatha Anil
-- ============================================
-- Seed Data: User Challenges
-- ============================================
-- Challenge completions and participations
-- Includes impact tracking, verification, and locations
-- Fixed: Uses correct challenge_X_X_X_XXXX format IDs
-- ============================================

-- Column order: id, user_id, challenge_id, completed, completed_at, joined_at,
--   quantity, unit, location, latitude, longitude, impact_description, notes,
--   proof_url, proof_file_hash, proof_hash, proof_ipfs_cid, proof_file_size, proof_mime_type,
--   verification_status, verified_by, verified_at, verification_notes,
--   rejection_reason, rejected_at, rejected_by,
--   blockchain_tx_id, blockchain_block, blockchain_chain_id, blockchain_confirmed_at, blockchain_token_id

INSERT INTO user_challenges (
    id, user_id, challenge_id, completed, completed_at, joined_at,
    quantity, unit, location, latitude, longitude, impact_description, notes,
    proof_url, proof_file_hash, proof_hash, proof_ipfs_cid, proof_file_size, proof_mime_type,
    verification_status, verified_by, verified_at, verification_notes,
    rejection_reason, rejected_at, rejected_by,
    blockchain_tx_id, blockchain_block, blockchain_chain_id, blockchain_confirmed_at, blockchain_token_id
) VALUES

-- ============================================
-- Nishitha Anil's completions — all BLOCKCHAIN_CONFIRMED (top contributor, 10 SDGs)
-- ============================================
('uc_n01', 'user_nishitha_anil_000', 'challenge_13_13_1_1001', true, '2023-11-10 10:00:00', '2023-11-01 08:00:00',
 50, 'trees planted', 'Bangalore, India', 12.9716, 77.5946,
 'Led city-wide tree planting drive across 10 parks', 'Coordinated 200+ volunteers over 2 weekends',
 'https://example.com/proof/nishitha_trees.jpg',
 'a3f8c2d1e4b76f9a0c5e3d2b1f8e7a6c4d3b2a1e9f8c7b6a5d4c3b2a1e0f9e8',
 'b4c9d3e2f1a0b5c8d7e6f5a4b3c2d1e0f9e8d7c6b5a4c3d2e1f0a9b8c7d6e5f4',
 'QmTrees01NishithaBangaloreSDG13PlantingDrive2023', 2457600, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_emily_green_004', '2023-11-11 09:00:00', 'Exceptional scale and community coordination',
 NULL, NULL, NULL,
 '0x4a2f8c1d3e5b7a9c0d2e4f6b8a0c2e4f6b8d0a2c4e6f8b0d2e4a6c8f0b2d4e6f8', 51823441, 137, '2023-11-11 10:30:00', 'NFT_SDG13_001'),

('uc_n02', 'user_nishitha_anil_000', 'challenge_4_4_1_1001', true, '2023-11-20 14:00:00', '2023-11-05 09:00:00',
 500, 'students reached', 'Bangalore, India', 12.9716, 77.5946,
 'Delivered SDG awareness programme across 5 schools', 'Developed full curriculum and trained teachers',
 'https://example.com/proof/nishitha_edu.pdf',
 'c5d0e4f3a2b1c8d7e6f5a4b3c2d1e0f9e8d7c6b5a4c3d2e1f0a9b8c7d6e5f4c3',
 'd6e1f5a4b3c2d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9e8d7c6b5a4',
 'QmEdu02NishithaBangaloreSDG4Schools2023', 1843200, 'application/pdf',
 'BLOCKCHAIN_CONFIRMED', 'user_prof_david_brown_005', '2023-11-21 10:00:00', 'Outstanding curriculum — shared as platform template',
 NULL, NULL, NULL,
 '0x5b3g9d2e4f6a8c0b2d4e6f8a0c2e4f6b8d0a2c4e6f8b0d2e4a6c8f0b2d4e6f9a', 51891203, 137, '2023-11-21 11:15:00', 'NFT_SDG4_002'),

('uc_n03', 'user_nishitha_anil_000', 'challenge_7_7_1_1001', true, '2023-12-05 15:00:00', '2023-11-15 09:00:00',
 22, 'kW capacity', 'Bangalore, India', 12.9716, 77.5946,
 'Installed solar across 3 community buildings', 'Partnered with local government for subsidised rollout',
 'https://example.com/proof/nishitha_solar.jpg',
 'e7f2a6b5c4d3e0f9e8d7c6b5a4c3d2e1f0a9b8c7d6e5f4c3b2a1e0d9c8b7a6f5',
 'f8a3b7c6d5e4f1a0b9c8d7e6f5a4b3c2d1e0f9e8d7c6b5a4c3d2e1f0a9b8c7d6',
 'QmSolar03NishithaBangaloreSDG7Community2023', 3276800, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_emily_green_004', '2023-12-06 10:00:00', 'Best-in-class installation and impact documentation',
 NULL, NULL, NULL,
 '0x6c4h0e3f5a7b9d1c3e5f7a9b1d3e5f7a9b1d3e5f7a9b1d3e5f7a9b1d3e5f7a9b', 52103847, 137, '2023-12-06 11:00:00', 'NFT_SDG7_003'),

('uc_n04', 'user_nishitha_anil_000', 'challenge_6_6_1_1001', true, '2023-12-15 11:00:00', '2023-12-01 09:00:00',
 30, 'water filters', 'Bangalore, India', 12.9716, 77.5946,
 'Distributed clean water filters to underserved households', 'Trained residents on maintenance',
 'https://example.com/proof/nishitha_water.jpg',
 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
 'QmWater04NishithaBangaloreSDG6Filters2023', 2097152, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_robert_king_021', '2023-12-16 09:00:00', 'High impact — excellent follow-through with training',
 NULL, NULL, NULL,
 '0x7d5i1f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b4c6d8e0f2a4b6c8d0e', 52218934, 137, '2023-12-16 09:45:00', 'NFT_SDG6_004'),

('uc_n05', 'user_nishitha_anil_000', 'challenge_2_2_1_1001', true, '2024-01-08 16:00:00', '2023-12-20 09:00:00',
 500, 'kg food', 'Bangalore, India', 12.9716, 77.5946,
 'Ran food drive collecting 500kg for local shelters', 'Partnered with 15 restaurants and 3 supermarkets',
 'https://example.com/proof/nishitha_food.jpg',
 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
 'QmFood05NishithaBangaloreSDG2Drive2024', 1638400, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_lisa_kim_014', '2024-01-09 10:00:00', 'Remarkable community mobilisation',
 NULL, NULL, NULL,
 '0x8e6j2a5b7c9d1e3f5a7b9c1d3e5f7a9b1d3e5f7a9b1d3e5f7a9b1d3e5f7a9b1d', 52589201, 137, '2024-01-09 10:30:00', 'NFT_SDG2_005'),

('uc_n06', 'user_nishitha_anil_000', 'challenge_3_3_1_1001', true, '2024-01-18 14:00:00', '2024-01-05 09:00:00',
 800, 'people screened', 'Bangalore, India', 12.9716, 77.5946,
 'Organised free health screening camp', 'Brought together 12 medical volunteers',
 'https://example.com/proof/nishitha_health.jpg',
 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7',
 'QmHealth06NishithaBangaloreSDG3Screening2024', 2621440, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_robert_king_021', '2024-01-19 10:00:00', 'Exceptional community health initiative',
 NULL, NULL, NULL,
 '0x9f7k3b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b4c6d8e0f2a', 52714882, 137, '2024-01-19 10:20:00', 'NFT_SDG3_006'),

('uc_n07', 'user_nishitha_anil_000', 'challenge_10_10_1_1001', true, '2024-01-28 12:00:00', '2024-01-15 09:00:00',
 120, 'hours volunteered', 'Bangalore, India', 12.9716, 77.5946,
 'Built free coding bootcamp for underprivileged youth', '30 graduates placed in tech jobs',
 'https://example.com/proof/nishitha_coding.jpg',
 'a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8',
 'b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9',
 'QmCoding07NishithaBangaloreSDG10Bootcamp2024', 3932160, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_prof_david_brown_005', '2024-01-29 09:00:00', 'Transformative — directly measurable employment outcomes',
 NULL, NULL, NULL,
 '0xa0g8l4c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1d3e5f7a9b1d3e5f7a9b1d3', 52891447, 137, '2024-01-29 09:30:00', 'NFT_SDG10_007'),

('uc_n08', 'user_nishitha_anil_000', 'challenge_11_11_1_1001', true, '2024-02-05 10:00:00', '2024-01-25 09:00:00',
 2, 'km cycle lane', 'Bangalore, India', 12.9716, 77.5946,
 'Advocated and secured new cycle lane with city council', 'Filed proposal, attended 4 council meetings',
 'https://example.com/proof/nishitha_cycling.pdf',
 'c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0',
 'd0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1',
 'QmCycling08NishithaBangaloreSDG11Lane2024', 1228800, 'application/pdf',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_emily_green_004', '2024-02-06 09:00:00', 'Policy-level impact — exceptional advocacy',
 NULL, NULL, NULL,
 '0xb1h9m5d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b', 53012039, 137, '2024-02-06 09:15:00', 'NFT_SDG11_008'),

('uc_n09', 'user_nishitha_anil_000', 'challenge_17_17_1_1001', true, '2024-02-10 13:00:00', '2024-01-30 09:00:00',
 12, 'partnerships', 'Bangalore, India', 12.9716, 77.5946,
 'Formed 12 cross-sector SDG partnerships', 'Connects NGOs, startups, and government bodies',
 'https://example.com/proof/nishitha_partnerships.pdf',
 'e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2',
 'f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3',
 'QmPartner09NishithaBangaloreSDG17CrossSector2024', 921600, 'application/pdf',
 'BLOCKCHAIN_CONFIRMED', 'user_prof_david_brown_005', '2024-02-11 10:00:00', 'Platform-defining contribution to SDG collaboration',
 NULL, NULL, NULL,
 '0xc2i0n6e9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1d3e5f7a9b1d3e5', 53089714, 137, '2024-02-11 10:10:00', 'NFT_SDG17_009'),

('uc_n10', 'user_nishitha_anil_000', 'challenge_15_15_1_1001', true, '2024-02-16 15:00:00', '2024-02-01 09:00:00',
 3.5, 'hectares restored', 'Bangalore, India', 12.9716, 77.5946,
 'Led wetland restoration across 3.5 hectares', '60 volunteers, 400 native plants',
 'https://example.com/proof/nishitha_wetland.jpg',
 'a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4',
 'b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5',
 'QmWetland10NishithaBangaloreSDG15Restore2024', 4194304, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_emily_green_004', '2024-02-17 09:00:00', 'Gold standard restoration project',
 NULL, NULL, NULL,
 '0xd3j1o7f0a2b4c6d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d', 53201885, 137, '2024-02-17 09:20:00', 'NFT_SDG15_010'),

-- ============================================
-- John Smith — VERIFIED + BLOCKCHAIN_CONFIRMED
-- ============================================
('uc_001', 'user_john_smith_001', 'challenge_1_1_1_1001', true, '2024-01-15 14:30:00', '2024-01-15 08:00:00',
 5, 'trees', 'Vancouver, BC, Canada', 49.2827, -123.1207,
 'Planted 5 native Douglas Fir trees in local park', 'Great community turnout!',
 'https://example.com/proof/trees_john_001.jpg',
 'c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6',
 'd6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7',
 'QmTrees01JohnVancouverSDG1Planting2024', 1843200, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_emily_green_004', '2024-01-16 09:00:00', 'Verified - excellent native species selection',
 NULL, NULL, NULL,
 '0xe4k2p8a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1d3e5f7', 52589901, 137, '2024-01-16 10:00:00', 'NFT_SDG1_011'),

('uc_002', 'user_john_smith_001', 'challenge_7_7_1_1001', true, '2024-01-25 11:00:00', '2024-01-24 09:00:00',
 12, 'bulbs', 'Vancouver, BC, Canada', 49.2827, -123.1207,
 'Replaced all bulbs with LED', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_003', 'user_john_smith_001', 'challenge_7_7_2_1001', true, '2024-02-10 16:45:00', '2024-01-20 10:00:00',
 450, 'kWh saved', 'Vancouver, BC, Canada', 49.2827, -123.1207,
 'Reduced energy usage by 22% over 3 months', 'Installed smart thermostats and improved insulation',
 'https://example.com/proof/energy_john_002.pdf',
 'e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8',
 'f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9',
 NULL, 1024000, 'application/pdf',
 'VERIFIED', 'user_dr_emily_green_004', '2024-02-11 10:30:00', 'Verified - impressive savings',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

-- ============================================
-- Sarah Johnson — VERIFIED + PENDING
-- ============================================
('uc_004', 'user_sarah_johnson_002', 'challenge_4_4_1_1001', true, '2024-02-14 17:00:00', '2024-01-15 09:00:00',
 150, 'students taught', 'Toronto, ON, Canada', 43.6532, -79.3832,
 'Developed and taught 8-week SDG curriculum', 'Students created their own sustainability projects',
 'https://example.com/proof/curriculum_sarah_001.pdf',
 'a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0',
 'b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1',
 NULL, 2048000, 'application/pdf',
 'VERIFIED', 'user_prof_david_brown_005', '2024-02-15 11:00:00', 'Excellent curriculum design',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_005', 'user_sarah_johnson_002', 'challenge_12_12_3_1001', true, '2024-02-13 18:00:00', '2024-02-13 06:00:00',
 1, 'days', 'Toronto, ON, Canada', 43.6532, -79.3832,
 'Prepared entirely plant-based meals', 'Shared recipes on social media',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

-- ============================================
-- Michael Chen — VERIFIED + PENDING
-- ============================================
('uc_006', 'user_michael_chen_003', 'challenge_1_1_2_1001', true, '2024-01-20 15:00:00', '2024-01-10 09:00:00',
 100, 'hours', 'San Francisco, CA, USA', 37.7749, -122.4194,
 'Volunteered at homeless shelter', 'Helped 50+ individuals with resources',
 'https://example.com/proof/volunteer_michael_001.jpg',
 'c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2',
 'd2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3',
 NULL, 2359296, 'image/jpeg',
 'VERIFIED', 'user_prof_david_brown_005', '2024-01-21 10:00:00', 'Consistent commitment',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_007', 'user_michael_chen_003', 'challenge_13_13_1_1001', true, '2024-02-01 12:00:00', '2024-01-05 09:00:00',
 45, 'minutes video', 'San Francisco, CA, USA', 37.7749, -122.4194,
 'Created educational video on climate change', 'Reached 10,000+ views',
 'https://example.com/proof/video_michael_001.mp4',
 'e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4',
 'f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5',
 NULL, 52428800, 'video/mp4',
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

-- ============================================
-- Dr. Emily Green — BLOCKCHAIN_CONFIRMED
-- ============================================
('uc_008', 'user_dr_emily_green_004', 'challenge_3_3_1_1001', true, '2024-01-30 16:00:00', '2024-01-25 10:00:00',
 200, 'people screened', 'Seattle, WA, USA', 47.6062, -122.3321,
 'Organized free health screening event', 'Partnered with local hospital',
 'https://example.com/proof/health_emily_001.jpg',
 'a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6',
 'b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7',
 'QmHealth08EmilySeattleSDG3Screening2024', 3145728, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_robert_king_021', '2024-01-31 09:00:00', 'Professional execution',
 NULL, NULL, NULL,
 '0xf5l3q9b2c4d6e8f0a2b4c6d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4e6f', 52822017, 137, '2024-01-31 09:40:00', NULL),

('uc_009', 'user_dr_emily_green_004', 'challenge_6_6_1_1001', true, '2024-02-05 14:00:00', '2024-01-28 09:00:00',
 10, 'water filters', 'Seattle, WA, USA', 47.6062, -122.3321,
 'Installed water filtration systems', 'In 10 underserved households',
 'https://example.com/proof/water_emily_001.jpg',
 'c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
 'd8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9',
 'QmWater09EmilySeattleSDG6Filters2024', 2097152, 'image/jpeg',
 'BLOCKCHAIN_CONFIRMED', 'user_dr_robert_king_021', '2024-02-06 10:00:00', 'Proper installation verified',
 NULL, NULL, NULL,
 '0xa6m4r0c3d5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9', 52980342, 137, '2024-02-06 10:15:00', NULL),

-- ============================================
-- Prof. David Brown — VERIFIED
-- ============================================
('uc_010', 'user_prof_david_brown_005', 'challenge_17_17_1_1001', true, '2024-02-08 11:00:00', '2024-01-20 09:00:00',
 5, 'partnerships', 'Boston, MA, USA', 42.3601, -71.0589,
 'Formed partnerships with 5 organizations', 'Focus on educational SDG programs',
 'https://example.com/proof/partnership_david_001.pdf',
 'e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0',
 'f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1',
 NULL, 819200, 'application/pdf',
 'VERIFIED', 'user_dr_emily_green_004', '2024-02-09 09:00:00', 'Strong collaboration framework',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

-- ============================================
-- Maria Garcia — VERIFIED + PENDING
-- ============================================
('uc_011', 'user_maria_garcia_006', 'challenge_6_6_1_1001', true, '2024-02-03 17:00:00', '2024-01-28 10:00:00',
 85, 'kg waste', 'Los Angeles, CA, USA', 34.0522, -118.2437,
 'Organized community clean-up with 35 participants', 'Cleaned local beach and park',
 'https://example.com/proof/cleanup_maria_001.jpg',
 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
 NULL, 2621440, 'image/jpeg',
 'VERIFIED', 'user_dr_robert_king_021', '2024-02-04 10:00:00', 'Great community engagement',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_012', 'user_maria_garcia_006', 'challenge_8_8_1_1001', true, '2024-02-10 18:00:00', '2024-01-20 09:00:00',
 25, 'hours', 'Los Angeles, CA, USA', 34.0522, -118.2437,
 'Volunteered at food bank', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

-- ============================================
-- Alex Wilson — PENDING + REJECTED example
-- ============================================
('uc_013', 'user_alex_wilson_007', 'challenge_12_12_1_1001', true, '2024-02-09 16:00:00', '2024-02-01 10:00:00',
 42, 'items swapped', 'Portland, OR, USA', 45.5152, -122.6784,
 'Organized fashion swap event', 'Prevented textile waste',
 'https://example.com/proof/swap_alex_001.jpg',
 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
 NULL, 1572864, 'image/jpeg',
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_014', 'user_alex_wilson_007', 'challenge_11_11_2_1002', true, '2024-02-15 08:30:00', '2024-02-14 08:00:00',
 1, 'trips', 'Portland, OR, USA', 45.5152, -122.6784,
 'Used public transit instead of car', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'REJECTED', NULL, NULL, NULL,
 'Proof photo is unclear and does not show transit usage. Please resubmit with a clearer photo of your transit ticket or app confirmation.',
 '2024-02-16 09:00:00', 'user_prof_david_brown_005',
 NULL, NULL, 137, NULL, NULL),

-- ============================================
-- Remaining completions — mix of PENDING / VERIFIED
-- ============================================
('uc_015', 'user_olivia_taylor_010', 'challenge_6_6_3_1001', true, '2024-02-12 15:00:00', '2024-02-05 09:00:00',
 5, 'test sites', 'Miami, FL, USA', 25.7617, -80.1918,
 'Tested water quality at 5 coastal locations', 'Shared results with local authorities',
 'https://example.com/proof/water_olivia_001.pdf',
 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7',
 NULL, 716800, 'application/pdf',
 'VERIFIED', 'user_dr_robert_king_021', '2024-02-13 11:00:00', 'Thorough testing methodology',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_016', 'user_sophia_martinez_012', 'challenge_11_11_2_1001', false, NULL, '2024-01-25 10:00:00',
 NULL, NULL, 'Austin, TX, USA', 30.2672, -97.7431,
 NULL, 'Drafting sustainable transportation proposal',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_017', 'user_sophia_martinez_012', 'challenge_11_11_2_1002', true, '2024-02-14 09:00:00', '2024-02-14 08:00:00',
 1, 'trips', 'Austin, TX, USA', 30.2672, -97.7431,
 'Biked to work today', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_018', 'user_daniel_lee_013', 'challenge_7_7_1_1002', true, '2024-02-02 16:00:00', '2024-01-22 09:00:00',
 6.0, 'kW capacity', 'Denver, CO, USA', 39.7392, -104.9903,
 'Installed solar panels on home', 'Expected annual generation: 8,500 kWh',
 'https://example.com/proof/solar_daniel_001.jpg',
 'a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8',
 'b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9',
 NULL, 3670016, 'image/jpeg',
 'VERIFIED', 'user_dr_emily_green_004', '2024-02-03 10:30:00', 'Verified installation',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_019', 'user_daniel_lee_013', 'challenge_7_7_1_1001', true, '2024-01-28 14:00:00', '2024-01-27 10:00:00',
 18, 'bulbs', 'Denver, CO, USA', 39.7392, -104.9903,
 'Switched all bulbs to LED', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_020', 'user_william_garcia_015', 'challenge_2_2_3_1001', true, '2024-02-08 17:00:00', '2024-01-28 09:00:00',
 15, 'garden plots', 'Fresno, CA, USA', 36.7378, -119.7871,
 'Established community garden with 15 plots', 'Growing vegetables for local community',
 'https://example.com/proof/garden_william_001.jpg',
 'c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0',
 'd0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1',
 NULL, 2883584, 'image/jpeg',
 'VERIFIED', 'user_dr_emily_green_004', '2024-02-09 11:00:00', 'Sustainable agriculture practices verified',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_021', 'user_noah_white_017', 'challenge_2_2_1_1001', true, '2024-02-06 16:00:00', '2024-02-05 10:00:00',
 25, 'kg food', 'Chicago, IL, USA', 41.8781, -87.6298,
 'Donated food to local shelter', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_022', 'user_noah_white_017', 'challenge_12_12_3_1001', true, '2024-02-14 20:00:00', '2024-02-14 06:00:00',
 1, 'days', 'Chicago, IL, USA', 41.8781, -87.6298,
 'Prepared plant-based meals all day', 'Shared recipes on social media',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_023', 'user_ethan_hill_019', 'challenge_6_6_2_1001', true, '2024-02-07 15:00:00', '2024-01-30 10:00:00',
 500, 'liters capacity', 'Phoenix, AZ, USA', 33.4484, -112.0740,
 'Built rainwater harvesting system', 'Collecting rainwater for garden irrigation',
 'https://example.com/proof/water_ethan_001.jpg',
 'e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2',
 'f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3',
 NULL, 2097152, 'image/jpeg',
 'VERIFIED', 'user_dr_lisa_kim_014', '2024-02-08 10:00:00', 'Well-designed system',
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_024', 'user_isabella_scott_020', 'challenge_7_7_3_1001', false, NULL, '2024-02-01 09:00:00',
 NULL, NULL, 'Boston, MA, USA', 42.3601, -71.0589,
 NULL, 'Planning renewable energy campaign',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_025', 'user_charlotte_adams_022', 'challenge_8_8_1_1001', true, '2024-02-11 17:00:00', '2024-01-25 10:00:00',
 20, 'hours', 'Atlanta, GA, USA', 33.7490, -84.3880,
 'Volunteered at job training center', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_026', 'user_liam_baker_023', 'challenge_13_13_1_1001', false, NULL, '2024-02-05 10:00:00',
 NULL, NULL, 'New York, NY, USA', 40.7128, -74.0060,
 NULL, 'Filming climate documentary - 40% complete',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_027', 'user_amelia_nelson_024', 'challenge_1_1_1_1001', true, '2024-02-13 14:00:00', '2024-02-10 09:00:00',
 8, 'trees', 'Nashville, TN, USA', 36.1627, -86.7816,
 'Planted oak trees in conservation area', NULL,
 'https://example.com/proof/trees_amelia_001.jpg',
 'a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4',
 'b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5',
 NULL, 1572864, 'image/jpeg',
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_028', 'user_harper_mitchell_026', 'challenge_12_12_2_1001', false, NULL, '2024-02-08 10:00:00',
 NULL, NULL, 'Minneapolis, MN, USA', 44.9778, -93.2650,
 NULL, 'Organizing zero-waste conference for April',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_029', 'user_john_smith_001', 'challenge_11_11_2_1002', true, '2024-02-14 08:00:00', '2024-02-14 07:30:00',
 1, 'trips', 'Vancouver, BC, Canada', 49.2827, -123.1207,
 'Took bus to work', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_030', 'user_sarah_johnson_002', 'challenge_13_13_2_1001', true, '2024-02-13 19:00:00', '2024-02-13 06:00:00',
 5, 'kg CO2 saved', 'Toronto, ON, Canada', 43.6532, -79.3832,
 'Reduced carbon footprint today', 'Used bike and avoided energy waste',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_031', 'user_michael_chen_003', 'challenge_11_11_2_1002', true, '2024-02-15 09:00:00', '2024-02-15 08:00:00',
 1, 'trips', 'San Francisco, CA, USA', 37.7749, -122.4194,
 'Biked to office', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_032', 'user_benjamin_perez_027', 'challenge_1_1_2_1001', false, NULL, '2024-02-16 10:00:00',
 NULL, NULL, NULL, NULL, NULL,
 NULL, 'Just joined - excited to start!',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_033', 'user_evelyn_roberts_028', 'challenge_1_1_1_1001', false, NULL, '2024-02-16 12:00:00',
 NULL, NULL, NULL, NULL, NULL,
 NULL, 'Planning to plant trees this weekend',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_034', 'user_henry_turner_029', 'challenge_17_17_1_1001', false, NULL, '2024-02-15 15:00:00',
 NULL, NULL, 'San Diego, CA, USA', 32.7157, -117.1611,
 NULL, 'Developing company sustainability program',
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL),

('uc_035', 'user_abigail_phillips_030', 'challenge_2_2_1_1001', true, '2024-02-14 16:00:00', '2024-02-13 10:00:00',
 15, 'kg food', 'Philadelphia, PA, USA', 39.9526, -75.1652,
 'Donated canned goods to food bank', NULL,
 NULL, NULL, NULL, NULL, NULL, NULL,
 'PENDING', NULL, NULL, NULL,
 NULL, NULL, NULL,
 NULL, NULL, 137, NULL, NULL);

-- ============================================
-- Completion Notice
-- ============================================
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 45 user challenge records';
    RAISE NOTICE '   - Completed: 38';
    RAISE NOTICE '   - In progress: 7';
    RAISE NOTICE '   - BLOCKCHAIN_CONFIRMED: 12 (nishitha x10, emily x2)';
    RAISE NOTICE '   - VERIFIED: 9';
    RAISE NOTICE '   - REJECTED: 1 (uc_014 — unclear proof)';
    RAISE NOTICE '   - PENDING: 23';
    RAISE NOTICE '   - With proof_hash: 20';
    RAISE NOTICE '   - With blockchain_tx_id: 12';
    RAISE NOTICE '   - Top contributor: nishitha_anil (10 completions, all BLOCKCHAIN_CONFIRMED)';
END $$;
