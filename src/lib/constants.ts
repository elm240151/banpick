// ========== 配色常量 ==========
export const COLORS = {
  beige: '#F5F0E8',
  beigeDark: '#E8E0D0',
  beigeDarker: '#D8CFB8',
  blueLight: '#B8D4E3',
  blueMedium: '#8BB8D0',
  blueDark: '#5A9AB5',
  pinkLight: '#F0C8D0',
  pinkMedium: '#E8A0AC',
  pinkDark: '#D48090',
  textPrimary: '#2D2D2D',
  textSecondary: '#6B6B6B',
  surface: '#FFFFFF',
  surfaceAlt: '#FAF7F2',
} as const;

// ========== 游戏限制 ==========
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 5;
export const MIN_ROUNDS = 10;
export const MAX_ROUNDS = 20;
export const BANS_PER_PLAYER = 2;
export const PICKS_PER_PLAYER = 1;
export const SPECIAL_SERIES_MAX = 8;  // 系列1-8有特殊规则
export const SPECIAL_SERIES_PICK_LIMIT = 2;  // 系列1-8每局可Pick 2次
export const NORMAL_SERIES_PICK_LIMIT = 1;   // 系列9+每局可Pick 1次

// ========== 房间码词库 ==========
export const ADJECTIVES = [
  'Azure', 'Bold', 'Crimson', 'Daring', 'Electric', 'Fierce', 'Golden', 'Happy',
  'Icy', 'Jade', 'Keen', 'Lunar', 'Magic', 'Noble', 'Olive', 'Prime',
  'Quick', 'Rapid', 'Silent', 'Thunder', 'Ultra', 'Vivid', 'Wild', 'Zen',
  'Amber', 'Brave', 'Coral', 'Dusty', 'Early', 'Frost', 'Grand', 'Hazy',
  'Iron', 'Jolly', 'Karma', 'Lemon', 'Mint', 'Neon', 'Onyx', 'Pearl',
  'Quiet', 'Rusty', 'Sharp', 'Tidal', 'Urban', 'Vapor', 'Warm', 'Zesty',
  'Agile', 'Blaze',
];

export const ANIMALS = [
  'Fox', 'Eagle', 'Wolf', 'Shark', 'Bear', 'Hawk', 'Lynx', 'Owl',
  'Cobra', 'Dragon', 'Falcon', 'Gecko', 'Heron', 'Ibex', 'Jaguar', 'Koala',
  'Lion', 'Moose', 'Newt', 'Orca', 'Panda', 'Quail', 'Raven', 'Swan',
  'Tiger', 'Urchin', 'Viper', 'Whale', 'Xerus', 'Yak', 'Zebra', 'Aspen',
  'Bison', 'Condor', 'Dingo', 'Elk', 'Finch', 'Gator', 'Hyena', 'Impala',
  'Jackal', 'Kudu', 'Lemur', 'Macaw', 'Narwhal', 'Otter', 'Python', 'Quokka',
  'Robin', 'Skink',
];
