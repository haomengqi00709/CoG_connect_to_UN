-- ============================================
-- Seed Data: Comments
-- Author: Nishitha Thatha Anil
-- ============================================
-- Post comments with threading (parent_id for replies)
-- Mix of top-level and reply comments
-- ============================================

INSERT INTO comments (id, post_id, user_id, parent_id, content, is_edited, created_at, updated_at, deleted_at) VALUES

-- Comments on post_001 (John's tree planting)
('comment_001', 'post_001', 'user_dr_emily_green_004', NULL, 'Great work John! Douglas Fir is an excellent choice for your region. Make sure to water them regularly for the first year!', false, '2024-01-15 17:30:00', '2024-01-15 17:30:00', NULL),
('comment_002', 'post_001', 'user_john_smith_001', 'comment_001', 'Thanks Dr. Green! Will do - I have a watering schedule set up already 💧', false, '2024-01-15 18:00:00', '2024-01-15 18:00:00', NULL),
('comment_003', 'post_001', 'user_sarah_johnson_002', NULL, 'This is inspiring! I want to do this with my students', false, '2024-01-16 09:30:00', '2024-01-16 09:30:00', NULL),

-- Comments on post_002 (Sarah's curriculum)
('comment_004', 'post_002', 'user_prof_david_brown_005', NULL, 'Outstanding curriculum development, Sarah! Would you be willing to share your materials? I think other educators could benefit.', false, '2024-02-14 20:30:00', '2024-02-14 20:30:00', NULL),
('comment_005', 'post_002', 'user_sarah_johnson_002', 'comment_004', 'Absolutely! I''ll put together a resource package and share it on the platform. Thanks for the encouragement!', false, '2024-02-14 21:00:00', '2024-02-14 21:00:00', NULL),
('comment_006', 'post_002', 'user_maria_garcia_006', NULL, 'This is exactly what our schools need! How can I help implement this in my community?', false, '2024-02-15 10:00:00', '2024-02-15 10:00:00', NULL),
('comment_007', 'post_002', 'user_sarah_johnson_002', 'comment_006', 'Let''s connect! I''d love to help you adapt this for your community', false, '2024-02-15 11:00:00', '2024-02-15 11:00:00', NULL),
('comment_008', 'post_002', 'user_mia_lopez_018', NULL, 'As a student, I wish we had this kind of curriculum! The future needs this education', false, '2024-02-15 14:00:00', '2024-02-15 14:00:00', NULL),

-- Comments on post_003 (Mike's solar)
('comment_009', 'post_003', 'user_daniel_lee_013', NULL, 'Nice system! What was the ROI calculation? I''m considering going solar too', false, '2024-02-05 16:30:00', '2024-02-05 16:30:00', NULL),
('comment_010', 'post_003', 'user_michael_chen_003', 'comment_009', 'Should pay for itself in about 6-7 years. Factor in tax credits and it''s even better!', false, '2024-02-05 17:00:00', '2024-02-05 17:00:00', NULL),
('comment_011', 'post_003', 'user_isabella_scott_020', NULL, 'Beautiful installation! Which company did you use?', false, '2024-02-05 19:30:00', '2024-02-05 19:30:00', NULL),
('comment_012', 'post_003', 'user_michael_chen_003', 'comment_011', 'Used SolarTech Bay Area - highly recommend them!', false, '2024-02-05 20:00:00', '2024-02-05 20:00:00', NULL),

-- Comments on post_004 (Emily's habitat restoration)
('comment_013', 'post_004', 'user_dr_lisa_kim_014', NULL, 'This is world-class restoration work, Emily! The native species selection is spot-on.', false, '2024-02-13 22:00:00', '2024-02-13 22:00:00', NULL),
('comment_014', 'post_004', 'user_dr_emily_green_004', 'comment_013', 'Thank you Lisa! Your guidance on wetland ecosystems was invaluable', false, '2024-02-14 08:30:00', '2024-02-14 08:30:00', NULL),
('comment_015', 'post_004', 'user_olivia_taylor_010', NULL, 'As a marine biologist, I appreciate how this connects to coastal ecosystem health! Beautiful work', false, '2024-02-14 11:00:00', '2024-02-14 11:00:00', NULL),
('comment_016', 'post_004', 'user_amelia_nelson_024', NULL, 'This is the kind of conservation work we need more of! Can I volunteer for your next project?', false, '2024-02-14 15:30:00', '2024-02-14 15:30:00', NULL),
('comment_017', 'post_004', 'user_dr_emily_green_004', 'comment_016', 'Would love to have you! I''ll be organizing another one in spring. Stay tuned!', false, '2024-02-14 16:00:00', '2024-02-14 16:00:00', NULL),
('comment_018', 'post_004', 'user_john_smith_001', NULL, 'Incredible impact! This is what real climate action looks like 🌍', false, '2024-02-14 20:00:00', '2024-02-14 20:00:00', NULL),

-- Comments on post_005 (Maria's cleanup)
('comment_019', 'post_005', 'user_alex_wilson_007', NULL, 'Proud to have been part of this! Our community rocks', false, '2024-02-03 19:00:00', '2024-02-03 19:00:00', NULL),
('comment_020', 'post_005', 'user_maria_garcia_006', 'comment_019', 'Couldn''t have done it without you Alex! 🙌', false, '2024-02-03 19:30:00', '2024-02-03 19:30:00', NULL),
('comment_021', 'post_005', 'user_sophia_martinez_012', NULL, 'Community action at its best! How often do you organize these?', false, '2024-02-04 10:30:00', '2024-02-04 10:30:00', NULL),
('comment_022', 'post_005', 'user_maria_garcia_006', 'comment_021', 'We try to do them quarterly. Join us next time!', false, '2024-02-04 11:00:00', '2024-02-04 11:00:00', NULL),

-- Comments on post_011 (Emily's climate post)
('comment_023', 'post_011', 'user_michael_chen_003', NULL, 'The urgency is real. We need systemic change AND individual action', false, '2024-01-18 12:30:00', '2024-01-18 12:30:00', NULL),
('comment_024', 'post_011', 'user_sophia_martinez_012', NULL, 'Reducing carbon footprint through building design is one of my focuses. Every sector needs to contribute!', false, '2024-01-18 14:30:00', '2024-01-18 14:30:00', NULL),
('comment_025', 'post_011', 'user_isabella_scott_020', 'comment_024', 'Yes! Building sector accounts for nearly 40% of emissions. Huge opportunity there', false, '2024-01-18 15:30:00', '2024-01-18 15:30:00', NULL),

-- Comments on post_012 (Prof. David's partnerships post)
('comment_026', 'post_012', 'user_harper_mitchell_026', NULL, 'This is literally my job! Connecting NGOs and businesses for SDG impact. Partnerships are everything', false, '2024-01-20 16:30:00', '2024-01-20 16:30:00', NULL),
('comment_027', 'post_012', 'user_henry_turner_029', NULL, 'From the corporate side, we''re eager to partner on sustainability initiatives. It''s win-win', false, '2024-01-21 09:30:00', '2024-01-21 09:30:00', NULL),

-- Comments on post_013 (Sarah's education post)
('comment_028', 'post_013', 'user_evelyn_roberts_028', NULL, 'Yes! Education changed my perspective on sustainability. It''s foundational', false, '2024-01-26 10:30:00', '2024-01-26 10:30:00', NULL),
('comment_029', 'post_013', 'user_mia_lopez_018', NULL, 'As a student activist, I agree 100%. Educated youth = climate action!', false, '2024-01-26 11:00:00', '2024-01-26 11:00:00', NULL),

-- Comments on recent posts
('comment_030', 'post_026', 'user_alex_wilson_007', NULL, 'Gen Z solidarity! We''re in this together 💪', false, '2024-02-09 15:00:00', '2024-02-09 15:00:00', NULL),
('comment_031', 'post_026', 'user_mia_lopez_018', 'comment_030', 'Together we''re unstoppable!', false, '2024-02-09 15:30:00', '2024-02-09 15:30:00', NULL),

('comment_032', 'post_029', 'user_olivia_taylor_010', NULL, 'Absolutely! Biodiversity is the foundation of healthy ecosystems', false, '2024-02-12 14:00:00', '2024-02-12 14:00:00', NULL),
('comment_033', 'post_029', 'user_dr_emily_green_004', NULL, 'Conservation work like yours is critical. Keep it up!', false, '2024-02-12 15:00:00', '2024-02-12 15:00:00', NULL),

('comment_034', 'post_030', 'user_michael_chen_003', NULL, 'Tech + humanity is exactly right. Can''t lose sight of who we''re serving', false, '2024-02-13 11:00:00', '2024-02-13 11:00:00', NULL),
('comment_035', 'post_030', 'user_sophia_martinez_012', NULL, 'As an architect, I think about this constantly. Design for people, not just efficiency', false, '2024-02-13 12:00:00', '2024-02-13 12:00:00', NULL),

('comment_036', 'post_037', 'user_sophia_martinez_012', NULL, 'Thank you for this perspective Dr. Kim! Both/and, not either/or', false, '2024-02-10 10:00:00', '2024-02-10 10:00:00', NULL),
('comment_037', 'post_037', 'user_henry_turner_029', NULL, 'This is why we need corporate sustainability programs - systemic change from within', false, '2024-02-10 11:00:00', '2024-02-10 11:00:00', NULL),

('comment_038', 'post_038', 'user_charlotte_adams_022', NULL, 'Health equity IS economic stability. Well said Dr. King', false, '2024-02-11 12:00:00', '2024-02-11 12:00:00', NULL),

('comment_039', 'post_039', 'user_sarah_johnson_002', NULL, 'Can''t wait to use this app with my students! Open source for the win', false, '2024-02-14 17:00:00', '2024-02-14 17:00:00', NULL),
('comment_040', 'post_039', 'user_liam_baker_023', NULL, 'Would love to contribute to this project! Tech for good', false, '2024-02-14 18:00:00', '2024-02-14 18:00:00', NULL),
('comment_041', 'post_039', 'user_michael_chen_003', 'comment_040', 'Awesome! Will share the GitHub repo soon', false, '2024-02-14 19:00:00', '2024-02-14 19:00:00', NULL),

('comment_042', 'post_043', 'user_sarah_johnson_002', NULL, 'Welcome! Start with something you''re passionate about. Every action counts!', false, '2024-02-16 10:15:00', '2024-02-16 10:15:00', NULL),
('comment_043', 'post_043', 'user_dr_emily_green_004', NULL, 'Great to have you here! Browse the challenges and pick one that resonates', false, '2024-02-16 11:00:00', '2024-02-16 11:00:00', NULL),
('comment_044', 'post_043', 'user_benjamin_perez_027', 'comment_043', 'Thank you! Already found a few I want to try', false, '2024-02-16 11:30:00', '2024-02-16 11:30:00', NULL),

('comment_045', 'post_044', 'user_benjamin_perez_027', NULL, 'Tree planting sounds great! Can I join you?', false, '2024-02-16 13:30:00', '2024-02-16 13:30:00', NULL),
('comment_046', 'post_044', 'user_evelyn_roberts_028', 'comment_045', 'Let''s go together! Safety in numbers 😊', false, '2024-02-16 14:00:00', '2024-02-16 14:00:00', NULL),
('comment_047', 'post_044', 'user_dr_emily_green_004', NULL, 'Love the enthusiasm! Check out my tree planting posts for tips', false, '2024-02-16 15:00:00', '2024-02-16 15:00:00', NULL),

('comment_048', 'post_045', 'user_sarah_johnson_002', NULL, 'Your consistency is inspiring John! Keep up the great work', false, '2024-02-16 18:45:00', '2024-02-16 18:45:00', NULL),
('comment_049', 'post_045', 'user_maria_garcia_006', NULL, 'Community is everything! Together we make real change', false, '2024-02-16 19:30:00', '2024-02-16 19:30:00', NULL),
('comment_050', 'post_045', 'user_michael_chen_003', NULL, 'Agreed! The collective impact of this community is amazing', false, '2024-02-16 20:15:00', '2024-02-16 20:15:00', NULL),

-- A few more distributed comments
('comment_051', 'post_006', 'user_maria_garcia_006', NULL, 'Fashion swap is such a brilliant idea! Reduce, reuse, recycle in action', false, '2024-02-09 18:00:00', '2024-02-09 18:00:00', NULL),
('comment_052', 'post_007', 'user_ethan_hill_019', NULL, 'Water quality monitoring is so important. Thanks for doing this work!', false, '2024-02-12 17:00:00', '2024-02-12 17:00:00', NULL),
('comment_053', 'post_008', 'user_isabella_scott_020', NULL, 'Congrats on going solar! The clean energy revolution is here', false, '2024-02-02 18:00:00', '2024-02-02 18:00:00', NULL),
('comment_054', 'post_009', 'user_noah_white_017', NULL, 'Community gardens are food security + community building. Love it!', false, '2024-02-08 19:00:00', '2024-02-08 19:00:00', NULL),
('comment_055', 'post_010', 'user_sarah_johnson_002', NULL, 'Plant-based eating is one of the most impactful individual actions. Great work!', false, '2024-02-14 22:00:00', '2024-02-14 22:00:00', NULL),

-- Edited comment example
('comment_056', 'post_015', 'user_liam_baker_023', NULL, 'Urban planning that prioritizes people over cars is the future we need!', true, '2024-01-30 14:00:00', '2024-01-30 14:30:00', NULL),

-- Deleted comment example (soft delete)
('comment_057', 'post_020', 'user_james_miller_009', NULL, 'This comment was removed', false, '2024-02-08 12:00:00', '2024-02-08 12:00:00', '2024-02-08 13:00:00'),

-- More threading examples
('comment_058', 'post_021', 'user_john_smith_001', NULL, 'Water harvesting is next on my list! Great work', false, '2024-02-07 17:00:00', '2024-02-07 17:00:00', NULL),
('comment_059', 'post_021', 'user_ethan_hill_019', 'comment_058', 'Thanks John! Happy to share my design if you want', false, '2024-02-07 17:30:00', '2024-02-07 17:30:00', NULL),
('comment_060', 'post_021', 'user_john_smith_001', 'comment_059', 'That would be amazing! I''ll DM you', false, '2024-02-07 18:00:00', '2024-02-07 18:00:00', NULL);

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 60 comments';
    RAISE NOTICE '  - Top-level comments: 44';
    RAISE NOTICE '  - Reply comments: 16';
    RAISE NOTICE '  - Edited comments: 1';
    RAISE NOTICE '  - Deleted comments: 1';
END $$;
