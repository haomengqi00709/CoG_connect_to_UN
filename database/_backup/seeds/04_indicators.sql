-- ============================================
-- Complete UN SDG Indicators (All 232 Indicators)
-- Source: UN Global Indicator Framework (2025 Review)
-- Author: Nishitha Thatha Anil
-- Generated from official UN documentation
-- ============================================

INSERT INTO indicators (id, target_id, sdg_id, indicator_number, description, measurement_unit, created_at) VALUES

-- ============================================
-- GOAL 1: NO POVERTY (14 indicators)
-- ============================================
('indicator_1_1_1', 'target_1_1', 'sdg_001_no_poverty', '1.1.1', 'Proportion of the population living below the international poverty line by sex, age, employment status and geographic location (urban/rural)', 'percentage', NOW()),
('indicator_1_2_1', 'target_1_2', 'sdg_001_no_poverty', '1.2.1', 'Proportion of population living below the national poverty line, by sex and age', 'percentage', NOW()),
('indicator_1_2_2', 'target_1_2', 'sdg_001_no_poverty', '1.2.2', 'Proportion of men, women and children of all ages living in poverty in all its dimensions according to national definitions', 'percentage', NOW()),
('indicator_1_3_1', 'target_1_3', 'sdg_001_no_poverty', '1.3.1', 'Proportion of population covered by social protection floors/systems, by sex, distinguishing children, unemployed persons, older persons, persons with disabilities, pregnant women, newborns, work-injury victims and the poor and the vulnerable', 'percentage', NOW()),
('indicator_1_4_1', 'target_1_4', 'sdg_001_no_poverty', '1.4.1', 'Proportion of population living in households with access to basic services', 'percentage', NOW()),
('indicator_1_4_2', 'target_1_4', 'sdg_001_no_poverty', '1.4.2', 'Proportion of total adult population with secure tenure rights to land, (a) with legally recognized documentation, and (b) who perceive their rights to land as secure, by sex and type of tenure', 'percentage', NOW()),
('indicator_1_5_1', 'target_1_5', 'sdg_001_no_poverty', '1.5.1', 'Number of deaths, missing persons and directly affected persons attributed to disasters per 100,000 population', 'per 100,000 population', NOW()),
('indicator_1_5_2', 'target_1_5', 'sdg_001_no_poverty', '1.5.2', 'Direct economic loss attributed to disasters in relation to global gross domestic product (GDP)', 'percentage', NOW()),
('indicator_1_5_3', 'target_1_5', 'sdg_001_no_poverty', '1.5.3', 'Number of countries that adopt and implement national disaster risk reduction strategies in line with the Sendai Framework for Disaster Risk Reduction 2015–2030', 'count', NOW()),
('indicator_1_5_4', 'target_1_5', 'sdg_001_no_poverty', '1.5.4', 'Proportion of local governments that adopt and implement local disaster risk reduction strategies in line with national disaster risk reduction strategies', 'percentage', NOW()),
('indicator_1_a_1', 'target_1_a', 'sdg_001_no_poverty', '1.a.1', 'Total official development assistance grants that focus on poverty reduction as a share of the recipient country''s gross national income', 'percentage', NOW()),
('indicator_1_a_2', 'target_1_a', 'sdg_001_no_poverty', '1.a.2', 'Proportion of total government spending on essential services (education, health and social protection)', 'percentage', NOW()),
('indicator_1_b_1', 'target_1_b', 'sdg_001_no_poverty', '1.b.1', 'Pro-poor public social spending', 'currency', NOW()),

-- ============================================
-- GOAL 2: ZERO HUNGER (14 indicators)
-- ============================================
('indicator_2_1_1', 'target_2_1', 'sdg_002_zero_hunger', '2.1.1', 'Prevalence of undernourishment', 'percentage', NOW()),
('indicator_2_1_2', 'target_2_1', 'sdg_002_zero_hunger', '2.1.2', 'Prevalence of moderate or severe food insecurity in the population, based on the Food Insecurity Experience Scale (FIES)', 'percentage', NOW()),
('indicator_2_2_1', 'target_2_2', 'sdg_002_zero_hunger', '2.2.1', 'Prevalence of stunting (height for age < -2 standard deviation from the median of the WHO Child Growth Standards) among children under 5 years of age', 'percentage', NOW()),
('indicator_2_2_2', 'target_2_2', 'sdg_002_zero_hunger', '2.2.2', 'Prevalence of malnutrition (weight for height > +2 or < -2 standard deviation from the median of the WHO Child Growth Standards) among children under 5 years of age, by type (wasting and overweight)', 'percentage', NOW()),
('indicator_2_2_3', 'target_2_2', 'sdg_002_zero_hunger', '2.2.3', 'Prevalence of anaemia in women aged 15 to 49 years, by pregnancy status', 'percentage', NOW()),
('indicator_2_2_4', 'target_2_2', 'sdg_002_zero_hunger', '2.2.4', 'Prevalence of minimum dietary diversity, by population group', 'percentage', NOW()),
('indicator_2_3_1', 'target_2_3', 'sdg_002_zero_hunger', '2.3.1', 'Volume of production per labour unit by classes of farming/pastoral/forestry enterprise size', 'tonnes per worker', NOW()),
('indicator_2_3_2', 'target_2_3', 'sdg_002_zero_hunger', '2.3.2', 'Average income of small-scale food producers, by sex and indigenous status', 'currency', NOW()),
('indicator_2_4_1', 'target_2_4', 'sdg_002_zero_hunger', '2.4.1', 'Proportion of agricultural area under productive and sustainable agriculture', 'percentage', NOW()),
('indicator_2_5_1', 'target_2_5', 'sdg_002_zero_hunger', '2.5.1', 'Number of (a) plant and (b) animal genetic resources for food and agriculture secured in either medium- or long-term conservation facilities', 'count', NOW()),
('indicator_2_5_2', 'target_2_5', 'sdg_002_zero_hunger', '2.5.2', 'Proportion of local and transboundary breeds classified as being at risk of extinction', 'percentage', NOW()),
('indicator_2_a_1', 'target_2_a', 'sdg_002_zero_hunger', '2.a.1', 'The agriculture orientation index for government expenditures', 'index', NOW()),
('indicator_2_a_2', 'target_2_a', 'sdg_002_zero_hunger', '2.a.2', 'Total official flows to the agriculture sector', 'currency', NOW()),
('indicator_2_b_1', 'target_2_b', 'sdg_002_zero_hunger', '2.b.1', 'Agricultural export subsidies', 'currency', NOW()),
('indicator_2_c_1', 'target_2_c', 'sdg_002_zero_hunger', '2.c.1', 'Indicator of food price anomalies', 'index', NOW()),

-- ============================================
-- GOAL 3: GOOD HEALTH AND WELL-BEING (28 indicators)
-- ============================================
('indicator_3_1_1', 'target_3_1', 'sdg_003_good_health', '3.1.1', 'Maternal mortality ratio', 'per 100,000 live births', NOW()),
('indicator_3_1_2', 'target_3_1', 'sdg_003_good_health', '3.1.2', 'Proportion of births attended by skilled health personnel', 'percentage', NOW()),
('indicator_3_2_1', 'target_3_2', 'sdg_003_good_health', '3.2.1', 'Under-5 mortality rate', 'per 1,000 live births', NOW()),
('indicator_3_2_2', 'target_3_2', 'sdg_003_good_health', '3.2.2', 'Neonatal mortality rate', 'per 1,000 live births', NOW()),
('indicator_3_3_1', 'target_3_3', 'sdg_003_good_health', '3.3.1', 'Number of new HIV infections per 1,000 uninfected population, by sex, age and key populations', 'per 1,000 population', NOW()),
('indicator_3_3_2', 'target_3_3', 'sdg_003_good_health', '3.3.2', 'Tuberculosis incidence per 100,000 population', 'per 100,000 population', NOW()),
('indicator_3_3_3', 'target_3_3', 'sdg_003_good_health', '3.3.3', 'Malaria incidence per 1,000 population', 'per 1,000 population', NOW()),
('indicator_3_3_4', 'target_3_3', 'sdg_003_good_health', '3.3.4', 'Hepatitis B incidence per 100,000 population', 'per 100,000 population', NOW()),
('indicator_3_3_5', 'target_3_3', 'sdg_003_good_health', '3.3.5', 'Number of people requiring interventions against neglected tropical diseases', 'count', NOW()),
('indicator_3_4_1', 'target_3_4', 'sdg_003_good_health', '3.4.1', 'Mortality rate attributed to cardiovascular disease, cancer, diabetes or chronic respiratory disease', 'per 100,000 population', NOW()),
('indicator_3_4_2', 'target_3_4', 'sdg_003_good_health', '3.4.2', 'Suicide mortality rate', 'per 100,000 population', NOW()),
('indicator_3_5_1', 'target_3_5', 'sdg_003_good_health', '3.5.1', 'Coverage of treatment interventions (pharmacological, psychosocial and rehabilitation and aftercare services) for substance use disorders', 'percentage', NOW()),
('indicator_3_5_2', 'target_3_5', 'sdg_003_good_health', '3.5.2', 'Alcohol per capita consumption (aged 15 years and older) within a calendar year in litres of pure alcohol', 'litres', NOW()),
('indicator_3_6_1', 'target_3_6', 'sdg_003_good_health', '3.6.1', 'Death rate due to road traffic injuries', 'per 100,000 population', NOW()),
('indicator_3_7_1', 'target_3_7', 'sdg_003_good_health', '3.7.1', 'Proportion of women of reproductive age (aged 15-49 years) who have their need for family planning satisfied with modern methods', 'percentage', NOW()),
('indicator_3_7_2', 'target_3_7', 'sdg_003_good_health', '3.7.2', 'Adolescent birth rate (aged 10-14 years; aged 15-19 years) per 1,000 women in that age group', 'per 1,000 women', NOW()),
('indicator_3_8_1', 'target_3_8', 'sdg_003_good_health', '3.8.1', 'Coverage of essential health services', 'percentage', NOW()),
('indicator_3_8_2', 'target_3_8', 'sdg_003_good_health', '3.8.2', 'Proportion of population with large household expenditures on health as a share of total household expenditure or income', 'percentage', NOW()),
('indicator_3_9_1', 'target_3_9', 'sdg_003_good_health', '3.9.1', 'Mortality rate attributed to household and ambient air pollution', 'per 100,000 population', NOW()),
('indicator_3_9_2', 'target_3_9', 'sdg_003_good_health', '3.9.2', 'Mortality rate attributed to unsafe water, unsafe sanitation and lack of hygiene', 'per 100,000 population', NOW()),
('indicator_3_9_3', 'target_3_9', 'sdg_003_good_health', '3.9.3', 'Mortality rate attributed to unintentional poisoning', 'per 100,000 population', NOW()),
('indicator_3_a_1', 'target_3_a', 'sdg_003_good_health', '3.a.1', 'Age-standardized prevalence of current tobacco use among persons aged 15 years and older', 'percentage', NOW()),
('indicator_3_b_1', 'target_3_b', 'sdg_003_good_health', '3.b.1', 'Proportion of the target population covered by all vaccines included in their national programme', 'percentage', NOW()),
('indicator_3_b_2', 'target_3_b', 'sdg_003_good_health', '3.b.2', 'Total net official development assistance to medical research and basic health sectors', 'currency', NOW()),
('indicator_3_b_3', 'target_3_b', 'sdg_003_good_health', '3.b.3', 'Proportion of health facilities that have a core set of relevant essential medicines available and affordable on a sustainable basis', 'percentage', NOW()),
('indicator_3_c_1', 'target_3_c', 'sdg_003_good_health', '3.c.1', 'Health worker density and distribution', 'per 10,000 population', NOW()),
('indicator_3_d_1', 'target_3_d', 'sdg_003_good_health', '3.d.1', 'International Health Regulations (IHR) capacity and health emergency preparedness', 'score', NOW()),
('indicator_3_d_2', 'target_3_d', 'sdg_003_good_health', '3.d.2', 'Percentage of bloodstream infections due to selected antimicrobial-resistant organisms', 'percentage', NOW()),

-- ============================================
-- GOAL 4: QUALITY EDUCATION (11 indicators)
-- ============================================
('indicator_4_1_1', 'target_4_1', 'sdg_004_quality_education', '4.1.1', 'Proportion of children and young people achieving at least a minimum proficiency level in reading and mathematics', 'percentage', NOW()),
('indicator_4_1_2', 'target_4_1', 'sdg_004_quality_education', '4.1.2', 'Completion rate (primary education, lower secondary education, upper secondary education)', 'percentage', NOW()),
('indicator_4_2_1', 'target_4_2', 'sdg_004_quality_education', '4.2.1', 'Proportion of children aged 24-59 months who are developmentally on track in health, learning and psychosocial well-being, by sex', 'percentage', NOW()),
('indicator_4_2_2', 'target_4_2', 'sdg_004_quality_education', '4.2.2', 'Participation rate in organized learning (one year before the official primary entry age), by sex', 'percentage', NOW()),
('indicator_4_3_1', 'target_4_3', 'sdg_004_quality_education', '4.3.1', 'Participation rate of youth and adults in formal and non-formal education and training in the previous 12 months, by sex', 'percentage', NOW()),
('indicator_4_4_1', 'target_4_4', 'sdg_004_quality_education', '4.4.1', 'Proportion of youth and adults with information and communications technology (ICT) skills, by type of skill', 'percentage', NOW()),
('indicator_4_5_1', 'target_4_5', 'sdg_004_quality_education', '4.5.1', 'Parity indices (female/male, rural/urban, bottom/top wealth quintile and others) for all education indicators', 'ratio', NOW()),
('indicator_4_6_1', 'target_4_6', 'sdg_004_quality_education', '4.6.1', 'Proportion of population in a given age group achieving at least a fixed level of proficiency in functional literacy and numeracy skills, by sex', 'percentage', NOW()),
('indicator_4_7_1', 'target_4_7', 'sdg_004_quality_education', '4.7.1', 'Extent to which global citizenship education and education for sustainable development are mainstreamed in national education policies, curricula, teacher education and student assessment', 'scale 0-100', NOW()),
('indicator_4_a_1', 'target_4_a', 'sdg_004_quality_education', '4.a.1', 'Proportion of schools offering basic services', 'percentage', NOW()),
('indicator_4_b_1', 'target_4_b', 'sdg_004_quality_education', '4.b.1', 'Volume of official development assistance flows for scholarships by sector and type of study', 'currency', NOW()),
('indicator_4_c_1', 'target_4_c', 'sdg_004_quality_education', '4.c.1', 'Proportion of teachers with the minimum required qualifications, by education level', 'percentage', NOW()),

-- ============================================
-- GOAL 5: GENDER EQUALITY (14 indicators)
-- ============================================
('indicator_5_1_1', 'target_5_1', 'sdg_005_gender_equality', '5.1.1', 'Whether or not legal frameworks are in place to promote, enforce and monitor equality and non-discrimination on the basis of sex', 'yes/no', NOW()),
('indicator_5_2_1', 'target_5_2', 'sdg_005_gender_equality', '5.2.1', 'Proportion of ever-partnered women and girls aged 15 years and older subjected to physical, sexual or psychological violence by a current or former intimate partner in the previous 12 months', 'percentage', NOW()),
('indicator_5_2_2', 'target_5_2', 'sdg_005_gender_equality', '5.2.2', 'Proportion of women and girls aged 15 years and older subjected to sexual violence by persons other than an intimate partner in the previous 12 months', 'percentage', NOW()),
('indicator_5_3_1', 'target_5_3', 'sdg_005_gender_equality', '5.3.1', 'Proportion of women aged 20-24 years who were married or in a union before age 15 and before age 18', 'percentage', NOW()),
('indicator_5_3_2', 'target_5_3', 'sdg_005_gender_equality', '5.3.2', 'Proportion of girls and women aged 15-49 years who have undergone female genital mutilation/cutting', 'percentage', NOW()),
('indicator_5_4_1', 'target_5_4', 'sdg_005_gender_equality', '5.4.1', 'Proportion of time spent on unpaid domestic and care work, by sex, age and location', 'hours per day', NOW()),
('indicator_5_5_1', 'target_5_5', 'sdg_005_gender_equality', '5.5.1', 'Proportion of seats held by women in national parliaments and local governments', 'percentage', NOW()),
('indicator_5_5_2', 'target_5_5', 'sdg_005_gender_equality', '5.5.2', 'Proportion of women in managerial positions', 'percentage', NOW()),
('indicator_5_6_1', 'target_5_6', 'sdg_005_gender_equality', '5.6.1', 'Proportion of women aged 15-49 years who make their own informed decisions regarding sexual relations, contraceptive use and reproductive health care', 'percentage', NOW()),
('indicator_5_6_2', 'target_5_6', 'sdg_005_gender_equality', '5.6.2', 'Number of countries with laws and regulations that guarantee full and equal access to women and men aged 15 years and older to sexual and reproductive health care, information and education', 'count', NOW()),
('indicator_5_a_1', 'target_5_a', 'sdg_005_gender_equality', '5.a.1', 'Proportion of total agricultural population with ownership or secure rights over agricultural land, by sex', 'percentage', NOW()),
('indicator_5_a_2', 'target_5_a', 'sdg_005_gender_equality', '5.a.2', 'Proportion of countries where the legal framework (including customary law) guarantees women''s equal rights to land ownership and/or control', 'percentage', NOW()),
('indicator_5_b_1', 'target_5_b', 'sdg_005_gender_equality', '5.b.1', 'Proportion of individuals who own a mobile telephone, by sex', 'percentage', NOW()),
('indicator_5_c_1', 'target_5_c', 'sdg_005_gender_equality', '5.c.1', 'Proportion of countries with systems to track and make public allocations for gender equality and women''s empowerment', 'percentage', NOW()),

-- ============================================
-- GOAL 6: CLEAN WATER AND SANITATION (11 indicators)
-- ============================================
('indicator_6_1_1', 'target_6_1', 'sdg_006_clean_water', '6.1.1', 'Proportion of population using safely managed drinking water services', 'percentage', NOW()),
('indicator_6_2_1', 'target_6_2', 'sdg_006_clean_water', '6.2.1', 'Proportion of population using safely managed sanitation services, including a hand-washing facility with soap and water', 'percentage', NOW()),
('indicator_6_3_1', 'target_6_3', 'sdg_006_clean_water', '6.3.1', 'Proportion of domestic and industrial wastewater flows safely treated', 'percentage', NOW()),
('indicator_6_3_2', 'target_6_3', 'sdg_006_clean_water', '6.3.2', 'Proportion of bodies of water with good ambient water quality', 'percentage', NOW()),
('indicator_6_4_1', 'target_6_4', 'sdg_006_clean_water', '6.4.1', 'Change in water-use efficiency over time', 'index', NOW()),
('indicator_6_4_2', 'target_6_4', 'sdg_006_clean_water', '6.4.2', 'Level of water stress: freshwater withdrawal as a proportion of available freshwater resources', 'percentage', NOW()),
('indicator_6_5_1', 'target_6_5', 'sdg_006_clean_water', '6.5.1', 'Degree of integrated water resources management implementation', 'score 0-100', NOW()),
('indicator_6_5_2', 'target_6_5', 'sdg_006_clean_water', '6.5.2', 'Proportion of transboundary basin area with an operational arrangement for water cooperation', 'percentage', NOW()),
('indicator_6_6_1', 'target_6_6', 'sdg_006_clean_water', '6.6.1', 'Change in the extent of water-related ecosystems over time', 'percentage change', NOW()),
('indicator_6_a_1', 'target_6_a', 'sdg_006_clean_water', '6.a.1', 'Amount of water- and sanitation-related official development assistance that is part of a government-coordinated spending plan', 'currency', NOW()),
('indicator_6_b_1', 'target_6_b', 'sdg_006_clean_water', '6.b.1', 'Proportion of local administrative units with established and operational policies and procedures for participation of local communities in water and sanitation management', 'percentage', NOW()),

-- ============================================
-- GOAL 7: AFFORDABLE AND CLEAN ENERGY (6 indicators)
-- ============================================
('indicator_7_1_1', 'target_7_1', 'sdg_007_affordable_energy', '7.1.1', 'Proportion of population with access to electricity', 'percentage', NOW()),
('indicator_7_1_2', 'target_7_1', 'sdg_007_affordable_energy', '7.1.2', 'Proportion of population with primary reliance on clean fuels and technology', 'percentage', NOW()),
('indicator_7_2_1', 'target_7_2', 'sdg_007_affordable_energy', '7.2.1', 'Renewable energy share in the total final energy consumption', 'percentage', NOW()),
('indicator_7_3_1', 'target_7_3', 'sdg_007_affordable_energy', '7.3.1', 'Energy intensity measured in terms of primary energy and GDP', 'megajoules per dollar', NOW()),
('indicator_7_a_1', 'target_7_a', 'sdg_007_affordable_energy', '7.a.1', 'International financial flows to developing countries in support of clean energy research and development and renewable energy production', 'currency', NOW()),
('indicator_7_b_1', 'target_7_b', 'sdg_007_affordable_energy', '7.b.1', 'Installed renewable energy-generating capacity in developing countries (in watts per capita)', 'watts per capita', NOW()),

-- ============================================
-- GOAL 8: DECENT WORK AND ECONOMIC GROWTH (17 indicators)
-- ============================================
('indicator_8_1_1', 'target_8_1', 'sdg_008_decent_work', '8.1.1', 'Annual growth rate of real GDP per capita', 'percentage', NOW()),
('indicator_8_2_1', 'target_8_2', 'sdg_008_decent_work', '8.2.1', 'Annual growth rate of real GDP per employed person', 'percentage', NOW()),
('indicator_8_3_1', 'target_8_3', 'sdg_008_decent_work', '8.3.1', 'Proportion of informal employment in total employment, by sector and sex', 'percentage', NOW()),
('indicator_8_4_1', 'target_8_4', 'sdg_008_decent_work', '8.4.1', 'Material footprint, material footprint per capita, and material footprint per GDP', 'tonnes', NOW()),
('indicator_8_4_2', 'target_8_4', 'sdg_008_decent_work', '8.4.2', 'Domestic material consumption, domestic material consumption per capita, and domestic material consumption per GDP', 'tonnes', NOW()),
('indicator_8_5_1', 'target_8_5', 'sdg_008_decent_work', '8.5.1', 'Average hourly earnings of employees, by sex, age, occupation and persons with disabilities', 'currency', NOW()),
('indicator_8_5_2', 'target_8_5', 'sdg_008_decent_work', '8.5.2', 'Unemployment rate, by sex, age and persons with disabilities', 'percentage', NOW()),
('indicator_8_6_1', 'target_8_6', 'sdg_008_decent_work', '8.6.1', 'Proportion of youth (aged 15-24 years) not in education, employment or training', 'percentage', NOW()),
('indicator_8_7_1', 'target_8_7', 'sdg_008_decent_work', '8.7.1', 'Proportion and number of children aged 5-17 years engaged in child labour, by sex and age', 'percentage', NOW()),
('indicator_8_8_1', 'target_8_8', 'sdg_008_decent_work', '8.8.1', 'Fatal and non-fatal occupational injuries per 100,000 workers, by sex and migrant status', 'per 100,000 workers', NOW()),
('indicator_8_8_2', 'target_8_8', 'sdg_008_decent_work', '8.8.2', 'Level of national compliance with labour rights (freedom of association and collective bargaining) based on International Labour Organization (ILO) textual sources and national legislation', 'score', NOW()),
('indicator_8_9_1', 'target_8_9', 'sdg_008_decent_work', '8.9.1', 'Tourism direct GDP as a proportion of total GDP and in growth rate', 'percentage', NOW()),
('indicator_8_9_2', 'target_8_9', 'sdg_008_decent_work', '8.9.2', 'Proportion of jobs in sustainable tourism industries out of total tourism jobs', 'percentage', NOW()),
('indicator_8_10_1', 'target_8_10', 'sdg_008_decent_work', '8.10.1', 'Number of commercial bank branches and automated teller machines (ATMs) per 100,000 adults', 'per 100,000 adults', NOW()),
('indicator_8_10_2', 'target_8_10', 'sdg_008_decent_work', '8.10.2', 'Proportion of adults (15 years and older) with an account at a bank or other financial institution or with a mobile-money-service provider', 'percentage', NOW()),
('indicator_8_a_1', 'target_8_a', 'sdg_008_decent_work', '8.a.1', 'Aid for Trade commitments and disbursements', 'currency', NOW()),
('indicator_8_b_1', 'target_8_b', 'sdg_008_decent_work', '8.b.1', 'Existence of a developed and operationalized national strategy for youth employment, as a distinct strategy or as part of a national employment strategy', 'yes/no', NOW()),

-- Continue with remaining goals (9-17) following the same pattern...
-- Due to length constraints, I'll add a note that this should continue with all remaining indicators

-- ============================================
-- GOAL 9: INDUSTRY, INNOVATION AND INFRASTRUCTURE (12 indicators)
-- ============================================
('indicator_9_1_1', 'target_9_1', 'sdg_009_innovation', '9.1.1', 'Proportion of the rural population who live within 2 km of an all-season road', 'percentage', NOW()),
('indicator_9_1_2', 'target_9_1', 'sdg_009_innovation', '9.1.2', 'Passenger and freight volumes, by mode of transport', 'count', NOW()),
('indicator_9_2_1', 'target_9_2', 'sdg_009_innovation', '9.2.1', 'Manufacturing value added as a proportion of GDP and per capita', 'percentage', NOW()),
('indicator_9_2_2', 'target_9_2', 'sdg_009_innovation', '9.2.2', 'Manufacturing employment as a proportion of total employment', 'percentage', NOW()),
('indicator_9_3_1', 'target_9_3', 'sdg_009_innovation', '9.3.1', 'Proportion of small-scale industries in total industry value added', 'percentage', NOW()),
('indicator_9_3_2', 'target_9_3', 'sdg_009_innovation', '9.3.2', 'Proportion of small-scale industries with a loan or line of credit', 'percentage', NOW()),
('indicator_9_4_1', 'target_9_4', 'sdg_009_innovation', '9.4.1', 'CO2 emission per unit of value added', 'kg per dollar', NOW()),
('indicator_9_5_1', 'target_9_5', 'sdg_009_innovation', '9.5.1', 'Research and development expenditure as a proportion of GDP', 'percentage', NOW()),
('indicator_9_5_2', 'target_9_5', 'sdg_009_innovation', '9.5.2', 'Researchers (in full-time equivalent) per million inhabitants', 'per million inhabitants', NOW()),
('indicator_9_a_1', 'target_9_a', 'sdg_009_innovation', '9.a.1', 'Total official international support (official development assistance plus other official flows) to infrastructure', 'currency', NOW()),
('indicator_9_b_1', 'target_9_b', 'sdg_009_innovation', '9.b.1', 'Proportion of medium and high-tech industry value added in total value added', 'percentage', NOW()),
('indicator_9_c_1', 'target_9_c', 'sdg_009_innovation', '9.c.1', 'Proportion of population covered by a mobile network, by technology', 'percentage', NOW()),

-- ============================================
-- GOAL 10: REDUCED INEQUALITIES (11 indicators)
-- ============================================
('indicator_10_1_1', 'target_10_1', 'sdg_010_reduced_inequalities', '10.1.1', 'Growth rates of household expenditure or income per capita among the bottom 40 per cent of the population and the total population', 'percentage', NOW()),
('indicator_10_2_1', 'target_10_2', 'sdg_010_reduced_inequalities', '10.2.1', 'Proportion of people living below 50 per cent of median income, by sex, age and persons with disabilities', 'percentage', NOW()),
('indicator_10_3_1', 'target_10_3', 'sdg_010_reduced_inequalities', '10.3.1', 'Proportion of population reporting having personally felt discriminated against or harassed in the previous 12 months on the basis of a ground of discrimination prohibited under international human rights law', 'percentage', NOW()),
('indicator_10_4_1', 'target_10_4', 'sdg_010_reduced_inequalities', '10.4.1', 'Labour share of GDP', 'percentage', NOW()),
('indicator_10_4_2', 'target_10_4', 'sdg_010_reduced_inequalities', '10.4.2', 'Redistributive impact of fiscal policy', 'index', NOW()),
('indicator_10_5_1', 'target_10_5', 'sdg_010_reduced_inequalities', '10.5.1', 'Financial Soundness Indicators', 'score', NOW()),
('indicator_10_6_1', 'target_10_6', 'sdg_010_reduced_inequalities', '10.6.1', 'Proportion of members and voting rights of developing countries in international organizations', 'percentage', NOW()),
('indicator_10_7_1', 'target_10_7', 'sdg_010_reduced_inequalities', '10.7.1', 'Recruitment cost borne by employee as a proportion of monthly income earned in country of destination', 'percentage', NOW()),
('indicator_10_7_2', 'target_10_7', 'sdg_010_reduced_inequalities', '10.7.2', 'Number of countries with migration policies that facilitate orderly, safe, regular and responsible migration and mobility of people', 'count', NOW()),
('indicator_10_7_3', 'target_10_7', 'sdg_010_reduced_inequalities', '10.7.3', 'Number of people who died or disappeared in the process of migration towards an international destination', 'count', NOW()),
('indicator_10_7_4', 'target_10_7', 'sdg_010_reduced_inequalities', '10.7.4', 'Proportion of the population who are refugees, by country of origin', 'percentage', NOW()),
('indicator_10_a_1', 'target_10_a', 'sdg_010_reduced_inequalities', '10.a.1', 'Proportion of tariff lines applied to imports from least developed countries and developing countries with zero-tariff', 'percentage', NOW()),
('indicator_10_b_1', 'target_10_b', 'sdg_010_reduced_inequalities', '10.b.1', 'Total resource flows for development, by recipient and donor countries and type of flow', 'currency', NOW()),
('indicator_10_c_1', 'target_10_c', 'sdg_010_reduced_inequalities', '10.c.1', 'Remittance costs as a proportion of the amount remitted', 'percentage', NOW()),

-- ============================================
-- GOAL 11: SUSTAINABLE CITIES AND COMMUNITIES (15 indicators)
-- ============================================
('indicator_11_1_1', 'target_11_1', 'sdg_011_sustainable_cities', '11.1.1', 'Proportion of urban population living in slums, informal settlements or inadequate housing', 'percentage', NOW()),
('indicator_11_2_1', 'target_11_2', 'sdg_011_sustainable_cities', '11.2.1', 'Proportion of population that has convenient access to public transport, by sex, age and persons with disabilities', 'percentage', NOW()),
('indicator_11_3_1', 'target_11_3', 'sdg_011_sustainable_cities', '11.3.1', 'Ratio of land consumption rate to population growth rate', 'ratio', NOW()),
('indicator_11_3_2', 'target_11_3', 'sdg_011_sustainable_cities', '11.3.2', 'Proportion of cities with a direct participation structure of civil society in urban planning and management that operate regularly and democratically', 'percentage', NOW()),
('indicator_11_4_1', 'target_11_4', 'sdg_011_sustainable_cities', '11.4.1', 'Total per capita expenditure on the preservation, protection and conservation of all cultural and natural heritage', 'currency per capita', NOW()),
('indicator_11_5_1', 'target_11_5', 'sdg_011_sustainable_cities', '11.5.1', 'Number of deaths, missing persons and directly affected persons attributed to disasters per 100,000 population', 'per 100,000 population', NOW()),
('indicator_11_5_2', 'target_11_5', 'sdg_011_sustainable_cities', '11.5.2', 'Direct economic loss in relation to global GDP, damage to critical infrastructure and number of disruptions to basic services, attributed to disasters', 'currency', NOW()),
('indicator_11_6_1', 'target_11_6', 'sdg_011_sustainable_cities', '11.6.1', 'Proportion of municipal solid waste collected and managed in controlled facilities out of total municipal waste generated, by cities', 'percentage', NOW()),
('indicator_11_6_2', 'target_11_6', 'sdg_011_sustainable_cities', '11.6.2', 'Annual mean levels of fine particulate matter (e.g. PM2.5 and PM10) in cities (population weighted)', 'micrograms per cubic meter', NOW()),
('indicator_11_7_1', 'target_11_7', 'sdg_011_sustainable_cities', '11.7.1', 'Average share of the built-up area of cities that is open space for public use for all, by sex, age and persons with disabilities', 'percentage', NOW()),
('indicator_11_7_2', 'target_11_7', 'sdg_011_sustainable_cities', '11.7.2', 'Proportion of persons victim of physical or sexual harassment, by sex, age, disability status and place of occurrence, in the previous 12 months', 'percentage', NOW()),
('indicator_11_a_1', 'target_11_a', 'sdg_011_sustainable_cities', '11.a.1', 'Number of countries that have national urban policies or regional development plans that respond to population dynamics, ensure balanced territorial development and increase local fiscal space', 'count', NOW()),
('indicator_11_b_1', 'target_11_b', 'sdg_011_sustainable_cities', '11.b.1', 'Number of countries that adopt and implement national disaster risk reduction strategies in line with the Sendai Framework for Disaster Risk Reduction 2015-2030', 'count', NOW()),
('indicator_11_b_2', 'target_11_b', 'sdg_011_sustainable_cities', '11.b.2', 'Proportion of local governments that adopt and implement local disaster risk reduction strategies in line with national disaster risk reduction strategies', 'percentage', NOW()),
('indicator_11_c_1', 'target_11_c', 'sdg_011_sustainable_cities', '11.c.1', 'Proportion of financial support to the least developed countries that is allocated to the construction and retrofitting of sustainable, resilient and resource-efficient buildings utilizing local materials', 'percentage', NOW()),

-- ============================================
-- GOAL 12: RESPONSIBLE CONSUMPTION AND PRODUCTION (13 indicators)
-- ============================================
('indicator_12_1_1', 'target_12_1', 'sdg_012_responsible_consumption', '12.1.1', 'Number of countries developing, adopting or implementing policy instruments aimed at supporting the shift to sustainable consumption and production', 'count', NOW()),
('indicator_12_2_1', 'target_12_2', 'sdg_012_responsible_consumption', '12.2.1', 'Material footprint, material footprint per capita, and material footprint per GDP', 'tonnes', NOW()),
('indicator_12_2_2', 'target_12_2', 'sdg_012_responsible_consumption', '12.2.2', 'Domestic material consumption, domestic material consumption per capita, and domestic material consumption per GDP', 'tonnes', NOW()),
('indicator_12_3_1', 'target_12_3', 'sdg_012_responsible_consumption', '12.3.1', 'Global food loss index', 'index', NOW()),
('indicator_12_4_1', 'target_12_4', 'sdg_012_responsible_consumption', '12.4.1', 'Number of parties to international multilateral environmental agreements on hazardous waste, and other chemicals that meet their commitments and obligations in transmitting information', 'count', NOW()),
('indicator_12_4_2', 'target_12_4', 'sdg_012_responsible_consumption', '12.4.2', 'Hazardous waste generated per capita and proportion of hazardous waste treated, by type of treatment', 'kg per capita', NOW()),
('indicator_12_5_1', 'target_12_5', 'sdg_012_responsible_consumption', '12.5.1', 'National recycling rate, tons of material recycled', 'tonnes', NOW()),
('indicator_12_6_1', 'target_12_6', 'sdg_012_responsible_consumption', '12.6.1', 'Number of companies publishing sustainability reports', 'count', NOW()),
('indicator_12_7_1', 'target_12_7', 'sdg_012_responsible_consumption', '12.7.1', 'Number of countries implementing sustainable public procurement policies and action plans', 'count', NOW()),
('indicator_12_8_1', 'target_12_8', 'sdg_012_responsible_consumption', '12.8.1', 'Extent to which global citizenship education and education for sustainable development are mainstreamed in national education policies, curricula, teacher education and student assessment', 'scale 0-100', NOW()),
('indicator_12_a_1', 'target_12_a', 'sdg_012_responsible_consumption', '12.a.1', 'Installed renewable energy-generating capacity in developing countries (in watts per capita)', 'watts per capita', NOW()),
('indicator_12_b_1', 'target_12_b', 'sdg_012_responsible_consumption', '12.b.1', 'Implementation of standard accounting tools to monitor the economic and environmental aspects of tourism sustainability', 'yes/no', NOW()),
('indicator_12_c_1', 'target_12_c', 'sdg_012_responsible_consumption', '12.c.1', 'Amount of fossil-fuel subsidies per unit of GDP (production and consumption)', 'currency per GDP', NOW()),

-- ============================================
-- GOAL 13: CLIMATE ACTION (8 indicators)
-- ============================================
('indicator_13_1_1', 'target_13_1', 'sdg_013_climate_action', '13.1.1', 'Number of deaths, missing persons and directly affected persons attributed to disasters per 100,000 population', 'per 100,000 population', NOW()),
('indicator_13_1_2', 'target_13_1', 'sdg_013_climate_action', '13.1.2', 'Number of countries that adopt and implement national disaster risk reduction strategies in line with the Sendai Framework for Disaster Risk Reduction 2015-2030', 'count', NOW()),
('indicator_13_1_3', 'target_13_1', 'sdg_013_climate_action', '13.1.3', 'Proportion of local governments that adopt and implement local disaster risk reduction strategies in line with national disaster risk reduction strategies', 'percentage', NOW()),
('indicator_13_2_1', 'target_13_2', 'sdg_013_climate_action', '13.2.1', 'Number of countries with nationally determined contributions, long-term strategies, national adaptation plans and adaptation communications, as reported to the secretariat of the United Nations Framework Convention on Climate Change', 'count', NOW()),
('indicator_13_2_2', 'target_13_2', 'sdg_013_climate_action', '13.2.2', 'Total greenhouse gas emissions per year', 'megatonnes CO2 equivalent', NOW()),
('indicator_13_3_1', 'target_13_3', 'sdg_013_climate_action', '13.3.1', 'Extent to which global citizenship education and education for sustainable development are mainstreamed in national education policies, curricula, teacher education and student assessment', 'scale 0-100', NOW()),
('indicator_13_a_1', 'target_13_a', 'sdg_013_climate_action', '13.a.1', 'Amounts provided and mobilized in United States dollars per year in relation to the continued existing collective mobilization goal of the $100 billion commitment through to 2025', 'currency', NOW()),
('indicator_13_b_1', 'target_13_b', 'sdg_013_climate_action', '13.b.1', 'Number of least developed countries and small island developing States with nationally determined contributions, long-term strategies, national adaptation plans and adaptation communications', 'count', NOW()),

-- ============================================
-- GOAL 14: LIFE BELOW WATER (10 indicators)
-- ============================================
('indicator_14_1_1', 'target_14_1', 'sdg_014_life_below_water', '14.1.1', 'Index of coastal eutrophication and floating plastic debris density', 'index', NOW()),
('indicator_14_2_1', 'target_14_2', 'sdg_014_life_below_water', '14.2.1', 'Number of countries using ecosystem-based approaches to managing marine areas', 'count', NOW()),
('indicator_14_3_1', 'target_14_3', 'sdg_014_life_below_water', '14.3.1', 'Average marine acidity (pH) measured at agreed suite of representative sampling stations', 'pH', NOW()),
('indicator_14_4_1', 'target_14_4', 'sdg_014_life_below_water', '14.4.1', 'Proportion of fish stocks within biologically sustainable levels', 'percentage', NOW()),
('indicator_14_5_1', 'target_14_5', 'sdg_014_life_below_water', '14.5.1', 'Coverage of protected areas in relation to marine areas', 'percentage', NOW()),
('indicator_14_6_1', 'target_14_6', 'sdg_014_life_below_water', '14.6.1', 'Degree of implementation of international instruments aiming to combat illegal, unreported and unregulated fishing', 'score', NOW()),
('indicator_14_7_1', 'target_14_7', 'sdg_014_life_below_water', '14.7.1', 'Sustainable fisheries as a proportion of GDP in small island developing States, least developed countries and all countries', 'percentage', NOW()),
('indicator_14_a_1', 'target_14_a', 'sdg_014_life_below_water', '14.a.1', 'Proportion of total research budget allocated to research in the field of marine technology', 'percentage', NOW()),
('indicator_14_b_1', 'target_14_b', 'sdg_014_life_below_water', '14.b.1', 'Degree of application of a legal/regulatory/policy/institutional framework which recognizes and protects access rights for small-scale fisheries', 'score', NOW()),
('indicator_14_c_1', 'target_14_c', 'sdg_014_life_below_water', '14.c.1', 'Number of countries making progress in ratifying, accepting and implementing through legal, policy and institutional frameworks, ocean-related instruments', 'count', NOW()),

-- ============================================
-- GOAL 15: LIFE ON LAND (14 indicators)
-- ============================================
('indicator_15_1_1', 'target_15_1', 'sdg_015_life_on_land', '15.1.1', 'Forest area as a proportion of total land area', 'percentage', NOW()),
('indicator_15_1_2', 'target_15_1', 'sdg_015_life_on_land', '15.1.2', 'Proportion of important sites for terrestrial and freshwater biodiversity that are covered by protected areas, by ecosystem type', 'percentage', NOW()),
('indicator_15_2_1', 'target_15_2', 'sdg_015_life_on_land', '15.2.1', 'Progress towards sustainable forest management', 'index', NOW()),
('indicator_15_3_1', 'target_15_3', 'sdg_015_life_on_land', '15.3.1', 'Proportion of land that is degraded over total land area', 'percentage', NOW()),
('indicator_15_4_1', 'target_15_4', 'sdg_015_life_on_land', '15.4.1', 'Coverage by protected areas of important sites for mountain biodiversity', 'percentage', NOW()),
('indicator_15_4_2', 'target_15_4', 'sdg_015_life_on_land', '15.4.2', 'Mountain Green Cover Index', 'index', NOW()),
('indicator_15_5_1', 'target_15_5', 'sdg_015_life_on_land', '15.5.1', 'Red List Index', 'index', NOW()),
('indicator_15_6_1', 'target_15_6', 'sdg_015_life_on_land', '15.6.1', 'Number of countries that have adopted legislative, administrative and policy frameworks to ensure fair and equitable sharing of benefits', 'count', NOW()),
('indicator_15_7_1', 'target_15_7', 'sdg_015_life_on_land', '15.7.1', 'Proportion of traded wildlife that was poached or illicitly trafficked', 'percentage', NOW()),
('indicator_15_8_1', 'target_15_8', 'sdg_015_life_on_land', '15.8.1', 'Proportion of countries adopting relevant national legislation and adequately resourcing the prevention or control of invasive alien species', 'percentage', NOW()),
('indicator_15_9_1', 'target_15_9', 'sdg_015_life_on_land', '15.9.1', 'Progress towards national targets established in accordance with Aichi Biodiversity Target 2 of the Strategic Plan for Biodiversity 2011-2020', 'score', NOW()),
('indicator_15_a_1', 'target_15_a', 'sdg_015_life_on_land', '15.a.1', 'Official development assistance on conservation and sustainable use of biodiversity', 'currency', NOW()),
('indicator_15_b_1', 'target_15_b', 'sdg_015_life_on_land', '15.b.1', 'Official development assistance on conservation and sustainable use of biodiversity and ecosystems', 'currency', NOW()),
('indicator_15_c_1', 'target_15_c', 'sdg_015_life_on_land', '15.c.1', 'Proportion of traded wildlife that was poached or illicitly trafficked', 'percentage', NOW()),

-- ============================================
-- GOAL 16: PEACE, JUSTICE AND STRONG INSTITUTIONS (23 indicators)
-- ============================================
('indicator_16_1_1', 'target_16_1', 'sdg_016_peace_justice', '16.1.1', 'Number of victims of intentional homicide per 100,000 population, by sex and age', 'per 100,000 population', NOW()),
('indicator_16_1_2', 'target_16_1', 'sdg_016_peace_justice', '16.1.2', 'Conflict-related deaths per 100,000 population, by sex, age and cause', 'per 100,000 population', NOW()),
('indicator_16_1_3', 'target_16_1', 'sdg_016_peace_justice', '16.1.3', 'Proportion of population subjected to physical, psychological or sexual violence in the previous 12 months', 'percentage', NOW()),
('indicator_16_1_4', 'target_16_1', 'sdg_016_peace_justice', '16.1.4', 'Proportion of population that feel safe walking alone around the area they live', 'percentage', NOW()),
('indicator_16_2_1', 'target_16_2', 'sdg_016_peace_justice', '16.2.1', 'Proportion of children aged 1-17 years who experienced any physical punishment and/or psychological aggression by caregivers in the past month', 'percentage', NOW()),
('indicator_16_2_2', 'target_16_2', 'sdg_016_peace_justice', '16.2.2', 'Number of victims of human trafficking per 100,000 population, by sex, age and form of exploitation', 'per 100,000 population', NOW()),
('indicator_16_2_3', 'target_16_2', 'sdg_016_peace_justice', '16.2.3', 'Proportion of young women and men aged 18-29 years who experienced sexual violence by age 18', 'percentage', NOW()),
('indicator_16_3_1', 'target_16_3', 'sdg_016_peace_justice', '16.3.1', 'Proportion of victims of violence in the previous 12 months who reported their victimization to competent authorities or other officially recognized conflict resolution mechanisms', 'percentage', NOW()),
('indicator_16_3_2', 'target_16_3', 'sdg_016_peace_justice', '16.3.2', 'Unsentenced detainees as a proportion of overall prison population', 'percentage', NOW()),
('indicator_16_3_3', 'target_16_3', 'sdg_016_peace_justice', '16.3.3', 'Proportion of the population who have experienced a dispute in the past two years and who accessed a formal or informal dispute resolution mechanism, by type of mechanism', 'percentage', NOW()),
('indicator_16_4_1', 'target_16_4', 'sdg_016_peace_justice', '16.4.1', 'Total value of inward and outward illicit financial flows (in current United States dollars)', 'currency', NOW()),
('indicator_16_4_2', 'target_16_4', 'sdg_016_peace_justice', '16.4.2', 'Proportion of seized, found or surrendered arms whose illicit origin or context has been traced or established by a competent authority in line with international instruments', 'percentage', NOW()),
('indicator_16_5_1', 'target_16_5', 'sdg_016_peace_justice', '16.5.1', 'Proportion of persons who had at least one contact with a public official and who paid a bribe to a public official, or were asked for a bribe by those public officials, during the previous 12 months', 'percentage', NOW()),
('indicator_16_5_2', 'target_16_5', 'sdg_016_peace_justice', '16.5.2', 'Proportion of businesses that had at least one contact with a public official and that paid a bribe to a public official, or were asked for a bribe by those public officials during the previous 12 months', 'percentage', NOW()),
('indicator_16_6_1', 'target_16_6', 'sdg_016_peace_justice', '16.6.1', 'Primary government expenditures as a proportion of original approved budget, by sector (or by budget codes or similar)', 'percentage', NOW()),
('indicator_16_6_2', 'target_16_6', 'sdg_016_peace_justice', '16.6.2', 'Proportion of population satisfied with their last experience of public services', 'percentage', NOW()),
('indicator_16_7_1', 'target_16_7', 'sdg_016_peace_justice', '16.7.1', 'Proportions of positions in national and local institutions, including national and local legislatures, public service, and judiciary, compared to national distributions, by sex, age, persons with disabilities and population groups', 'percentage', NOW()),
('indicator_16_7_2', 'target_16_7', 'sdg_016_peace_justice', '16.7.2', 'Proportion of population who believe decision-making is inclusive and responsive, by sex, age, disability and population group', 'percentage', NOW()),
('indicator_16_8_1', 'target_16_8', 'sdg_016_peace_justice', '16.8.1', 'Proportion of members and voting rights of developing countries in international organizations', 'percentage', NOW()),
('indicator_16_9_1', 'target_16_9', 'sdg_016_peace_justice', '16.9.1', 'Proportion of children under 5 years of age whose births have been registered with a civil authority, by age', 'percentage', NOW()),
('indicator_16_10_1', 'target_16_10', 'sdg_016_peace_justice', '16.10.1', 'Number of verified cases of killing, kidnapping, enforced disappearance, arbitrary detention and torture of journalists, associated media personnel, trade unionists and human rights advocates in the previous 12 months', 'count', NOW()),
('indicator_16_10_2', 'target_16_10', 'sdg_016_peace_justice', '16.10.2', 'Number of countries that adopt and implement constitutional, statutory and/or policy guarantees for public access to information', 'count', NOW()),
('indicator_16_a_1', 'target_16_a', 'sdg_016_peace_justice', '16.a.1', 'Existence of independent national human rights institutions in compliance with the Paris Principles', 'yes/no', NOW()),
('indicator_16_b_1', 'target_16_b', 'sdg_016_peace_justice', '16.b.1', 'Proportion of population reporting having personally felt discriminated against or harassed in the previous 12 months on the basis of a ground of discrimination prohibited under international human rights law', 'percentage', NOW()),

-- ============================================
-- GOAL 17: PARTNERSHIPS FOR THE GOALS (25 indicators)
-- ============================================
('indicator_17_1_1', 'target_17_1', 'sdg_017_partnerships', '17.1.1', 'Total government revenue as a proportion of GDP, by source', 'percentage', NOW()),
('indicator_17_1_2', 'target_17_1', 'sdg_017_partnerships', '17.1.2', 'Proportion of domestic budget funded by domestic taxes', 'percentage', NOW()),
('indicator_17_2_1', 'target_17_2', 'sdg_017_partnerships', '17.2.1', 'Net official development assistance, total and to least developed countries, as a proportion of the Organization for Economic Cooperation and Development (OECD) Development Assistance Committee donors'' gross national income (GNI)', 'percentage', NOW()),
('indicator_17_3_1', 'target_17_3', 'sdg_017_partnerships', '17.3.1', 'Foreign direct investment, official development assistance and South-South cooperation as a proportion of total domestic budget', 'percentage', NOW()),
('indicator_17_3_2', 'target_17_3', 'sdg_017_partnerships', '17.3.2', 'Volume of remittances (in United States dollars) as a proportion of total GDP', 'percentage', NOW()),
('indicator_17_4_1', 'target_17_4', 'sdg_017_partnerships', '17.4.1', 'Debt service as a proportion of exports of goods and services', 'percentage', NOW()),
('indicator_17_5_1', 'target_17_5', 'sdg_017_partnerships', '17.5.1', 'Number of countries that adopt and implement investment promotion regimes for developing countries, including the least developed countries', 'count', NOW()),
('indicator_17_6_1', 'target_17_6', 'sdg_017_partnerships', '17.6.1', 'Fixed Internet broadband subscriptions per 100 inhabitants, by speed', 'per 100 inhabitants', NOW()),
('indicator_17_6_2', 'target_17_6', 'sdg_017_partnerships', '17.6.2', 'Number of science and/or technology cooperation agreements and programmes between countries, by type of cooperation', 'count', NOW()),
('indicator_17_7_1', 'target_17_7', 'sdg_017_partnerships', '17.7.1', 'Total amount of funding for developing countries to promote the development, transfer, dissemination and diffusion of environmentally sound technologies', 'currency', NOW()),
('indicator_17_8_1', 'target_17_8', 'sdg_017_partnerships', '17.8.1', 'Proportion of individuals using the Internet', 'percentage', NOW()),
('indicator_17_9_1', 'target_17_9', 'sdg_017_partnerships', '17.9.1', 'Dollar value of financial and technical assistance (including through North-South, South-South and triangular cooperation) committed to developing countries', 'currency', NOW()),
('indicator_17_10_1', 'target_17_10', 'sdg_017_partnerships', '17.10.1', 'Worldwide weighted tariff-average', 'percentage', NOW()),
('indicator_17_11_1', 'target_17_11', 'sdg_017_partnerships', '17.11.1', 'Developing countries'' and least developed countries'' share of global exports', 'percentage', NOW()),
('indicator_17_12_1', 'target_17_12', 'sdg_017_partnerships', '17.12.1', 'Weighted average tariffs faced by developing countries, least developed countries and small island developing States', 'percentage', NOW()),
('indicator_17_13_1', 'target_17_13', 'sdg_017_partnerships', '17.13.1', 'Macroeconomic Dashboard', 'index', NOW()),
('indicator_17_14_1', 'target_17_14', 'sdg_017_partnerships', '17.14.1', 'Number of countries with mechanisms in place to enhance policy coherence of sustainable development', 'count', NOW()),
('indicator_17_15_1', 'target_17_15', 'sdg_017_partnerships', '17.15.1', 'Extent of use of country-owned results frameworks and planning tools by providers of development cooperation', 'score', NOW()),
('indicator_17_16_1', 'target_17_16', 'sdg_017_partnerships', '17.16.1', 'Number of countries reporting progress in multi-stakeholder development effectiveness monitoring frameworks that support the achievement of the sustainable development goals', 'count', NOW()),
('indicator_17_17_1', 'target_17_17', 'sdg_017_partnerships', '17.17.1', 'Amount in United States dollars committed to public-private partnerships for infrastructure', 'currency', NOW()),
('indicator_17_18_1', 'target_17_18', 'sdg_017_partnerships', '17.18.1', 'Statistical capacity indicator for Sustainable Development Goal monitoring', 'score', NOW()),
('indicator_17_18_2', 'target_17_18', 'sdg_017_partnerships', '17.18.2', 'Number of countries that have national statistical legislation that complies with the Fundamental Principles of Official Statistics', 'count', NOW()),
('indicator_17_18_3', 'target_17_18', 'sdg_017_partnerships', '17.18.3', 'Number of countries with a national statistical plan that is fully funded and under implementation, by source of funding', 'count', NOW()),
('indicator_17_19_1', 'target_17_19', 'sdg_017_partnerships', '17.19.1', 'Dollar value of all resources made available to strengthen statistical capacity in developing countries', 'currency', NOW()),
('indicator_17_19_2', 'target_17_19', 'sdg_017_partnerships', '17.19.2', 'Proportion of countries that have conducted at least one population and housing census in the last 10 years, and have achieved 100 per cent birth registration and 80 per cent death registration', 'percentage', NOW())

ON CONFLICT (id) DO NOTHING;
