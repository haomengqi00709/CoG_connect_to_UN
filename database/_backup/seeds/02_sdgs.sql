-- ============================================
-- Seed Data: SDGs (Sustainable Development Goals)
-- Author: Nishitha Thatha Anil
-- ============================================
-- Official 17 UN Sustainable Development Goals
-- with official names, descriptions, and colors
-- ============================================

INSERT INTO sdgs (id, sdg_number, name, description, color, icon, created_at, updated_at) VALUES

('sdg_001_no_poverty', 1, 'No Poverty', 'End poverty in all its forms everywhere. Eradicating poverty in all its forms remains one of the greatest challenges facing humanity.', '#E5243B', 'goal-1.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_002_zero_hunger', 2, 'Zero Hunger', 'End hunger, achieve food security and improved nutrition and promote sustainable agriculture. The number of undernourished people has dropped by almost half in the past two decades.', '#DDA63A', 'goal-2.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_003_good_health', 3, 'Good Health and Well-being', 'Ensure healthy lives and promote well-being for all at all ages. Ensuring healthy lives and promoting well-being is essential to sustainable development.', '#4C9F38', 'goal-3.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_004_quality_education', 4, 'Quality Education', 'Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all. Education is the key that will allow many other SDGs to be achieved.', '#C5192D', 'goal-4.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_005_gender_equality', 5, 'Gender Equality', 'Achieve gender equality and empower all women and girls. Gender equality is not only a fundamental human right but a necessary foundation for a peaceful, prosperous and sustainable world.', '#FF3A21', 'goal-5.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_006_clean_water', 6, 'Clean Water and Sanitation', 'Ensure availability and sustainable management of water and sanitation for all. Water scarcity affects more than 40% of the global population.', '#26BDE2', 'goal-6.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_007_affordable_energy', 7, 'Affordable and Clean Energy', 'Ensure access to affordable, reliable, sustainable and modern energy for all. Energy is central to nearly every major challenge and opportunity.', '#FCC30B', 'goal-7.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_008_decent_work', 8, 'Decent Work and Economic Growth', 'Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all. Economic growth must be inclusive to provide sustainable jobs and promote equality.', '#A21942', 'goal-8.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_009_innovation', 9, 'Industry, Innovation and Infrastructure', 'Build resilient infrastructure, promote inclusive and sustainable industrialization and foster innovation. Investments in infrastructure are crucial to achieving sustainable development.', '#FD6925', 'goal-9.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_010_reduced_inequalities', 10, 'Reduced Inequalities', 'Reduce inequality within and among countries. The international community has made significant strides towards lifting people out of poverty.', '#DD1367', 'goal-10.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_011_sustainable_cities', 11, 'Sustainable Cities and Communities', 'Make cities and human settlements inclusive, safe, resilient and sustainable. More than half of the world''s population now live in urban areas.', '#FD9D24', 'goal-11.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_012_responsible_consumption', 12, 'Responsible Consumption and Production', 'Ensure sustainable consumption and production patterns. Achieving economic growth and sustainable development requires urgently reducing our ecological footprint.', '#BF8B2E', 'goal-12.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_013_climate_action', 13, 'Climate Action', 'Take urgent action to combat climate change and its impacts. Climate change is a global challenge that affects everyone, everywhere.', '#3F7E44', 'goal-13.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_014_life_below_water', 14, 'Life Below Water', 'Conserve and sustainably use the oceans, seas and marine resources for sustainable development. The ocean drives global systems that make the Earth habitable for humankind.', '#0A97D9', 'goal-14.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_015_life_on_land', 15, 'Life on Land', 'Protect, restore and promote sustainable use of terrestrial ecosystems, sustainably manage forests, combat desertification and halt biodiversity loss. Forests cover 30% of the Earth''s surface and are home to 80% of terrestrial biodiversity.', '#56C02B', 'goal-15.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_016_peace_justice', 16, 'Peace, Justice and Strong Institutions', 'Promote peaceful and inclusive societies for sustainable development, provide access to justice for all and build effective, accountable institutions. Peace, stability, human rights and effective governance based on the rule of law are important conduits for sustainable development.', '#00689D', 'goal-16.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),

('sdg_017_partnerships', 17, 'Partnerships for the Goals', 'Strengthen the means of implementation and revitalize the global partnership for sustainable development. A successful sustainable development agenda requires partnerships between governments, the private sector and civil society.', '#19486A', 'goal-17.svg', '2024-01-01 00:00:00', '2024-01-01 00:00:00');

-- Summary
DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 17 SDGs';
    RAISE NOTICE '  - All official UN Sustainable Development Goals';
    RAISE NOTICE '  - With official colors and descriptions';
END $$;
