-- ============================================
-- Seed Data: Users
-- Author: Nishitha Thatha Anil
-- ============================================
-- Creates 31 diverse users:
-- - Mix of regular users and experts
-- - Some OAuth users (Google)
-- - Varied points and verification status
-- ============================================
-- DEFAULT PASSWORD FOR ALL USERS: password123
-- ============================================

INSERT INTO users (id, email, username, password, name, avatar_url, bio, sdg_points, is_verified, user_type, password_setup_required, google_id, created_at) VALUES

-- ============================================
-- TOP CONTRIBUTOR
-- ============================================
('user_nishitha_anil_000', 'nishitha@example.com', 'nishitha_anil', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Nishitha Anil', 'https://0.gravatar.com/avatar/56c6aa0d3c0247832797ab6a77728faa2af9c719bca9d3abf1036a7afa8675b0?size=512&d=initials', 'SDG platform creator and sustainability advocate. Driving impact across all 17 goals through technology and community action.', 15800, true, 'ADMIN', false, NULL, '2025-10-01 08:00:00'),

-- Regular verified users with high points
('user_john_smith_001', 'john.smith@example.com', 'john_smith', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'John Smith', 'https://i.pravatar.cc/150?img=1', 'Passionate about climate action and renewable energy. Engineer by day, environmental advocate by night.', 2850, true, 'USER', false, NULL, '2025-12-15 10:30:00'),

('user_sarah_johnson_002', 'sarah.johnson@example.com', 'sarah_j', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Sarah Johnson', 'https://i.pravatar.cc/150?img=2', 'Teacher committed to quality education for all. SDG 4 champion!', 3200, true, 'USER', false, NULL, '2025-12-20 14:22:00'),

('user_michael_chen_003', 'michael.chen@example.com', 'mike_chen', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Michael Chen', 'https://i.pravatar.cc/150?img=3', 'Tech entrepreneur focused on innovation and sustainable cities.', 4100, true, 'USER', false, NULL, '2025-12-22 09:15:00'),

-- Expert users (can verify challenges)
('user_dr_emily_green_004', 'emily.green@example.com', 'dr_emily', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Dr. Emily Green', 'https://i.pravatar.cc/150?img=4', 'Environmental scientist and sustainability consultant. PhD in Climate Science.', 5600, true, 'EXPERT', false, NULL, '2025-11-10 08:00:00'),

('user_prof_david_brown_005', 'david.brown@example.com', 'prof_david', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Prof. David Brown', 'https://i.pravatar.cc/150?img=5', 'University professor specializing in sustainable development and SDG research.', 4800, true, 'EXPERT', false, NULL, '2025-11-25 11:45:00'),

-- OAuth users (Google login)
('user_maria_garcia_006', 'maria.garcia@gmail.com', 'maria_g', NULL, 'Maria Garcia', 'https://i.pravatar.cc/150?img=6', 'Community organizer fighting poverty and inequality.', 1850, true, 'USER', true, 'google_110234567890123456789', '2026-01-05 16:30:00'),

('user_alex_wilson_007', 'alex.wilson@gmail.com', 'alex_wilson', NULL, 'Alex Wilson', 'https://i.pravatar.cc/150?img=7', 'Youth activist for gender equality and social justice.', 2400, true, 'USER', true, 'google_110234567890123456790', '2026-01-08 10:20:00'),

-- New users with low points
('user_emma_davis_008', 'emma.davis@example.com', 'emma_d', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Emma Davis', 'https://i.pravatar.cc/150?img=8', 'Just getting started with my SDG journey!', 250, true, 'USER', false, NULL, '2026-02-01 13:15:00'),

('user_james_miller_009', 'james.miller@example.com', 'james_m', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'James Miller', 'https://i.pravatar.cc/150?img=9', 'Entrepreneur interested in responsible consumption.', 180, false, 'USER', false, NULL, '2026-02-03 09:40:00'),

('user_olivia_taylor_010', 'olivia.taylor@example.com', 'olivia_t', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Olivia Taylor', 'https://i.pravatar.cc/150?img=10', 'Marine biologist passionate about life below water.', 420, true, 'USER', false, NULL, '2026-02-05 11:25:00'),

-- More diverse users
('user_ryan_anderson_011', 'ryan.anderson@example.com', 'ryan_a', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Ryan Anderson', 'https://i.pravatar.cc/150?img=11', 'Fitness coach promoting good health and well-being.', 1650, true, 'USER', false, NULL, '2025-12-28 15:30:00'),

('user_sophia_martinez_012', 'sophia.martinez@example.com', 'sophia_m', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Sophia Martinez', 'https://i.pravatar.cc/150?img=12', 'Architect designing sustainable cities and communities.', 2900, true, 'USER', false, NULL, '2026-01-02 10:15:00'),

('user_daniel_lee_013', 'daniel.lee@example.com', 'daniel_lee', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Daniel Lee', 'https://i.pravatar.cc/150?img=13', 'Clean energy advocate and solar panel installer.', 3100, true, 'USER', false, NULL, '2026-01-05 14:20:00'),

-- Expert OAuth user
('user_dr_lisa_kim_014', 'lisa.kim@gmail.com', 'dr_lisa', NULL, 'Dr. Lisa Kim', 'https://i.pravatar.cc/150?img=14', 'Environmental policy expert and SDG advisor. 15+ years experience.', 6200, true, 'EXPERT', true, 'google_110234567890123456791', '2025-11-15 09:00:00'),

-- More regular users
('user_william_garcia_015', 'william.garcia@example.com', 'will_g', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'William Garcia', 'https://i.pravatar.cc/150?img=15', 'Farmer practicing sustainable agriculture.', 1980, true, 'USER', false, NULL, '2025-12-05 08:45:00'),

('user_ava_thomas_016', 'ava.thomas@example.com', 'ava_t', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Ava Thomas', 'https://i.pravatar.cc/150?img=16', 'Social worker focused on no poverty initiatives.', 2250, true, 'USER', false, NULL, '2026-01-10 12:30:00'),

('user_noah_white_017', 'noah.white@example.com', 'noah_w', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Noah White', 'https://i.pravatar.cc/150?img=17', 'Chef promoting zero hunger through community kitchens.', 1750, true, 'USER', false, NULL, '2026-01-12 16:10:00'),

('user_mia_lopez_018', 'mia.lopez@gmail.com', 'mia_l', NULL, 'Mia Lopez', 'https://i.pravatar.cc/150?img=18', 'Student activist for climate action. Gen Z making a difference!', 890, true, 'USER', true, 'google_110234567890123456792', '2026-02-02 10:55:00'),

('user_ethan_hill_019', 'ethan.hill@example.com', 'ethan_h', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Ethan Hill', 'https://i.pravatar.cc/150?img=19', 'Water conservation specialist.', 2100, true, 'USER', false, NULL, '2026-02-04 14:40:00'),

('user_isabella_scott_020', 'isabella.scott@example.com', 'bella_s', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Isabella Scott', 'https://i.pravatar.cc/150?img=20', 'Renewable energy researcher and consultant.', 3400, true, 'USER', false, NULL, '2026-02-06 09:20:00'),

-- Additional experts
('user_dr_robert_king_021', 'robert.king@example.com', 'dr_king', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Dr. Robert King', 'https://i.pravatar.cc/150?img=21', 'Public health expert specializing in global health initiatives.', 5100, true, 'EXPERT', false, NULL, '2025-11-20 08:30:00'),

-- More diverse users
('user_charlotte_adams_022', 'charlotte.adams@example.com', 'char_a', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Charlotte Adams', 'https://i.pravatar.cc/150?img=22', 'Economic development specialist promoting decent work.', 2600, true, 'USER', false, NULL, '2025-12-18 11:45:00'),

('user_liam_baker_023', 'liam.baker@example.com', 'liam_b', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Liam Baker', 'https://i.pravatar.cc/150?img=23', 'Tech innovator working on smart city solutions.', 3700, true, 'USER', false, NULL, '2025-12-25 15:20:00'),

('user_amelia_nelson_024', 'amelia.nelson@gmail.com', 'amelia_n', NULL, 'Amelia Nelson', 'https://i.pravatar.cc/150?img=24', 'Wildlife conservationist protecting life on land.', 1550, true, 'USER', true, 'google_110234567890123456793', '2026-01-15 13:15:00'),

('user_lucas_carter_025', 'lucas.carter@example.com', 'lucas_c', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Lucas Carter', 'https://i.pravatar.cc/150?img=25', 'Peace activist and conflict resolution mediator.', 1890, true, 'USER', false, NULL, '2026-01-18 10:30:00'),

('user_harper_mitchell_026', 'harper.mitchell@example.com', 'harper_m', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Harper Mitchell', 'https://i.pravatar.cc/150?img=26', 'Partnership coordinator connecting NGOs and businesses.', 2750, true, 'USER', false, NULL, '2026-01-20 16:45:00'),

-- Recent joiners
('user_benjamin_perez_027', 'benjamin.perez@example.com', 'ben_p', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Benjamin Perez', NULL, NULL, 0, false, 'USER', false, NULL, '2026-02-08 09:00:00'),

('user_evelyn_roberts_028', 'evelyn.roberts@example.com', 'evelyn_r', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Evelyn Roberts', NULL, 'New to SDGs but eager to learn and contribute!', 50, false, 'USER', false, NULL, '2026-02-10 11:30:00'),

('user_henry_turner_029', 'henry.turner@gmail.com', 'henry_t', NULL, 'Henry Turner', 'https://i.pravatar.cc/150?img=29', 'Corporate sustainability manager.', 1200, true, 'USER', true, 'google_110234567890123456794', '2026-02-07 14:20:00'),

('user_abigail_phillips_030', 'abigail.phillips@example.com', 'abi_p', '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22', 'Abigail Phillips', 'https://i.pravatar.cc/150?img=30', 'Educator and SDG advocate inspiring the next generation.', 2350, true, 'USER', false, NULL, '2026-02-09 10:15:00');

-- Update sequences (not needed for VARCHAR IDs, but good practice)
-- No sequence to update since we're using VARCHAR with custom generation

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 31 users';
    RAISE NOTICE '  - Regular users: 24';
    RAISE NOTICE '  - Expert users: 7';
    RAISE NOTICE '  - OAuth users: 6';
    RAISE NOTICE '  - Verified users: 28';
    RAISE NOTICE '  - Top contributor: nishitha_anil (15800 pts)';
END $$;
