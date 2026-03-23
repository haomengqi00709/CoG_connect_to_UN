/**
 * UN SDG target reference data — all 169 targets across 17 SDGs.
 * Source: United Nations, https://sdgs.un.org/goals
 *
 * targetNumber uses the official UN notation: "1.1", "1.2", "1.a" etc.
 * The challenges builder generates codes from these: sdgNumber.targetNumber.seq
 *   e.g. sdg=1, target="1.1", seq=1001 → "1.1.1.1001"
 *   Alpha suffixes are normalised: "1.a" → segment "a" becomes 10, "b"→11 etc.
 */

export interface TargetData {
  id: string; // stable slug used as join key before DB insert
  sdg_number: number;
  target_number: string; // e.g. "1.1", "1.a"
  description: string;
}

export const TARGETS: TargetData[] = [
  // ── SDG 1: No Poverty ───────────────────────────────────────────────────
  {
    id: 'target_1_1',
    sdg_number: 1,
    target_number: '1.1',
    description:
      'By 2030, eradicate extreme poverty for all people everywhere, currently measured as people living on less than $1.25 a day.',
  },
  {
    id: 'target_1_2',
    sdg_number: 1,
    target_number: '1.2',
    description:
      'By 2030, reduce at least by half the proportion of men, women and children of all ages living in poverty in all its dimensions.',
  },
  {
    id: 'target_1_3',
    sdg_number: 1,
    target_number: '1.3',
    description:
      'Implement nationally appropriate social protection systems and measures for all, including floors, and by 2030 achieve substantial coverage of the poor and the vulnerable.',
  },
  {
    id: 'target_1_4',
    sdg_number: 1,
    target_number: '1.4',
    description:
      'By 2030, ensure that all men and women, in particular the poor and the vulnerable, have equal rights to economic resources and access to basic services.',
  },
  {
    id: 'target_1_5',
    sdg_number: 1,
    target_number: '1.5',
    description:
      'By 2030, build the resilience of the poor and those in vulnerable situations and reduce their exposure and vulnerability to climate-related extreme events and other economic, social and environmental shocks and disasters.',
  },
  {
    id: 'target_1_a',
    sdg_number: 1,
    target_number: '1.a',
    description:
      'Ensure significant mobilisation of resources from a variety of sources to provide adequate and predictable means for developing countries to implement programmes and policies to end poverty in all its dimensions.',
  },
  {
    id: 'target_1_b',
    sdg_number: 1,
    target_number: '1.b',
    description:
      'Create sound policy frameworks at the national, regional and international levels, based on pro-poor and gender-sensitive development strategies, to support accelerated investment in poverty eradication actions.',
  },

  // ── SDG 2: Zero Hunger ──────────────────────────────────────────────────
  {
    id: 'target_2_1',
    sdg_number: 2,
    target_number: '2.1',
    description:
      'By 2030, end hunger and ensure access by all people, in particular the poor and people in vulnerable situations, including infants, to safe, nutritious and sufficient food all year round.',
  },
  {
    id: 'target_2_2',
    sdg_number: 2,
    target_number: '2.2',
    description:
      'By 2030, end all forms of malnutrition, including achieving, by 2025, the internationally agreed targets on stunting and wasting in children under 5 years of age.',
  },
  {
    id: 'target_2_3',
    sdg_number: 2,
    target_number: '2.3',
    description:
      'By 2030, double the agricultural productivity and incomes of small-scale food producers, in particular women, indigenous peoples, family farmers, pastoralists and fishers.',
  },
  {
    id: 'target_2_4',
    sdg_number: 2,
    target_number: '2.4',
    description:
      'By 2030, ensure sustainable food production systems and implement resilient agricultural practices that increase productivity and production, help maintain ecosystems and strengthen capacity for adaptation to climate change.',
  },
  {
    id: 'target_2_5',
    sdg_number: 2,
    target_number: '2.5',
    description:
      'By 2020, maintain the genetic diversity of seeds, cultivated plants and farmed and domesticated animals and their related wild species, including through soundly managed and diversified seed and plant banks.',
  },
  {
    id: 'target_2_a',
    sdg_number: 2,
    target_number: '2.a',
    description:
      'Increase investment in rural infrastructure, agricultural research and extension services, technology development and plant and livestock gene banks to enhance agricultural productive capacity in developing countries.',
  },
  {
    id: 'target_2_b',
    sdg_number: 2,
    target_number: '2.b',
    description:
      'Correct and prevent trade restrictions and distortions in world agricultural markets, including through the parallel elimination of all forms of agricultural export subsidies.',
  },
  {
    id: 'target_2_c',
    sdg_number: 2,
    target_number: '2.c',
    description:
      'Adopt measures to ensure the proper functioning of food commodity markets and their derivatives and facilitate timely access to market information to help limit extreme food price volatility.',
  },

  // ── SDG 3: Good Health and Well-being ───────────────────────────────────
  {
    id: 'target_3_1',
    sdg_number: 3,
    target_number: '3.1',
    description:
      'By 2030, reduce the global maternal mortality ratio to less than 70 per 100,000 live births.',
  },
  {
    id: 'target_3_2',
    sdg_number: 3,
    target_number: '3.2',
    description:
      'By 2030, end preventable deaths of newborns and children under 5 years of age, with all countries aiming to reduce neonatal mortality to at least as low as 12 per 1,000 live births.',
  },
  {
    id: 'target_3_3',
    sdg_number: 3,
    target_number: '3.3',
    description:
      'By 2030, end the epidemics of AIDS, tuberculosis, malaria and neglected tropical diseases and combat hepatitis, water-borne diseases and other communicable diseases.',
  },
  {
    id: 'target_3_4',
    sdg_number: 3,
    target_number: '3.4',
    description:
      'By 2030, reduce by one third premature mortality from non-communicable diseases through prevention and treatment and promote mental health and well-being.',
  },
  {
    id: 'target_3_5',
    sdg_number: 3,
    target_number: '3.5',
    description:
      'Strengthen the prevention and treatment of substance abuse, including narcotic drug abuse and harmful use of alcohol.',
  },
  {
    id: 'target_3_6',
    sdg_number: 3,
    target_number: '3.6',
    description:
      'By 2020, halve the number of global deaths and injuries from road traffic accidents.',
  },
  {
    id: 'target_3_7',
    sdg_number: 3,
    target_number: '3.7',
    description:
      'By 2030, ensure universal access to sexual and reproductive health-care services, including for family planning, information and education, and the integration of reproductive health into national strategies and programmes.',
  },
  {
    id: 'target_3_8',
    sdg_number: 3,
    target_number: '3.8',
    description:
      'Achieve universal health coverage, including financial risk protection, access to quality essential health-care services and access to safe, effective, quality and affordable essential medicines and vaccines for all.',
  },
  {
    id: 'target_3_9',
    sdg_number: 3,
    target_number: '3.9',
    description:
      'By 2030, substantially reduce the number of deaths and illnesses from hazardous chemicals and air, water and soil pollution and contamination.',
  },
  {
    id: 'target_3_a',
    sdg_number: 3,
    target_number: '3.a',
    description:
      'Strengthen the implementation of the World Health Organization Framework Convention on Tobacco Control in all countries, as appropriate.',
  },
  {
    id: 'target_3_b',
    sdg_number: 3,
    target_number: '3.b',
    description:
      'Support the research and development of vaccines and medicines for the communicable and non-communicable diseases that primarily affect developing countries.',
  },
  {
    id: 'target_3_c',
    sdg_number: 3,
    target_number: '3.c',
    description:
      'Substantially increase health financing and the recruitment, development, training and retention of the health workforce in developing countries.',
  },
  {
    id: 'target_3_d',
    sdg_number: 3,
    target_number: '3.d',
    description:
      'Strengthen the capacity of all countries, in particular developing countries, for early warning, risk reduction and management of national and global health risks.',
  },

  // ── SDG 4: Quality Education ─────────────────────────────────────────────
  {
    id: 'target_4_1',
    sdg_number: 4,
    target_number: '4.1',
    description:
      'By 2030, ensure that all girls and boys complete free, equitable and quality primary and secondary education leading to relevant and effective learning outcomes.',
  },
  {
    id: 'target_4_2',
    sdg_number: 4,
    target_number: '4.2',
    description:
      'By 2030, ensure that all girls and boys have access to quality early childhood development, care and pre-primary education so that they are ready for primary education.',
  },
  {
    id: 'target_4_3',
    sdg_number: 4,
    target_number: '4.3',
    description:
      'By 2030, ensure equal access for all women and men to affordable and quality technical, vocational and tertiary education, including university.',
  },
  {
    id: 'target_4_4',
    sdg_number: 4,
    target_number: '4.4',
    description:
      'By 2030, substantially increase the number of youth and adults who have relevant skills, including technical and vocational skills, for employment, decent jobs and entrepreneurship.',
  },
  {
    id: 'target_4_5',
    sdg_number: 4,
    target_number: '4.5',
    description:
      'By 2030, eliminate gender disparities in education and ensure equal access to all levels of education and vocational training for the vulnerable, including persons with disabilities, indigenous peoples and children in vulnerable situations.',
  },
  {
    id: 'target_4_6',
    sdg_number: 4,
    target_number: '4.6',
    description:
      'By 2030, ensure that all youth and a substantial proportion of adults, both men and women, achieve literacy and numeracy.',
  },
  {
    id: 'target_4_7',
    sdg_number: 4,
    target_number: '4.7',
    description:
      'By 2030, ensure that all learners acquire the knowledge and skills needed to promote sustainable development, including education for sustainable development and sustainable lifestyles.',
  },
  {
    id: 'target_4_a',
    sdg_number: 4,
    target_number: '4.a',
    description:
      'Build and upgrade education facilities that are child, disability and gender sensitive and provide safe, non-violent, inclusive and effective learning environments for all.',
  },
  {
    id: 'target_4_b',
    sdg_number: 4,
    target_number: '4.b',
    description:
      'By 2020, substantially expand globally the number of scholarships available to developing countries, in particular least developed countries.',
  },
  {
    id: 'target_4_c',
    sdg_number: 4,
    target_number: '4.c',
    description:
      'By 2030, substantially increase the supply of qualified teachers, including through international cooperation for teacher training in developing countries.',
  },

  // ── SDG 5: Gender Equality ───────────────────────────────────────────────
  {
    id: 'target_5_1',
    sdg_number: 5,
    target_number: '5.1',
    description: 'End all forms of discrimination against all women and girls everywhere.',
  },
  {
    id: 'target_5_2',
    sdg_number: 5,
    target_number: '5.2',
    description:
      'Eliminate all forms of violence against all women and girls in the public and private spheres, including trafficking and sexual and other types of exploitation.',
  },
  {
    id: 'target_5_3',
    sdg_number: 5,
    target_number: '5.3',
    description:
      'Eliminate all harmful practices, such as child, early and forced marriage and female genital mutilation.',
  },
  {
    id: 'target_5_4',
    sdg_number: 5,
    target_number: '5.4',
    description:
      'Recognise and value unpaid care and domestic work through the provision of public services, infrastructure and social protection policies.',
  },
  {
    id: 'target_5_5',
    sdg_number: 5,
    target_number: '5.5',
    description:
      "Ensure women's full and effective participation and equal opportunities for leadership at all levels of decision-making in political, economic and public life.",
  },
  {
    id: 'target_5_6',
    sdg_number: 5,
    target_number: '5.6',
    description:
      'Ensure universal access to sexual and reproductive health and reproductive rights as agreed in accordance with the Programme of Action of the International Conference on Population and Development.',
  },
  {
    id: 'target_5_a',
    sdg_number: 5,
    target_number: '5.a',
    description:
      'Undertake reforms to give women equal rights to economic resources, as well as access to ownership and control over land and other forms of property.',
  },
  {
    id: 'target_5_b',
    sdg_number: 5,
    target_number: '5.b',
    description:
      'Enhance the use of enabling technology, in particular information and communications technology, to promote the empowerment of women.',
  },
  {
    id: 'target_5_c',
    sdg_number: 5,
    target_number: '5.c',
    description:
      'Adopt and strengthen sound policies and enforceable legislation for the promotion of gender equality and the empowerment of all women and girls at all levels.',
  },

  // ── SDG 6: Clean Water and Sanitation ────────────────────────────────────
  {
    id: 'target_6_1',
    sdg_number: 6,
    target_number: '6.1',
    description:
      'By 2030, achieve universal and equitable access to safe and affordable drinking water for all.',
  },
  {
    id: 'target_6_2',
    sdg_number: 6,
    target_number: '6.2',
    description:
      'By 2030, achieve access to adequate and equitable sanitation and hygiene for all and end open defecation, paying special attention to the needs of women and girls.',
  },
  {
    id: 'target_6_3',
    sdg_number: 6,
    target_number: '6.3',
    description:
      'By 2030, improve water quality by reducing pollution, eliminating dumping and minimising release of hazardous chemicals and materials, halving the proportion of untreated wastewater.',
  },
  {
    id: 'target_6_4',
    sdg_number: 6,
    target_number: '6.4',
    description:
      'By 2030, substantially increase water-use efficiency across all sectors and ensure sustainable withdrawals and supply of freshwater to address water scarcity.',
  },
  {
    id: 'target_6_5',
    sdg_number: 6,
    target_number: '6.5',
    description:
      'By 2030, implement integrated water resources management at all levels, including through transboundary cooperation as appropriate.',
  },
  {
    id: 'target_6_6',
    sdg_number: 6,
    target_number: '6.6',
    description:
      'By 2020, protect and restore water-related ecosystems, including mountains, forests, wetlands, rivers, aquifers and lakes.',
  },
  {
    id: 'target_6_a',
    sdg_number: 6,
    target_number: '6.a',
    description:
      'By 2030, expand international cooperation and capacity-building support to developing countries in water- and sanitation-related activities and programmes.',
  },
  {
    id: 'target_6_b',
    sdg_number: 6,
    target_number: '6.b',
    description:
      'Support and strengthen the participation of local communities in improving water and sanitation management.',
  },

  // ── SDG 7: Affordable and Clean Energy ──────────────────────────────────
  {
    id: 'target_7_1',
    sdg_number: 7,
    target_number: '7.1',
    description:
      'By 2030, ensure universal access to affordable, reliable and modern energy services.',
  },
  {
    id: 'target_7_2',
    sdg_number: 7,
    target_number: '7.2',
    description:
      'By 2030, increase substantially the share of renewable energy in the global energy mix.',
  },
  {
    id: 'target_7_3',
    sdg_number: 7,
    target_number: '7.3',
    description: 'By 2030, double the global rate of improvement in energy efficiency.',
  },
  {
    id: 'target_7_a',
    sdg_number: 7,
    target_number: '7.a',
    description:
      'By 2030, enhance international cooperation to facilitate access to clean energy research and technology, including renewable energy, energy efficiency.',
  },
  {
    id: 'target_7_b',
    sdg_number: 7,
    target_number: '7.b',
    description:
      'By 2030, expand infrastructure and upgrade technology for supplying modern and sustainable energy services for all in developing countries.',
  },

  // ── SDG 8: Decent Work and Economic Growth ───────────────────────────────
  {
    id: 'target_8_1',
    sdg_number: 8,
    target_number: '8.1',
    description:
      'Sustain per capita economic growth in accordance with national circumstances and, in particular, at least 7 per cent gross domestic product growth per annum in the least developed countries.',
  },
  {
    id: 'target_8_2',
    sdg_number: 8,
    target_number: '8.2',
    description:
      'Achieve higher levels of economic productivity through diversification, technological upgrading and innovation, including through a focus on high-value added and labour-intensive sectors.',
  },
  {
    id: 'target_8_3',
    sdg_number: 8,
    target_number: '8.3',
    description:
      'Promote development-oriented policies that support productive activities, decent job creation, entrepreneurship, creativity and innovation, and encourage the formalisation and growth of micro-, small- and medium-sized enterprises.',
  },
  {
    id: 'target_8_4',
    sdg_number: 8,
    target_number: '8.4',
    description:
      'Improve progressively, through 2030, global resource efficiency in consumption and production and endeavour to decouple economic growth from environmental degradation.',
  },
  {
    id: 'target_8_5',
    sdg_number: 8,
    target_number: '8.5',
    description:
      'By 2030, achieve full and productive employment and decent work for all women and men, including for young people and persons with disabilities, and equal pay for work of equal value.',
  },
  {
    id: 'target_8_6',
    sdg_number: 8,
    target_number: '8.6',
    description:
      'By 2020, substantially reduce the proportion of youth not in employment, education or training.',
  },
  {
    id: 'target_8_7',
    sdg_number: 8,
    target_number: '8.7',
    description:
      'Take immediate and effective measures to eradicate forced labour, end modern slavery and human trafficking and secure the prohibition and elimination of the worst forms of child labour.',
  },
  {
    id: 'target_8_8',
    sdg_number: 8,
    target_number: '8.8',
    description:
      'Protect labour rights and promote safe and secure working environments for all workers, including migrant workers, in particular women migrants, and those in precarious employment.',
  },
  {
    id: 'target_8_9',
    sdg_number: 8,
    target_number: '8.9',
    description:
      'By 2030, devise and implement policies to promote sustainable tourism that creates jobs and promotes local culture and products.',
  },
  {
    id: 'target_8_10',
    sdg_number: 8,
    target_number: '8.10',
    description:
      'Strengthen the capacity of domestic financial institutions to encourage and expand access to banking, insurance and financial services for all.',
  },
  {
    id: 'target_8_a',
    sdg_number: 8,
    target_number: '8.a',
    description:
      'Increase Aid for Trade support for developing countries, in particular least developed countries, including through the Enhanced Integrated Framework for Trade-Related Technical Assistance.',
  },
  {
    id: 'target_8_b',
    sdg_number: 8,
    target_number: '8.b',
    description:
      'By 2020, develop and operationalise a global strategy for youth employment and implement the Global Jobs Pact of the International Labour Organization.',
  },

  // ── SDG 9: Industry, Innovation and Infrastructure ───────────────────────
  {
    id: 'target_9_1',
    sdg_number: 9,
    target_number: '9.1',
    description:
      'Develop quality, reliable, sustainable and resilient infrastructure, including regional and transborder infrastructure, to support economic development and human well-being.',
  },
  {
    id: 'target_9_2',
    sdg_number: 9,
    target_number: '9.2',
    description:
      "Promote inclusive and sustainable industrialisation and, by 2030, significantly raise industry's share of employment and gross domestic product, in line with national circumstances.",
  },
  {
    id: 'target_9_3',
    sdg_number: 9,
    target_number: '9.3',
    description:
      'Increase the access of small-scale industrial and other enterprises, in particular in developing countries, to financial services, including affordable credit, and their integration into value chains and markets.',
  },
  {
    id: 'target_9_4',
    sdg_number: 9,
    target_number: '9.4',
    description:
      'By 2030, upgrade infrastructure and retrofit industries to make them sustainable, with increased resource-use efficiency and greater adoption of clean and environmentally sound technologies and industrial processes.',
  },
  {
    id: 'target_9_5',
    sdg_number: 9,
    target_number: '9.5',
    description:
      'Enhance scientific research, upgrade the technological capabilities of industrial sectors in all countries, in particular developing countries, including, by 2030, encouraging innovation and substantially increasing the number of research and development workers.',
  },
  {
    id: 'target_9_a',
    sdg_number: 9,
    target_number: '9.a',
    description:
      'Facilitate sustainable and resilient infrastructure development in developing countries through enhanced financial, technological and technical support to African countries, least developed countries and small island developing States.',
  },
  {
    id: 'target_9_b',
    sdg_number: 9,
    target_number: '9.b',
    description:
      'Support domestic technology development, research and innovation in developing countries, including by ensuring a conducive policy environment for, inter alia, industrial diversification and value addition to commodities.',
  },
  {
    id: 'target_9_c',
    sdg_number: 9,
    target_number: '9.c',
    description:
      'Significantly increase access to information and communications technology and strive to provide universal and affordable access to the Internet in least developed countries by 2020.',
  },

  // ── SDG 10: Reduced Inequalities ─────────────────────────────────────────
  {
    id: 'target_10_1',
    sdg_number: 10,
    target_number: '10.1',
    description:
      'By 2030, progressively achieve and sustain income growth of the bottom 40 per cent of the population at a rate higher than the national average.',
  },
  {
    id: 'target_10_2',
    sdg_number: 10,
    target_number: '10.2',
    description:
      'By 2030, empower and promote the social, economic and political inclusion of all, irrespective of age, sex, disability, race, ethnicity, origin, religion or economic or other status.',
  },
  {
    id: 'target_10_3',
    sdg_number: 10,
    target_number: '10.3',
    description:
      'Ensure equal opportunity and reduce inequalities of outcome, including by eliminating discriminatory laws, policies and practices and promoting appropriate legislation, policies and action in this regard.',
  },
  {
    id: 'target_10_4',
    sdg_number: 10,
    target_number: '10.4',
    description:
      'Adopt policies, especially fiscal, wage and social protection policies, and progressively achieve greater equality.',
  },
  {
    id: 'target_10_5',
    sdg_number: 10,
    target_number: '10.5',
    description:
      'Improve the regulation and monitoring of global financial markets and institutions and strengthen the implementation of such regulations.',
  },
  {
    id: 'target_10_6',
    sdg_number: 10,
    target_number: '10.6',
    description:
      'Ensure enhanced representation and voice for developing countries in decision-making in global international economic and financial institutions.',
  },
  {
    id: 'target_10_7',
    sdg_number: 10,
    target_number: '10.7',
    description:
      'Facilitate orderly, safe, regular and responsible migration and mobility of people, including through the implementation of planned and well-managed migration policies.',
  },
  {
    id: 'target_10_a',
    sdg_number: 10,
    target_number: '10.a',
    description:
      'Implement the principle of special and differential treatment for developing countries, in particular least developed countries, in accordance with World Trade Organization agreements.',
  },
  {
    id: 'target_10_b',
    sdg_number: 10,
    target_number: '10.b',
    description:
      'Encourage official development assistance and financial flows, including foreign direct investment, to States where the need is greatest.',
  },
  {
    id: 'target_10_c',
    sdg_number: 10,
    target_number: '10.c',
    description:
      'By 2030, reduce to less than 3 per cent the transaction costs of migrant remittances and eliminate remittance corridors with costs higher than 5 per cent.',
  },

  // ── SDG 11: Sustainable Cities and Communities ───────────────────────────
  {
    id: 'target_11_1',
    sdg_number: 11,
    target_number: '11.1',
    description:
      'By 2030, ensure access for all to adequate, safe and affordable housing and basic services and upgrade slums.',
  },
  {
    id: 'target_11_2',
    sdg_number: 11,
    target_number: '11.2',
    description:
      'By 2030, provide access to safe, affordable, accessible and sustainable transport systems for all, improving road safety, notably by expanding public transport.',
  },
  {
    id: 'target_11_3',
    sdg_number: 11,
    target_number: '11.3',
    description:
      'By 2030, enhance inclusive and sustainable urbanisation and capacity for participatory, integrated and sustainable human settlement planning and management in all countries.',
  },
  {
    id: 'target_11_4',
    sdg_number: 11,
    target_number: '11.4',
    description:
      "Strengthen efforts to protect and safeguard the world's cultural and natural heritage.",
  },
  {
    id: 'target_11_5',
    sdg_number: 11,
    target_number: '11.5',
    description:
      'By 2030, significantly reduce the number of deaths and the number of people affected and substantially decrease the direct economic losses relative to global gross domestic product caused by disasters.',
  },
  {
    id: 'target_11_6',
    sdg_number: 11,
    target_number: '11.6',
    description:
      'By 2030, reduce the adverse per capita environmental impact of cities, including by paying special attention to air quality and municipal and other waste management.',
  },
  {
    id: 'target_11_7',
    sdg_number: 11,
    target_number: '11.7',
    description:
      'By 2030, provide universal access to safe, inclusive and accessible, green and public spaces, in particular for women and children, older persons and persons with disabilities.',
  },
  {
    id: 'target_11_a',
    sdg_number: 11,
    target_number: '11.a',
    description:
      'Support positive economic, social and environmental links between urban, peri-urban and rural areas by strengthening national and regional development planning.',
  },
  {
    id: 'target_11_b',
    sdg_number: 11,
    target_number: '11.b',
    description:
      'By 2020, substantially increase the number of cities and human settlements adopting and implementing integrated policies and plans towards inclusion, resource efficiency, mitigation and adaptation to climate change.',
  },
  {
    id: 'target_11_c',
    sdg_number: 11,
    target_number: '11.c',
    description:
      'Support least developed countries in building sustainable and resilient buildings utilising local materials.',
  },

  // ── SDG 12: Responsible Consumption and Production ───────────────────────
  {
    id: 'target_12_1',
    sdg_number: 12,
    target_number: '12.1',
    description:
      'Implement the 10-Year Framework of Programmes on Sustainable Consumption and Production Patterns, all countries taking action, with developed countries taking the lead, taking into account the development and capabilities of developing countries.',
  },
  {
    id: 'target_12_2',
    sdg_number: 12,
    target_number: '12.2',
    description:
      'By 2030, achieve the sustainable management and efficient use of natural resources.',
  },
  {
    id: 'target_12_3',
    sdg_number: 12,
    target_number: '12.3',
    description:
      'By 2030, halve per capita global food waste at the retail and consumer levels and reduce food losses along production and supply chains, including post-harvest losses.',
  },
  {
    id: 'target_12_4',
    sdg_number: 12,
    target_number: '12.4',
    description:
      'By 2020, achieve the environmentally sound management of chemicals and all wastes throughout their life cycle, in accordance with agreed international frameworks.',
  },
  {
    id: 'target_12_5',
    sdg_number: 12,
    target_number: '12.5',
    description:
      'By 2030, substantially reduce waste generation through prevention, reduction, recycling and reuse.',
  },
  {
    id: 'target_12_6',
    sdg_number: 12,
    target_number: '12.6',
    description:
      'Encourage companies, especially large and transnational companies, to adopt sustainable practices and to integrate sustainability information into their reporting cycle.',
  },
  {
    id: 'target_12_7',
    sdg_number: 12,
    target_number: '12.7',
    description:
      'Promote public procurement practices that are sustainable, in accordance with national policies and priorities.',
  },
  {
    id: 'target_12_8',
    sdg_number: 12,
    target_number: '12.8',
    description:
      'By 2030, ensure that people everywhere have the relevant information and awareness for sustainable development and lifestyles in harmony with nature.',
  },
  {
    id: 'target_12_a',
    sdg_number: 12,
    target_number: '12.a',
    description:
      'Support developing countries to strengthen their scientific and technological capacity to move towards more sustainable patterns of consumption and production.',
  },
  {
    id: 'target_12_b',
    sdg_number: 12,
    target_number: '12.b',
    description:
      'Develop and implement tools to monitor sustainable development impacts for sustainable tourism that creates jobs and promotes local culture and products.',
  },
  {
    id: 'target_12_c',
    sdg_number: 12,
    target_number: '12.c',
    description:
      'Rationalise inefficient fossil-fuel subsidies that encourage wasteful consumption by removing market distortions, in accordance with national circumstances.',
  },

  // ── SDG 13: Climate Action ────────────────────────────────────────────────
  {
    id: 'target_13_1',
    sdg_number: 13,
    target_number: '13.1',
    description:
      'Strengthen resilience and adaptive capacity to climate-related hazards and natural disasters in all countries.',
  },
  {
    id: 'target_13_2',
    sdg_number: 13,
    target_number: '13.2',
    description:
      'Integrate climate change measures into national policies, strategies and planning.',
  },
  {
    id: 'target_13_3',
    sdg_number: 13,
    target_number: '13.3',
    description:
      'Improve education, awareness-raising and human and institutional capacity on climate change mitigation, adaptation, impact reduction and early warning.',
  },
  {
    id: 'target_13_a',
    sdg_number: 13,
    target_number: '13.a',
    description:
      'Implement the commitment undertaken by developed-country parties to the UNFCCC to a goal of mobilising jointly $100 billion annually by 2020 from all sources to address the needs of developing countries.',
  },
  {
    id: 'target_13_b',
    sdg_number: 13,
    target_number: '13.b',
    description:
      'Promote mechanisms for raising capacity for effective climate change-related planning and management in least developed countries and small island developing States.',
  },

  // ── SDG 14: Life Below Water ──────────────────────────────────────────────
  {
    id: 'target_14_1',
    sdg_number: 14,
    target_number: '14.1',
    description:
      'By 2025, prevent and significantly reduce marine pollution of all kinds, in particular from land-based activities, including marine debris and nutrient pollution.',
  },
  {
    id: 'target_14_2',
    sdg_number: 14,
    target_number: '14.2',
    description:
      'By 2020, sustainably manage and protect marine and coastal ecosystems to avoid significant adverse impacts, including by strengthening their resilience, and take action for their restoration.',
  },
  {
    id: 'target_14_3',
    sdg_number: 14,
    target_number: '14.3',
    description:
      'Minimise and address the impacts of ocean acidification, including through enhanced scientific cooperation at all levels.',
  },
  {
    id: 'target_14_4',
    sdg_number: 14,
    target_number: '14.4',
    description:
      'By 2020, effectively regulate harvesting and end overfishing, illegal, unreported and unregulated fishing and destructive fishing practices and implement science-based management plans.',
  },
  {
    id: 'target_14_5',
    sdg_number: 14,
    target_number: '14.5',
    description:
      'By 2020, conserve at least 10 per cent of coastal and marine areas, consistent with national and international law and based on the best available scientific information.',
  },
  {
    id: 'target_14_6',
    sdg_number: 14,
    target_number: '14.6',
    description:
      'By 2020, prohibit certain forms of fisheries subsidies which contribute to overcapacity and overfishing, eliminate subsidies that contribute to illegal, unreported and unregulated fishing.',
  },
  {
    id: 'target_14_7',
    sdg_number: 14,
    target_number: '14.7',
    description:
      'By 2030, increase the economic benefits to small island developing States and least developed countries from the sustainable use of marine resources.',
  },
  {
    id: 'target_14_a',
    sdg_number: 14,
    target_number: '14.a',
    description:
      'Increase scientific knowledge, develop research capacity and transfer marine technology to improve ocean health and to enhance the contribution of marine biodiversity to the development of developing countries.',
  },
  {
    id: 'target_14_b',
    sdg_number: 14,
    target_number: '14.b',
    description:
      'Provide access for small-scale artisanal fishers to marine resources and markets.',
  },
  {
    id: 'target_14_c',
    sdg_number: 14,
    target_number: '14.c',
    description:
      'Enhance the conservation and sustainable use of oceans and their resources by implementing international law as reflected in UNCLOS.',
  },

  // ── SDG 15: Life on Land ──────────────────────────────────────────────────
  {
    id: 'target_15_1',
    sdg_number: 15,
    target_number: '15.1',
    description:
      'By 2020, ensure the conservation, restoration and sustainable use of terrestrial and inland freshwater ecosystems and their services, in particular forests, wetlands, mountains and drylands.',
  },
  {
    id: 'target_15_2',
    sdg_number: 15,
    target_number: '15.2',
    description:
      'By 2020, promote the implementation of sustainable management of all types of forests, halt deforestation, restore degraded forests and substantially increase afforestation and reforestation globally.',
  },
  {
    id: 'target_15_3',
    sdg_number: 15,
    target_number: '15.3',
    description:
      'By 2030, combat desertification, restore degraded land and soil, including land affected by desertification, drought and floods, and strive to achieve a land degradation-neutral world.',
  },
  {
    id: 'target_15_4',
    sdg_number: 15,
    target_number: '15.4',
    description:
      'By 2030, ensure the conservation of mountain ecosystems, including their biodiversity, in order to enhance their capacity to provide benefits that are essential for sustainable development.',
  },
  {
    id: 'target_15_5',
    sdg_number: 15,
    target_number: '15.5',
    description:
      'Take urgent and significant action to reduce the degradation of natural habitats, halt the loss of biodiversity and, by 2020, protect and prevent the extinction of threatened species.',
  },
  {
    id: 'target_15_6',
    sdg_number: 15,
    target_number: '15.6',
    description:
      'Promote fair and equitable sharing of the benefits arising from the utilisation of genetic resources and promote appropriate access to such resources.',
  },
  {
    id: 'target_15_7',
    sdg_number: 15,
    target_number: '15.7',
    description:
      'Take urgent action to end poaching and trafficking of protected species of flora and fauna and address both demand and supply of illegal wildlife products.',
  },
  {
    id: 'target_15_8',
    sdg_number: 15,
    target_number: '15.8',
    description:
      'By 2020, introduce measures to prevent the introduction and significantly reduce the impact of invasive alien species on land and water ecosystems and control or eradicate the priority species.',
  },
  {
    id: 'target_15_9',
    sdg_number: 15,
    target_number: '15.9',
    description:
      'By 2020, integrate ecosystem and biodiversity values into national and local planning, development processes, poverty reduction strategies and accounts.',
  },
  {
    id: 'target_15_a',
    sdg_number: 15,
    target_number: '15.a',
    description:
      'Mobilise and significantly increase financial resources from all sources to conserve and sustainably use biodiversity and ecosystems.',
  },
  {
    id: 'target_15_b',
    sdg_number: 15,
    target_number: '15.b',
    description:
      'Mobilise significant resources from all sources and at all levels to finance sustainable forest management and provide adequate incentives to developing countries to advance such management.',
  },
  {
    id: 'target_15_c',
    sdg_number: 15,
    target_number: '15.c',
    description:
      'Enhance global support for efforts to combat poaching and trafficking of protected species, including by increasing the capacity of local communities to pursue sustainable livelihood opportunities.',
  },

  // ── SDG 16: Peace, Justice and Strong Institutions ───────────────────────
  {
    id: 'target_16_1',
    sdg_number: 16,
    target_number: '16.1',
    description: 'Significantly reduce all forms of violence and related death rates everywhere.',
  },
  {
    id: 'target_16_2',
    sdg_number: 16,
    target_number: '16.2',
    description:
      'End abuse, exploitation, trafficking and all forms of violence against and torture of children.',
  },
  {
    id: 'target_16_3',
    sdg_number: 16,
    target_number: '16.3',
    description:
      'Promote the rule of law at the national and international levels and ensure equal access to justice for all.',
  },
  {
    id: 'target_16_4',
    sdg_number: 16,
    target_number: '16.4',
    description:
      'By 2030, significantly reduce illicit financial and arms flows, strengthen the recovery and return of stolen assets and combat all forms of organised crime.',
  },
  {
    id: 'target_16_5',
    sdg_number: 16,
    target_number: '16.5',
    description: 'Substantially reduce corruption and bribery in all their forms.',
  },
  {
    id: 'target_16_6',
    sdg_number: 16,
    target_number: '16.6',
    description: 'Develop effective, accountable and transparent institutions at all levels.',
  },
  {
    id: 'target_16_7',
    sdg_number: 16,
    target_number: '16.7',
    description:
      'Ensure responsive, inclusive, participatory and representative decision-making at all levels.',
  },
  {
    id: 'target_16_8',
    sdg_number: 16,
    target_number: '16.8',
    description:
      'Broaden and strengthen the participation of developing countries in the institutions of global governance.',
  },
  {
    id: 'target_16_9',
    sdg_number: 16,
    target_number: '16.9',
    description: 'By 2030, provide legal identity for all, including birth registration.',
  },
  {
    id: 'target_16_10',
    sdg_number: 16,
    target_number: '16.10',
    description:
      'Ensure public access to information and protect fundamental freedoms, in accordance with national legislation and international agreements.',
  },
  {
    id: 'target_16_a',
    sdg_number: 16,
    target_number: '16.a',
    description:
      'Strengthen relevant national institutions, including through international cooperation, for building capacity at all levels to prevent violence and combat terrorism and crime.',
  },
  {
    id: 'target_16_b',
    sdg_number: 16,
    target_number: '16.b',
    description:
      'Promote and enforce non-discriminatory laws and policies for sustainable development.',
  },

  // ── SDG 17: Partnerships for the Goals ───────────────────────────────────
  {
    id: 'target_17_1',
    sdg_number: 17,
    target_number: '17.1',
    description:
      'Strengthen domestic resource mobilisation, including through international support to developing countries, to improve domestic capacity for tax and other revenue collection.',
  },
  {
    id: 'target_17_2',
    sdg_number: 17,
    target_number: '17.2',
    description:
      'Developed countries to implement fully their official development assistance commitments, including the commitment by many developed countries to achieve the target of 0.7 per cent of ODA/GNI.',
  },
  {
    id: 'target_17_3',
    sdg_number: 17,
    target_number: '17.3',
    description:
      'Mobilise additional financial resources for developing countries from multiple sources.',
  },
  {
    id: 'target_17_4',
    sdg_number: 17,
    target_number: '17.4',
    description:
      'Assist developing countries in attaining long-term debt sustainability through coordinated policies aimed at fostering debt financing, debt relief and debt restructuring, as appropriate.',
  },
  {
    id: 'target_17_5',
    sdg_number: 17,
    target_number: '17.5',
    description: 'Adopt and implement investment promotion regimes for least developed countries.',
  },
  {
    id: 'target_17_6',
    sdg_number: 17,
    target_number: '17.6',
    description:
      'Enhance North-South, South-South and triangular regional and international cooperation on and access to science, technology and innovation.',
  },
  {
    id: 'target_17_7',
    sdg_number: 17,
    target_number: '17.7',
    description:
      'Promote the development, transfer, dissemination and diffusion of environmentally sound technologies to developing countries on favourable terms.',
  },
  {
    id: 'target_17_8',
    sdg_number: 17,
    target_number: '17.8',
    description:
      'Fully operationalise the technology bank and science, technology and innovation capacity-building mechanism for least developed countries by 2017.',
  },
  {
    id: 'target_17_9',
    sdg_number: 17,
    target_number: '17.9',
    description:
      'Enhance international support for implementing effective and targeted capacity-building in developing countries to support national plans to implement all the Sustainable Development Goals.',
  },
  {
    id: 'target_17_10',
    sdg_number: 17,
    target_number: '17.10',
    description:
      'Promote a universal, rules-based, open, non-discriminatory and equitable multilateral trading system under the World Trade Organization.',
  },
  {
    id: 'target_17_11',
    sdg_number: 17,
    target_number: '17.11',
    description:
      "Significantly increase the exports of developing countries, in particular with a view to doubling the least developed countries' share of global exports by 2020.",
  },
  {
    id: 'target_17_12',
    sdg_number: 17,
    target_number: '17.12',
    description:
      'Realise timely implementation of duty-free and quota-free market access on a lasting basis for all least developed countries.',
  },
  {
    id: 'target_17_13',
    sdg_number: 17,
    target_number: '17.13',
    description:
      'Enhance global macroeconomic stability, including through policy coordination and policy coherence.',
  },
  {
    id: 'target_17_14',
    sdg_number: 17,
    target_number: '17.14',
    description: 'Enhance policy coherence for sustainable development.',
  },
  {
    id: 'target_17_15',
    sdg_number: 17,
    target_number: '17.15',
    description:
      "Respect each country's policy space and leadership to establish and implement policies for poverty eradication and sustainable development.",
  },
  {
    id: 'target_17_16',
    sdg_number: 17,
    target_number: '17.16',
    description:
      'Enhance the Global Partnership for Sustainable Development, complemented by multi-stakeholder partnerships that mobilise and share knowledge, expertise, technology and financial resources.',
  },
  {
    id: 'target_17_17',
    sdg_number: 17,
    target_number: '17.17',
    description:
      'Encourage and promote effective public, public-private and civil society partnerships, building on the experience and resourcing strategies of partnerships.',
  },
  {
    id: 'target_17_18',
    sdg_number: 17,
    target_number: '17.18',
    description:
      'By 2020, enhance capacity-building support to developing countries to increase significantly the availability of high-quality, timely and reliable data disaggregated by income, gender, age, race, ethnicity, migratory status, disability, geographic location and other characteristics relevant.',
  },
  {
    id: 'target_17_19',
    sdg_number: 17,
    target_number: '17.19',
    description:
      'By 2030, build on existing initiatives to develop measurements of progress on sustainable development that complement gross domestic product, and support statistical capacity-building in developing countries.',
  },
];

/** Convenience map: target slug → sdg_number (for cross-referencing). */
export const SDG_ID_TO_NUMBER: Record<string, number> = Object.fromEntries(
  TARGETS.map((t) => [t.id, t.sdg_number]),
);
