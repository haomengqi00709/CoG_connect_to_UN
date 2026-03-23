-- ============================================
-- Seed Data: Post Images
-- Author: Nishitha Thatha Anil
-- ============================================
-- Images attached to posts (not all posts have images)
-- Challenge completion posts typically have proof images
-- ============================================

INSERT INTO post_images (id, post_id, key, url, created_at) VALUES

-- ============================================
-- Nishitha Anil's post images (2 per post)
-- ============================================
('img_n01', 'post_n01', 'nishitha/trees_001_1.jpg', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800', '2023-11-10 11:00:00'),
('img_n02', 'post_n01', 'nishitha/trees_001_2.jpg', 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800', '2023-11-10 11:00:00'),

('img_n03', 'post_n02', 'nishitha/education_001_1.jpg', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800', '2023-11-20 15:00:00'),
('img_n04', 'post_n02', 'nishitha/education_001_2.jpg', 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800', '2023-11-20 15:00:00'),

('img_n05', 'post_n03', 'nishitha/solar_001_1.jpg', 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800', '2023-12-05 16:00:00'),
('img_n06', 'post_n03', 'nishitha/solar_001_2.jpg', 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=800', '2023-12-05 16:00:00'),

('img_n07', 'post_n04', 'nishitha/water_001_1.jpg', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800', '2023-12-15 12:00:00'),
('img_n08', 'post_n04', 'nishitha/water_001_2.jpg', 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800', '2023-12-15 12:00:00'),

('img_n09', 'post_n05', 'nishitha/food_001_1.jpg', 'https://images.unsplash.com/photo-1593113630400-ea4288922497?w=800', '2024-01-08 17:00:00'),
('img_n10', 'post_n05', 'nishitha/food_001_2.jpg', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800', '2024-01-08 17:00:00'),

('img_n11', 'post_n06', 'nishitha/health_001_1.jpg', 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800', '2024-01-18 15:00:00'),
('img_n12', 'post_n06', 'nishitha/health_001_2.jpg', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800', '2024-01-18 15:00:00'),

('img_n13', 'post_n07', 'nishitha/coding_001_1.jpg', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800', '2024-01-28 13:00:00'),
('img_n14', 'post_n07', 'nishitha/coding_001_2.jpg', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800', '2024-01-28 13:00:00'),

('img_n15', 'post_n08', 'nishitha/cycling_001_1.jpg', 'https://images.unsplash.com/photo-1571333250630-f0230c320b6d?w=800', '2024-02-05 11:00:00'),
('img_n16', 'post_n08', 'nishitha/cycling_001_2.jpg', 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800', '2024-02-05 11:00:00'),

('img_n17', 'post_n09', 'nishitha/partnerships_001_1.jpg', 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800', '2024-02-10 14:00:00'),
('img_n18', 'post_n09', 'nishitha/partnerships_001_2.jpg', 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800', '2024-02-10 14:00:00'),

('img_n19', 'post_n10', 'nishitha/wetland_001_1.jpg', 'https://images.unsplash.com/photo-1484402628941-0bb40fc029e7?w=800', '2024-02-16 16:00:00'),
('img_n20', 'post_n10', 'nishitha/wetland_001_2.jpg', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800', '2024-02-16 16:00:00'),

-- Challenge completion post images
('img_001', 'post_001', 'trees/john_001_1.jpg', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800', '2024-01-15 15:00:00'),
('img_002', 'post_001', 'trees/john_001_2.jpg', 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800', '2024-01-15 15:00:00'),

('img_003', 'post_002', 'education/sarah_001.jpg', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800', '2024-02-14 18:00:00'),

('img_004', 'post_003', 'solar/mike_001_1.jpg', 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800', '2024-02-05 15:00:00'),
('img_005', 'post_003', 'solar/mike_001_2.jpg', 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=800', '2024-02-05 15:00:00'),

('img_006', 'post_004', 'habitat/emily_001_1.jpg', 'https://images.unsplash.com/photo-1484402628941-0bb40fc029e7?w=800', '2024-02-13 19:00:00'),
('img_007', 'post_004', 'habitat/emily_001_2.jpg', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800', '2024-02-13 19:00:00'),
('img_008', 'post_004', 'habitat/emily_001_3.jpg', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800', '2024-02-13 19:00:00'),

('img_009', 'post_005', 'cleanup/maria_001_1.jpg', 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=800', '2024-02-03 18:00:00'),
('img_010', 'post_005', 'cleanup/maria_001_2.jpg', 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800', '2024-02-03 18:00:00'),

('img_011', 'post_006', 'fashion/alex_001.jpg', 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800', '2024-02-09 17:00:00'),

('img_012', 'post_007', 'water/olivia_001_1.jpg', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800', '2024-02-12 16:00:00'),
('img_013', 'post_007', 'water/olivia_001_2.jpg', 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800', '2024-02-12 16:00:00'),

('img_014', 'post_008', 'solar/daniel_001.jpg', 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800', '2024-02-02 17:00:00'),

('img_015', 'post_009', 'garden/william_001_1.jpg', 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=800', '2024-02-08 18:00:00'),
('img_016', 'post_009', 'garden/william_001_2.jpg', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800', '2024-02-08 18:00:00'),

('img_017', 'post_010', 'food/noah_001.jpg', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800', '2024-02-14 21:00:00'),

-- General post images
('img_018', 'post_011', 'climate/general_001.jpg', 'https://images.unsplash.com/photo-1569163139394-de4798aa62b4?w=800', '2024-01-18 10:00:00'),

('img_019', 'post_015', 'cities/sophia_001.jpg', 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800', '2024-01-30 13:00:00'),

('img_020', 'post_016', 'energy/isabella_001.jpg', 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800', '2024-02-01 10:00:00'),

-- More challenge post images
('img_021', 'post_021', 'water/ethan_002_1.jpg', 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800', '2024-02-07 16:00:00'),
('img_022', 'post_021', 'water/ethan_002_2.jpg', 'https://images.unsplash.com/photo-1617396900799-f4ec2b43c7ae?w=800', '2024-02-07 16:00:00'),

('img_023', 'post_022', 'campaign/emily_002.jpg', 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800', '2024-02-08 17:00:00'),

('img_024', 'post_024', 'food/noah_002.jpg', 'https://images.unsplash.com/photo-1593113630400-ea4288922497?w=800', '2024-02-06 17:00:00'),

('img_025', 'post_025', 'food/abigail_001.jpg', 'https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?w=800', '2024-02-14 17:00:00'),

-- More recent images
('img_026', 'post_029', 'wildlife/amelia_001.jpg', 'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?w=800', '2024-02-12 13:00:00'),

('img_027', 'post_030', 'cities/liam_001.jpg', 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800', '2024-02-13 10:00:00'),

('img_028', 'post_032', 'transport/sophia_002.jpg', 'https://images.unsplash.com/photo-1571333250630-f0230c320b6d?w=800', '2024-02-14 09:30:00'),

('img_029', 'post_042', 'trees/amelia_002.jpg', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800', '2024-02-13 15:00:00'),

('img_030', 'post_045', 'community/john_002.jpg', 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800', '2024-02-16 18:00:00');

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 50 post images';
    RAISE NOTICE '  - Images for 30 different posts';
    RAISE NOTICE '  - Nishitha posts: 20 images (2 per post)';
    RAISE NOTICE '  - Average 1.5 images per post (of those with images)';
END $$;
