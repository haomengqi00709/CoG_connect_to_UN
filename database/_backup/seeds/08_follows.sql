-- ============================================
-- Seed Data: Follows
-- Author: Nishitha Thatha Anil
-- ============================================
-- Social following relationships between users
-- ============================================

INSERT INTO follows (id, follower_id, following_id, created_at) VALUES

-- ============================================
-- Nishitha Anil — most followed (25 followers)
-- ============================================
('follow_n01', 'user_john_smith_001',        'user_nishitha_anil_000', '2025-10-02 09:00:00'),
('follow_n02', 'user_sarah_johnson_002',      'user_nishitha_anil_000', '2025-10-02 09:30:00'),
('follow_n03', 'user_michael_chen_003',       'user_nishitha_anil_000', '2025-10-02 10:00:00'),
('follow_n04', 'user_dr_emily_green_004',     'user_nishitha_anil_000', '2025-10-02 10:30:00'),
('follow_n05', 'user_prof_david_brown_005',   'user_nishitha_anil_000', '2025-10-02 11:00:00'),
('follow_n06', 'user_maria_garcia_006',       'user_nishitha_anil_000', '2025-10-03 08:00:00'),
('follow_n07', 'user_alex_wilson_007',        'user_nishitha_anil_000', '2025-10-03 09:00:00'),
('follow_n08', 'user_emma_davis_008',         'user_nishitha_anil_000', '2025-10-03 10:00:00'),
('follow_n09', 'user_olivia_taylor_010',      'user_nishitha_anil_000', '2025-10-03 11:00:00'),
('follow_n10', 'user_ryan_anderson_011',      'user_nishitha_anil_000', '2025-10-04 08:00:00'),
('follow_n11', 'user_sophia_martinez_012',    'user_nishitha_anil_000', '2025-10-04 09:00:00'),
('follow_n12', 'user_daniel_lee_013',         'user_nishitha_anil_000', '2025-10-04 10:00:00'),
('follow_n13', 'user_dr_lisa_kim_014',        'user_nishitha_anil_000', '2025-10-04 11:00:00'),
('follow_n14', 'user_william_garcia_015',     'user_nishitha_anil_000', '2025-10-05 08:00:00'),
('follow_n15', 'user_ava_thomas_016',         'user_nishitha_anil_000', '2025-10-05 09:00:00'),
('follow_n16', 'user_noah_white_017',         'user_nishitha_anil_000', '2025-10-05 10:00:00'),
('follow_n17', 'user_ethan_hill_019',         'user_nishitha_anil_000', '2025-10-05 11:00:00'),
('follow_n18', 'user_isabella_scott_020',     'user_nishitha_anil_000', '2025-10-06 08:00:00'),
('follow_n19', 'user_dr_robert_king_021',     'user_nishitha_anil_000', '2025-10-06 09:00:00'),
('follow_n20', 'user_charlotte_adams_022',    'user_nishitha_anil_000', '2025-10-06 10:00:00'),
('follow_n21', 'user_liam_baker_023',         'user_nishitha_anil_000', '2025-10-06 11:00:00'),
('follow_n22', 'user_lucas_carter_025',       'user_nishitha_anil_000', '2025-10-07 08:00:00'),
('follow_n23', 'user_harper_mitchell_026',    'user_nishitha_anil_000', '2025-10-07 09:00:00'),
('follow_n24', 'user_abigail_phillips_030',   'user_nishitha_anil_000', '2025-10-07 10:00:00'),
('follow_n25', 'user_henry_turner_029',       'user_nishitha_anil_000', '2025-10-07 11:00:00'),

-- Nishitha follows the experts back
('follow_n26', 'user_nishitha_anil_000', 'user_dr_emily_green_004',   '2025-10-02 12:00:00'),
('follow_n27', 'user_nishitha_anil_000', 'user_prof_david_brown_005', '2025-10-02 12:05:00'),
('follow_n28', 'user_nishitha_anil_000', 'user_dr_lisa_kim_014',      '2025-10-02 12:10:00'),
('follow_n29', 'user_nishitha_anil_000', 'user_dr_robert_king_021',   '2025-10-02 12:15:00'),

-- Popular users (experts and high-point users) have many followers
-- Dr. Emily Green (expert) - 15 followers
('follow_001', 'user_john_smith_001', 'user_dr_emily_green_004', '2024-01-16 10:00:00'),
('follow_002', 'user_sarah_johnson_002', 'user_dr_emily_green_004', '2024-01-18 11:30:00'),
('follow_003', 'user_michael_chen_003', 'user_dr_emily_green_004', '2024-01-20 09:15:00'),
('follow_004', 'user_maria_garcia_006', 'user_dr_emily_green_004', '2024-02-02 14:20:00'),
('follow_005', 'user_alex_wilson_007', 'user_dr_emily_green_004', '2024-02-06 10:45:00'),
('follow_006', 'user_emma_davis_008', 'user_dr_emily_green_004', '2024-02-11 15:30:00'),
('follow_007', 'user_olivia_taylor_010', 'user_dr_emily_green_004', '2024-02-15 09:00:00'),
('follow_008', 'user_ryan_anderson_011', 'user_dr_emily_green_004', '2024-01-26 11:00:00'),
('follow_009', 'user_sophia_martinez_012', 'user_dr_emily_green_004', '2024-01-29 13:45:00'),
('follow_010', 'user_daniel_lee_013', 'user_dr_emily_green_004', '2024-01-31 10:30:00'),
('follow_011', 'user_william_garcia_015', 'user_dr_emily_green_004', '2024-02-04 12:15:00'),
('follow_012', 'user_ava_thomas_016', 'user_dr_emily_green_004', '2024-02-07 16:00:00'),
('follow_013', 'user_noah_white_017', 'user_dr_emily_green_004', '2024-02-09 11:30:00'),
('follow_014', 'user_ethan_hill_019', 'user_dr_emily_green_004', '2024-02-08 14:00:00'),
('follow_015', 'user_isabella_scott_020', 'user_dr_emily_green_004', '2024-02-02 10:00:00'),

-- Prof. David Brown (expert) - 12 followers
('follow_016', 'user_sarah_johnson_002', 'user_prof_david_brown_005', '2024-01-21 10:00:00'),
('follow_017', 'user_john_smith_001', 'user_prof_david_brown_005', '2024-01-22 11:30:00'),
('follow_018', 'user_michael_chen_003', 'user_prof_david_brown_005', '2024-01-25 09:15:00'),
('follow_019', 'user_maria_garcia_006', 'user_prof_david_brown_005', '2024-02-03 14:20:00'),
('follow_020', 'user_olivia_taylor_010', 'user_prof_david_brown_005', '2024-02-16 09:00:00'),
('follow_021', 'user_sophia_martinez_012', 'user_prof_david_brown_005', '2024-02-01 13:45:00'),
('follow_022', 'user_charlotte_adams_022', 'user_prof_david_brown_005', '2024-01-19 10:30:00'),
('follow_023', 'user_liam_baker_023', 'user_prof_david_brown_005', '2024-01-26 12:15:00'),
('follow_024', 'user_abigail_phillips_030', 'user_prof_david_brown_005', '2024-02-13 16:00:00'),
('follow_025', 'user_ava_thomas_016', 'user_prof_david_brown_005', '2024-02-08 11:30:00'),
('follow_026', 'user_noah_white_017', 'user_prof_david_brown_005', '2024-02-10 14:00:00'),
('follow_027', 'user_isabella_scott_020', 'user_prof_david_brown_005', '2024-02-03 10:00:00'),

-- Dr. Lisa Kim (expert OAuth user) - 10 followers
('follow_028', 'user_john_smith_001', 'user_dr_lisa_kim_014', '2024-01-17 10:00:00'),
('follow_029', 'user_michael_chen_003', 'user_dr_lisa_kim_014', '2024-01-23 11:30:00'),
('follow_030', 'user_sophia_martinez_012', 'user_dr_lisa_kim_014', '2024-01-30 09:15:00'),
('follow_031', 'user_daniel_lee_013', 'user_dr_lisa_kim_014', '2024-02-01 14:20:00'),
('follow_032', 'user_ethan_hill_019', 'user_dr_lisa_kim_014', '2024-02-09 09:00:00'),
('follow_033', 'user_isabella_scott_020', 'user_dr_lisa_kim_014', '2024-02-04 13:45:00'),
('follow_034', 'user_liam_baker_023', 'user_dr_lisa_kim_014', '2024-01-27 10:30:00'),
('follow_035', 'user_harper_mitchell_026', 'user_dr_lisa_kim_014', '2024-02-11 12:15:00'),
('follow_036', 'user_henry_turner_029', 'user_dr_lisa_kim_014', '2024-02-16 16:00:00'),
('follow_037', 'user_abigail_phillips_030', 'user_dr_lisa_kim_014', '2024-02-14 11:30:00'),

-- Michael Chen (tech entrepreneur) - 8 followers
('follow_038', 'user_sarah_johnson_002', 'user_michael_chen_003', '2024-01-24 10:00:00'),
('follow_039', 'user_alex_wilson_007', 'user_michael_chen_003', '2024-02-07 11:30:00'),
('follow_040', 'user_emma_davis_008', 'user_michael_chen_003', '2024-02-12 09:15:00'),
('follow_041', 'user_liam_baker_023', 'user_michael_chen_003', '2024-01-28 14:20:00'),
('follow_042', 'user_lucas_carter_025', 'user_michael_chen_003', '2024-02-10 09:00:00'),
('follow_043', 'user_henry_turner_029', 'user_michael_chen_003', '2024-02-16 13:45:00'),
('follow_044', 'user_james_miller_009', 'user_michael_chen_003', '2024-02-13 10:30:00'),
('follow_045', 'user_mia_lopez_018', 'user_michael_chen_003', '2024-02-12 12:15:00'),

-- Sarah Johnson (teacher) - 7 followers
('follow_046', 'user_john_smith_001', 'user_sarah_johnson_002', '2024-01-21 10:00:00'),
('follow_047', 'user_maria_garcia_006', 'user_sarah_johnson_002', '2024-02-04 11:30:00'),
('follow_048', 'user_alex_wilson_007', 'user_sarah_johnson_002', '2024-02-08 09:15:00'),
('follow_049', 'user_mia_lopez_018', 'user_sarah_johnson_002', '2024-02-13 14:20:00'),
('follow_050', 'user_charlotte_adams_022', 'user_sarah_johnson_002', '2024-01-20 09:00:00'),
('follow_051', 'user_abigail_phillips_030', 'user_sarah_johnson_002', '2024-02-15 13:45:00'),
('follow_052', 'user_evelyn_roberts_028', 'user_sarah_johnson_002', '2024-02-17 10:30:00'),

-- Mutual follows (friends)
('follow_053', 'user_maria_garcia_006', 'user_alex_wilson_007', '2024-02-05 10:00:00'),
('follow_054', 'user_alex_wilson_007', 'user_maria_garcia_006', '2024-02-05 10:05:00'),

('follow_055', 'user_sophia_martinez_012', 'user_daniel_lee_013', '2024-02-01 11:00:00'),
('follow_056', 'user_daniel_lee_013', 'user_sophia_martinez_012', '2024-02-01 11:10:00'),

('follow_057', 'user_ethan_hill_019', 'user_olivia_taylor_010', '2024-02-15 14:00:00'),
('follow_058', 'user_olivia_taylor_010', 'user_ethan_hill_019', '2024-02-15 14:15:00'),

('follow_059', 'user_noah_white_017', 'user_william_garcia_015', '2024-02-07 16:00:00'),
('follow_060', 'user_william_garcia_015', 'user_noah_white_017', '2024-02-07 16:05:00'),

-- New users following popular users
('follow_061', 'user_benjamin_perez_027', 'user_dr_emily_green_004', '2024-02-16 09:30:00'),
('follow_062', 'user_benjamin_perez_027', 'user_sarah_johnson_002', '2024-02-16 09:35:00'),
('follow_063', 'user_evelyn_roberts_028', 'user_dr_emily_green_004', '2024-02-16 12:00:00'),
('follow_064', 'user_evelyn_roberts_028', 'user_prof_david_brown_005', '2024-02-16 12:05:00'),

-- More cross-network follows
('follow_065', 'user_ryan_anderson_011', 'user_olivia_taylor_010', '2024-02-01 10:00:00'),
('follow_066', 'user_ava_thomas_016', 'user_maria_garcia_006', '2024-02-09 11:00:00'),
('follow_067', 'user_charlotte_adams_022', 'user_harper_mitchell_026', '2024-02-11 13:00:00'),
('follow_068', 'user_liam_baker_023', 'user_sophia_martinez_012', '2024-01-29 14:00:00'),
('follow_069', 'user_amelia_nelson_024', 'user_olivia_taylor_010', '2024-02-14 15:00:00'),
('follow_070', 'user_lucas_carter_025', 'user_harper_mitchell_026', '2024-02-12 16:00:00'),

-- Isabella Scott (renewable energy) - followers
('follow_071', 'user_daniel_lee_013', 'user_isabella_scott_020', '2024-02-02 10:00:00'),
('follow_072', 'user_william_garcia_015', 'user_isabella_scott_020', '2024-02-05 11:00:00'),
('follow_073', 'user_henry_turner_029', 'user_isabella_scott_020', '2024-02-16 14:00:00'),

-- Dr. Robert King (expert) - followers
('follow_074', 'user_ava_thomas_016', 'user_dr_robert_king_021', '2024-02-08 10:00:00'),
('follow_075', 'user_noah_white_017', 'user_dr_robert_king_021', '2024-02-10 11:00:00'),
('follow_076', 'user_charlotte_adams_022', 'user_dr_robert_king_021', '2024-01-20 12:00:00'),
('follow_077', 'user_maria_garcia_006', 'user_dr_robert_king_021', '2024-02-04 13:00:00'),
('follow_078', 'user_olivia_taylor_010', 'user_dr_robert_king_021', '2024-02-16 14:00:00'),

-- Harper Mitchell (partnerships) - followers
('follow_079', 'user_sophia_martinez_012', 'user_harper_mitchell_026', '2024-02-11 10:00:00'),
('follow_080', 'user_isabella_scott_020', 'user_harper_mitchell_026', '2024-02-12 11:00:00'),
('follow_081', 'user_henry_turner_029', 'user_harper_mitchell_026', '2024-02-16 15:00:00');

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 81 follow relationships';
    RAISE NOTICE '  - Dr. Emily Green: 15 followers (most followed)';
    RAISE NOTICE '  - Prof. David Brown: 12 followers';
    RAISE NOTICE '  - Dr. Lisa Kim: 10 followers';
    RAISE NOTICE '  - Mutual follows: 4 pairs';
END $$;
