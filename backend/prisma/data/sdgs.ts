/**
 * SDG reference data — all 17 Sustainable Development Goals.
 * Source: United Nations, https://sdgs.un.org/goals
 */

export interface SdgData {
  sdgNumber: number;
  name: string;
  description: string;
  color: string; // hex, official UN palette
  icon: string; // emoji shorthand used in UI
}

export const SDGS: SdgData[] = [
  {
    sdgNumber: 1,
    name: 'No Poverty',
    description:
      'End poverty in all its forms everywhere by 2030, ensuring social protection systems and equal rights to economic resources for all.',
    color: '#E5243B',
    icon: '🏘️',
  },
  {
    sdgNumber: 2,
    name: 'Zero Hunger',
    description:
      'End hunger, achieve food security and improved nutrition and promote sustainable agriculture worldwide.',
    color: '#DDA63A',
    icon: '🌾',
  },
  {
    sdgNumber: 3,
    name: 'Good Health and Well-being',
    description:
      'Ensure healthy lives and promote well-being for all at all ages, covering reproductive health, disease prevention and universal health coverage.',
    color: '#4C9F38',
    icon: '💚',
  },
  {
    sdgNumber: 4,
    name: 'Quality Education',
    description:
      'Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.',
    color: '#C5192D',
    icon: '📚',
  },
  {
    sdgNumber: 5,
    name: 'Gender Equality',
    description:
      'Achieve gender equality and empower all women and girls by ending discrimination and violence and ensuring full participation in leadership.',
    color: '#FF3A21',
    icon: '⚡',
  },
  {
    sdgNumber: 6,
    name: 'Clean Water and Sanitation',
    description:
      'Ensure availability and sustainable management of water and sanitation for all, including safe drinking water and adequate sanitation.',
    color: '#26BDE2',
    icon: '💧',
  },
  {
    sdgNumber: 7,
    name: 'Affordable and Clean Energy',
    description:
      'Ensure access to affordable, reliable, sustainable and modern energy for all through renewable sources and energy efficiency.',
    color: '#FCC30B',
    icon: '☀️',
  },
  {
    sdgNumber: 8,
    name: 'Decent Work and Economic Growth',
    description:
      'Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all.',
    color: '#A21942',
    icon: '💼',
  },
  {
    sdgNumber: 9,
    name: 'Industry, Innovation and Infrastructure',
    description:
      'Build resilient infrastructure, promote inclusive and sustainable industrialisation and foster innovation.',
    color: '#FD6925',
    icon: '🏗️',
  },
  {
    sdgNumber: 10,
    name: 'Reduced Inequalities',
    description:
      'Reduce inequality within and among countries by promoting social, economic and political inclusion of all, irrespective of age, sex, disability or origin.',
    color: '#DD1367',
    icon: '🤝',
  },
  {
    sdgNumber: 11,
    name: 'Sustainable Cities and Communities',
    description:
      'Make cities and human settlements inclusive, safe, resilient and sustainable through affordable housing and sustainable transport.',
    color: '#FD9D24',
    icon: '🏙️',
  },
  {
    sdgNumber: 12,
    name: 'Responsible Consumption and Production',
    description:
      'Ensure sustainable consumption and production patterns by reducing waste, managing chemicals safely and promoting sustainable procurement.',
    color: '#BF8B2E',
    icon: '♻️',
  },
  {
    sdgNumber: 13,
    name: 'Climate Action',
    description:
      'Take urgent action to combat climate change and its impacts by strengthening resilience and adaptive capacity.',
    color: '#3F7E44',
    icon: '🌍',
  },
  {
    sdgNumber: 14,
    name: 'Life Below Water',
    description:
      'Conserve and sustainably use the oceans, seas and marine resources for sustainable development.',
    color: '#0A97D9',
    icon: '🌊',
  },
  {
    sdgNumber: 15,
    name: 'Life on Land',
    description:
      'Protect, restore and promote sustainable use of terrestrial ecosystems, sustainably manage forests, combat desertification and halt biodiversity loss.',
    color: '#56C02B',
    icon: '🌿',
  },
  {
    sdgNumber: 16,
    name: 'Peace, Justice and Strong Institutions',
    description:
      'Promote peaceful and inclusive societies, provide access to justice for all and build effective, accountable and inclusive institutions.',
    color: '#00689D',
    icon: '⚖️',
  },
  {
    sdgNumber: 17,
    name: 'Partnerships for the Goals',
    description:
      'Strengthen the means of implementation and revitalise the global partnership for sustainable development.',
    color: '#19486A',
    icon: '🌐',
  },
];
