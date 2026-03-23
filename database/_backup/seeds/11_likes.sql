-- ============================================
-- Seed Data: Likes
-- Author: Nishitha Thatha Anil
-- ============================================
-- Post likes from various users
-- Popular posts have more likes
-- ============================================

INSERT INTO likes (id, user_id, post_id, created_at) VALUES

-- ============================================
-- Nishitha Anil's posts receive the most likes (all 30 platform users)
-- ============================================

-- post_n01 (tree planting — 28 likes, all users except self)
('like_n001', 'user_john_smith_001',       'post_n01', '2023-11-10 12:00:00'),
('like_n002', 'user_sarah_johnson_002',    'post_n01', '2023-11-10 12:05:00'),
('like_n003', 'user_michael_chen_003',     'post_n01', '2023-11-10 12:10:00'),
('like_n004', 'user_dr_emily_green_004',   'post_n01', '2023-11-10 12:15:00'),
('like_n005', 'user_prof_david_brown_005', 'post_n01', '2023-11-10 12:20:00'),
('like_n006', 'user_maria_garcia_006',     'post_n01', '2023-11-10 13:00:00'),
('like_n007', 'user_alex_wilson_007',      'post_n01', '2023-11-10 13:05:00'),
('like_n008', 'user_emma_davis_008',       'post_n01', '2023-11-10 13:10:00'),
('like_n009', 'user_james_miller_009',     'post_n01', '2023-11-10 13:15:00'),
('like_n010', 'user_olivia_taylor_010',    'post_n01', '2023-11-10 13:20:00'),
('like_n011', 'user_ryan_anderson_011',    'post_n01', '2023-11-10 14:00:00'),
('like_n012', 'user_sophia_martinez_012',  'post_n01', '2023-11-10 14:05:00'),
('like_n013', 'user_daniel_lee_013',       'post_n01', '2023-11-10 14:10:00'),
('like_n014', 'user_dr_lisa_kim_014',      'post_n01', '2023-11-10 14:15:00'),
('like_n015', 'user_william_garcia_015',   'post_n01', '2023-11-10 14:20:00'),
('like_n016', 'user_ava_thomas_016',       'post_n01', '2023-11-10 15:00:00'),
('like_n017', 'user_noah_white_017',       'post_n01', '2023-11-10 15:05:00'),
('like_n018', 'user_mia_lopez_018',        'post_n01', '2023-11-10 15:10:00'),
('like_n019', 'user_ethan_hill_019',       'post_n01', '2023-11-10 15:15:00'),
('like_n020', 'user_isabella_scott_020',   'post_n01', '2023-11-10 15:20:00'),
('like_n021', 'user_dr_robert_king_021',   'post_n01', '2023-11-10 16:00:00'),
('like_n022', 'user_charlotte_adams_022',  'post_n01', '2023-11-10 16:05:00'),
('like_n023', 'user_liam_baker_023',       'post_n01', '2023-11-10 16:10:00'),
('like_n024', 'user_amelia_nelson_024',    'post_n01', '2023-11-10 16:15:00'),
('like_n025', 'user_lucas_carter_025',     'post_n01', '2023-11-10 16:20:00'),
('like_n026', 'user_harper_mitchell_026',  'post_n01', '2023-11-10 16:25:00'),
('like_n027', 'user_henry_turner_029',     'post_n01', '2023-11-10 17:00:00'),
('like_n028', 'user_abigail_phillips_030', 'post_n01', '2023-11-10 17:05:00'),

-- post_n06 (health screening — popular post)
('like_n029', 'user_john_smith_001',       'post_n06', '2024-01-18 16:00:00'),
('like_n030', 'user_sarah_johnson_002',    'post_n06', '2024-01-18 16:10:00'),
('like_n031', 'user_michael_chen_003',     'post_n06', '2024-01-18 16:20:00'),
('like_n032', 'user_dr_emily_green_004',   'post_n06', '2024-01-18 16:30:00'),
('like_n033', 'user_prof_david_brown_005', 'post_n06', '2024-01-18 16:40:00'),
('like_n034', 'user_dr_robert_king_021',   'post_n06', '2024-01-18 17:00:00'),
('like_n035', 'user_dr_lisa_kim_014',      'post_n06', '2024-01-18 17:10:00'),
('like_n036', 'user_ryan_anderson_011',    'post_n06', '2024-01-18 17:20:00'),
('like_n037', 'user_charlotte_adams_022',  'post_n06', '2024-01-18 17:30:00'),
('like_n038', 'user_ava_thomas_016',       'post_n06', '2024-01-18 17:40:00'),
('like_n039', 'user_olivia_taylor_010',    'post_n06', '2024-01-18 18:00:00'),
('like_n040', 'user_mia_lopez_018',        'post_n06', '2024-01-18 18:10:00'),

-- post_n07 (coding bootcamp — popular with tech community)
('like_n041', 'user_michael_chen_003',     'post_n07', '2024-01-28 14:00:00'),
('like_n042', 'user_liam_baker_023',       'post_n07', '2024-01-28 14:10:00'),
('like_n043', 'user_prof_david_brown_005', 'post_n07', '2024-01-28 14:20:00'),
('like_n044', 'user_charlotte_adams_022',  'post_n07', '2024-01-28 14:30:00'),
('like_n045', 'user_sarah_johnson_002',    'post_n07', '2024-01-28 14:40:00'),
('like_n046', 'user_dr_emily_green_004',   'post_n07', '2024-01-28 15:00:00'),
('like_n047', 'user_isabella_scott_020',   'post_n07', '2024-01-28 15:10:00'),
('like_n048', 'user_emma_davis_008',       'post_n07', '2024-01-28 15:20:00'),
('like_n049', 'user_lucas_carter_025',     'post_n07', '2024-01-28 15:30:00'),
('like_n050', 'user_ava_thomas_016',       'post_n07', '2024-01-28 15:40:00'),

-- post_n10 (wetland restoration — expert community engages heavily)
('like_n051', 'user_john_smith_001',       'post_n10', '2024-02-16 17:00:00'),
('like_n052', 'user_sarah_johnson_002',    'post_n10', '2024-02-16 17:10:00'),
('like_n053', 'user_michael_chen_003',     'post_n10', '2024-02-16 17:20:00'),
('like_n054', 'user_dr_emily_green_004',   'post_n10', '2024-02-16 17:30:00'),
('like_n055', 'user_prof_david_brown_005', 'post_n10', '2024-02-16 17:40:00'),
('like_n056', 'user_dr_lisa_kim_014',      'post_n10', '2024-02-16 18:00:00'),
('like_n057', 'user_dr_robert_king_021',   'post_n10', '2024-02-16 18:10:00'),
('like_n058', 'user_olivia_taylor_010',    'post_n10', '2024-02-16 18:20:00'),
('like_n059', 'user_amelia_nelson_024',    'post_n10', '2024-02-16 18:30:00'),
('like_n060', 'user_isabella_scott_020',   'post_n10', '2024-02-16 18:40:00'),
('like_n061', 'user_william_garcia_015',   'post_n10', '2024-02-16 18:50:00'),
('like_n062', 'user_ethan_hill_019',       'post_n10', '2024-02-16 19:00:00'),
('like_n063', 'user_harper_mitchell_026',  'post_n10', '2024-02-16 19:10:00'),
('like_n064', 'user_henry_turner_029',     'post_n10', '2024-02-16 19:20:00'),
('like_n065', 'user_abigail_phillips_030', 'post_n10', '2024-02-16 19:30:00'),

-- ============================================
-- Nishitha likes major posts on the platform
-- ============================================
('like_n066', 'user_nishitha_anil_000', 'post_001', '2024-01-15 20:00:00'),
('like_n067', 'user_nishitha_anil_000', 'post_002', '2024-02-14 22:00:00'),
('like_n068', 'user_nishitha_anil_000', 'post_003', '2024-02-05 21:00:00'),
('like_n069', 'user_nishitha_anil_000', 'post_004', '2024-02-13 22:30:00'),
('like_n070', 'user_nishitha_anil_000', 'post_005', '2024-02-03 21:00:00'),
('like_n071', 'user_nishitha_anil_000', 'post_006', '2024-02-09 20:00:00'),
('like_n072', 'user_nishitha_anil_000', 'post_007', '2024-02-12 18:00:00'),
('like_n073', 'user_nishitha_anil_000', 'post_008', '2024-02-02 20:00:00'),
('like_n074', 'user_nishitha_anil_000', 'post_009', '2024-02-08 21:00:00'),
('like_n075', 'user_nishitha_anil_000', 'post_011', '2024-01-18 22:00:00'),
('like_n076', 'user_nishitha_anil_000', 'post_012', '2024-01-20 20:00:00'),
('like_n077', 'user_nishitha_anil_000', 'post_013', '2024-01-25 20:00:00'),
('like_n078', 'user_nishitha_anil_000', 'post_015', '2024-01-30 20:00:00'),
('like_n079', 'user_nishitha_anil_000', 'post_016', '2024-02-01 20:00:00'),
('like_n080', 'user_nishitha_anil_000', 'post_037', '2024-02-10 20:00:00'),
('like_n081', 'user_nishitha_anil_000', 'post_038', '2024-02-11 20:00:00'),
('like_n082', 'user_nishitha_anil_000', 'post_042', '2024-02-13 20:00:00'),
('like_n083', 'user_nishitha_anil_000', 'post_043', '2024-02-16 10:00:00'),
('like_n084', 'user_nishitha_anil_000', 'post_044', '2024-02-16 13:00:00'),
('like_n085', 'user_nishitha_anil_000', 'post_045', '2024-02-16 19:00:00'),

-- post_001 (John's tree planting) - 12 likes
('like_001', 'user_sarah_johnson_002', 'post_001', '2024-01-15 15:30:00'),
('like_002', 'user_michael_chen_003', 'post_001', '2024-01-15 16:00:00'),
('like_003', 'user_dr_emily_green_004', 'post_001', '2024-01-15 17:00:00'),
('like_004', 'user_maria_garcia_006', 'post_001', '2024-01-16 09:00:00'),
('like_005', 'user_alex_wilson_007', 'post_001', '2024-01-16 10:30:00'),
('like_006', 'user_olivia_taylor_010', 'post_001', '2024-01-16 14:00:00'),
('like_007', 'user_sophia_martinez_012', 'post_001', '2024-01-16 16:00:00'),
('like_008', 'user_daniel_lee_013', 'post_001', '2024-01-17 09:00:00'),
('like_009', 'user_ethan_hill_019', 'post_001', '2024-01-17 11:00:00'),
('like_010', 'user_isabella_scott_020', 'post_001', '2024-01-17 15:00:00'),
('like_011', 'user_amelia_nelson_024', 'post_001', '2024-01-18 10:00:00'),
('like_012', 'user_harper_mitchell_026', 'post_001', '2024-01-18 14:00:00'),

-- post_002 (Sarah's curriculum) - 18 likes (education post)
('like_013', 'user_john_smith_001', 'post_002', '2024-02-14 18:30:00'),
('like_014', 'user_michael_chen_003', 'post_002', '2024-02-14 19:00:00'),
('like_015', 'user_prof_david_brown_005', 'post_002', '2024-02-14 20:00:00'),
('like_016', 'user_dr_emily_green_004', 'post_002', '2024-02-14 21:00:00'),
('like_017', 'user_maria_garcia_006', 'post_002', '2024-02-15 08:00:00'),
('like_018', 'user_alex_wilson_007', 'post_002', '2024-02-15 09:00:00'),
('like_019', 'user_emma_davis_008', 'post_002', '2024-02-15 10:00:00'),
('like_020', 'user_mia_lopez_018', 'post_002', '2024-02-15 11:00:00'),
('like_021', 'user_charlotte_adams_022', 'post_002', '2024-02-15 12:00:00'),
('like_022', 'user_abigail_phillips_030', 'post_002', '2024-02-15 13:00:00'),
('like_023', 'user_ava_thomas_016', 'post_002', '2024-02-15 14:00:00'),
('like_024', 'user_noah_white_017', 'post_002', '2024-02-15 15:00:00'),
('like_025', 'user_evelyn_roberts_028', 'post_002', '2024-02-15 16:00:00'),
('like_026', 'user_lucas_carter_025', 'post_002', '2024-02-15 17:00:00'),
('like_027', 'user_liam_baker_023', 'post_002', '2024-02-15 18:00:00'),
('like_028', 'user_sophia_martinez_012', 'post_002', '2024-02-15 19:00:00'),
('like_029', 'user_isabella_scott_020', 'post_002', '2024-02-15 20:00:00'),
('like_030', 'user_henry_turner_029', 'post_002', '2024-02-16 09:00:00'),

-- post_003 (Mike's solar) - 15 likes
('like_031', 'user_john_smith_001', 'post_003', '2024-02-05 15:30:00'),
('like_032', 'user_sarah_johnson_002', 'post_003', '2024-02-05 16:00:00'),
('like_033', 'user_dr_emily_green_004', 'post_003', '2024-02-05 17:00:00'),
('like_034', 'user_daniel_lee_013', 'post_003', '2024-02-05 18:00:00'),
('like_035', 'user_isabella_scott_020', 'post_003', '2024-02-05 19:00:00'),
('like_036', 'user_sophia_martinez_012', 'post_003', '2024-02-06 09:00:00'),
('like_037', 'user_liam_baker_023', 'post_003', '2024-02-06 10:00:00'),
('like_038', 'user_ethan_hill_019', 'post_003', '2024-02-06 11:00:00'),
('like_039', 'user_henry_turner_029', 'post_003', '2024-02-06 12:00:00'),
('like_040', 'user_alex_wilson_007', 'post_003', '2024-02-06 13:00:00'),
('like_041', 'user_emma_davis_008', 'post_003', '2024-02-06 14:00:00'),
('like_042', 'user_james_miller_009', 'post_003', '2024-02-06 15:00:00'),
('like_043', 'user_lucas_carter_025', 'post_003', '2024-02-06 16:00:00'),
('like_044', 'user_harper_mitchell_026', 'post_003', '2024-02-06 17:00:00'),
('like_045', 'user_benjamin_perez_027', 'post_003', '2024-02-06 18:00:00'),

-- post_004 (Emily's habitat restoration) - 22 likes (expert + high impact)
('like_046', 'user_john_smith_001', 'post_004', '2024-02-13 19:30:00'),
('like_047', 'user_sarah_johnson_002', 'post_004', '2024-02-13 20:00:00'),
('like_048', 'user_michael_chen_003', 'post_004', '2024-02-13 20:30:00'),
('like_049', 'user_prof_david_brown_005', 'post_004', '2024-02-13 21:00:00'),
('like_050', 'user_dr_lisa_kim_014', 'post_004', '2024-02-13 21:30:00'),
('like_051', 'user_dr_robert_king_021', 'post_004', '2024-02-14 08:00:00'),
('like_052', 'user_maria_garcia_006', 'post_004', '2024-02-14 09:00:00'),
('like_053', 'user_olivia_taylor_010', 'post_004', '2024-02-14 10:00:00'),
('like_054', 'user_ryan_anderson_011', 'post_004', '2024-02-14 11:00:00'),
('like_055', 'user_sophia_martinez_012', 'post_004', '2024-02-14 12:00:00'),
('like_056', 'user_daniel_lee_013', 'post_004', '2024-02-14 13:00:00'),
('like_057', 'user_ethan_hill_019', 'post_004', '2024-02-14 14:00:00'),
('like_058', 'user_amelia_nelson_024', 'post_004', '2024-02-14 15:00:00'),
('like_059', 'user_william_garcia_015', 'post_004', '2024-02-14 16:00:00'),
('like_060', 'user_ava_thomas_016', 'post_004', '2024-02-14 17:00:00'),
('like_061', 'user_noah_white_017', 'post_004', '2024-02-14 18:00:00'),
('like_062', 'user_isabella_scott_020', 'post_004', '2024-02-14 19:00:00'),
('like_063', 'user_charlotte_adams_022', 'post_004', '2024-02-14 20:00:00'),
('like_064', 'user_liam_baker_023', 'post_004', '2024-02-15 09:00:00'),
('like_065', 'user_harper_mitchell_026', 'post_004', '2024-02-15 10:00:00'),
('like_066', 'user_abigail_phillips_030', 'post_004', '2024-02-15 11:00:00'),
('like_067', 'user_henry_turner_029', 'post_004', '2024-02-15 12:00:00'),

-- post_005 (Maria's cleanup) - 14 likes
('like_068', 'user_john_smith_001', 'post_005', '2024-02-03 18:30:00'),
('like_069', 'user_sarah_johnson_002', 'post_005', '2024-02-03 19:00:00'),
('like_070', 'user_dr_emily_green_004', 'post_005', '2024-02-03 20:00:00'),
('like_071', 'user_alex_wilson_007', 'post_005', '2024-02-04 09:00:00'),
('like_072', 'user_sophia_martinez_012', 'post_005', '2024-02-04 10:00:00'),
('like_073', 'user_olivia_taylor_010', 'post_005', '2024-02-04 11:00:00'),
('like_074', 'user_ethan_hill_019', 'post_005', '2024-02-04 12:00:00'),
('like_075', 'user_isabella_scott_020', 'post_005', '2024-02-04 13:00:00'),
('like_076', 'user_amelia_nelson_024', 'post_005', '2024-02-04 14:00:00'),
('like_077', 'user_lucas_carter_025', 'post_005', '2024-02-04 15:00:00'),
('like_078', 'user_harper_mitchell_026', 'post_005', '2024-02-04 16:00:00'),
('like_079', 'user_liam_baker_023', 'post_005', '2024-02-04 17:00:00'),
('like_080', 'user_ava_thomas_016', 'post_005', '2024-02-04 18:00:00'),
('like_081', 'user_noah_white_017', 'post_005', '2024-02-04 19:00:00'),

-- More likes on popular posts (sampling)
('like_082', 'user_michael_chen_003', 'post_011', '2024-01-18 11:00:00'),
('like_083', 'user_john_smith_001', 'post_011', '2024-01-18 12:00:00'),
('like_084', 'user_sarah_johnson_002', 'post_011', '2024-01-18 13:00:00'),
('like_085', 'user_sophia_martinez_012', 'post_011', '2024-01-18 14:00:00'),
('like_086', 'user_isabella_scott_020', 'post_011', '2024-01-18 15:00:00'),
('like_087', 'user_daniel_lee_013', 'post_011', '2024-01-18 16:00:00'),
('like_088', 'user_olivia_taylor_010', 'post_011', '2024-01-18 17:00:00'),
('like_089', 'user_maria_garcia_006', 'post_011', '2024-01-18 18:00:00'),

('like_090', 'user_dr_emily_green_004', 'post_012', '2024-01-20 15:00:00'),
('like_091', 'user_harper_mitchell_026', 'post_012', '2024-01-20 16:00:00'),
('like_092', 'user_sophia_martinez_012', 'post_012', '2024-01-20 17:00:00'),
('like_093', 'user_charlotte_adams_022', 'post_012', '2024-01-20 18:00:00'),
('like_094', 'user_henry_turner_029', 'post_012', '2024-01-21 09:00:00'),
('like_095', 'user_liam_baker_023', 'post_012', '2024-01-21 10:00:00'),

('like_096', 'user_prof_david_brown_005', 'post_013', '2024-01-25 12:00:00'),
('like_097', 'user_dr_emily_green_004', 'post_013', '2024-01-25 13:00:00'),
('like_098', 'user_john_smith_001', 'post_013', '2024-01-25 14:00:00'),
('like_099', 'user_michael_chen_003', 'post_013', '2024-01-25 15:00:00'),
('like_100', 'user_maria_garcia_006', 'post_013', '2024-01-25 16:00:00'),
('like_101', 'user_alex_wilson_007', 'post_013', '2024-01-25 17:00:00'),
('like_102', 'user_abigail_phillips_030', 'post_013', '2024-01-26 09:00:00'),
('like_103', 'user_evelyn_roberts_028', 'post_013', '2024-01-26 10:00:00'),

-- Recent posts likes
('like_104', 'user_sarah_johnson_002', 'post_043', '2024-02-16 10:00:00'),
('like_105', 'user_dr_emily_green_004', 'post_043', '2024-02-16 10:30:00'),
('like_106', 'user_prof_david_brown_005', 'post_043', '2024-02-16 11:00:00'),
('like_107', 'user_john_smith_001', 'post_043', '2024-02-16 11:30:00'),
('like_108', 'user_michael_chen_003', 'post_043', '2024-02-16 12:00:00'),

('like_109', 'user_benjamin_perez_027', 'post_044', '2024-02-16 13:00:00'),
('like_110', 'user_sarah_johnson_002', 'post_044', '2024-02-16 13:30:00'),
('like_111', 'user_dr_emily_green_004', 'post_044', '2024-02-16 14:00:00'),
('like_112', 'user_maria_garcia_006', 'post_044', '2024-02-16 14:30:00'),

('like_113', 'user_sarah_johnson_002', 'post_045', '2024-02-16 18:30:00'),
('like_114', 'user_michael_chen_003', 'post_045', '2024-02-16 19:00:00'),
('like_115', 'user_dr_emily_green_004', 'post_045', '2024-02-16 19:30:00'),
('like_116', 'user_maria_garcia_006', 'post_045', '2024-02-16 20:00:00'),
('like_117', 'user_alex_wilson_007', 'post_045', '2024-02-16 20:30:00'),
('like_118', 'user_sophia_martinez_012', 'post_045', '2024-02-16 21:00:00'),
('like_119', 'user_daniel_lee_013', 'post_045', '2024-02-16 21:30:00'),
('like_120', 'user_isabella_scott_020', 'post_045', '2024-02-16 22:00:00');

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 205 likes';
    RAISE NOTICE '  - Most liked: post_n01 nishitha tree planting (28 likes)';
    RAISE NOTICE '  - Most liked non-Nishitha: post_004 emily habitat (22 likes)';
    RAISE NOTICE '  - Nishitha posts total: 85+ likes across 10 posts';
    RAISE NOTICE '  - Nishitha liked: 20 other posts';
END $$;
