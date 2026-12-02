export const SEASONS = [
  { name: 'Spring', color: '#a9bd76', sky: ['#e9a588', '#f6d79d'] },
  { name: 'Summer', color: '#f4cc70', sky: ['#e9a173', '#ffda99'] },
  { name: 'Autumn', color: '#ed9a67', sky: ['#d28470', '#f9c184'] },
  { name: 'Winter', color: '#b2c5d5', sky: ['#9aa7b8', '#efd4b0'] },
];

export const CROPS = [
  { name: 'Sunpetal', days: 2, cost: 2, value: 4, season: 0, color: '#ffd067', leaf: '#8baa55' },
  { name: 'Moonberry', days: 3, cost: 3, value: 7, season: 1, color: '#b6a0e7', leaf: '#648e86' },
  { name: 'Star Carrot', days: 4, cost: 4, value: 10, season: 2, color: '#ffa359', leaf: '#9fae59' },
  { name: 'Ember Pepper', days: 5, cost: 5, value: 15, season: 3, color: '#f17158', leaf: '#6fa575' },
];

export const TOOLS = ['Plant', 'Water', 'Harvest', 'Compost'];
export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASONS.length;
export const CAN_CAPACITY = 6;
