// Core layout constants, maritime palette, Tide Cycle rules, and status metadata for TIDECRAFT.

export const VIEWPORT = {
  width: 1280,
  height: 800,
};

export const HUD = {
  topBarHeight: 54,
  handCenterY: 662,
  cardWidth: 148,
  cardHeight: 204,
  energyOrbX: 112,
  energyOrbY: 604,
  endTurnX: 1148,
  endTurnY: 604,
  endTurnW: 162,
  endTurnH: 58,
  drawPileX: 62,
  drawPileY: 744,
  discardPileX: 1218,
  discardPileY: 744,
};

export const PALETTE = {
  abyssTop: '#061524',
  abyssMid: '#0c2740',
  abyssDeep: '#05101b',
  seafloor: '#081b2c',
  caustic: 'rgba(116, 226, 236, 0.14)',
  brass: '#d4a853',
  brassLight: '#f3d78e',
  brassDark: '#7b5b24',
  parchment: '#f4e7c8',
  parchmentDark: '#dcc696',
  ink: '#16212c',
  panelBg: 'rgba(9, 25, 42, 0.92)',
  panelBorder: '#c99c49',
  textPrimary: '#f4efe2',
  textMuted: '#a6c0d4',
  hpRed: '#e25454',
  hpDark: '#4a1820',
  hullBlue: '#48b2e8',
  hullDark: '#163d5c',
  gold: '#f5c542',
  strikeBg: '#4c1d24',
  strikeEdge: '#e06458',
  bulwarkBg: '#16354d',
  bulwarkEdge: '#4db8e8',
  currentBg: '#2b1e4a',
  currentEdge: '#b784f5',
  curseBg: '#27292e',
  curseEdge: '#7e8691',
  tideEbb: '#54b7e6',
  tideSwell: '#49d6b3',
  tideSurge: '#f48c42',
};

export const TIDE_PHASES = [
  {
    id: 'ebb',
    label: 'EBB TIDE',
    shortLabel: 'EBB',
    color: PALETTE.tideEbb,
    bonusText: 'Bulwarks grant +3 Hull',
    hullBonus: 3,
    attackBonus: 0,
    extraDraw: 0,
  },
  {
    id: 'swell',
    label: 'SWELL TIDE',
    shortLabel: 'SWELL',
    color: PALETTE.tideSwell,
    bonusText: 'Draw +1 card on turn start',
    hullBonus: 0,
    attackBonus: 0,
    extraDraw: 1,
  },
  {
    id: 'surge',
    label: 'SURGE TIDE',
    shortLabel: 'SURGE',
    color: PALETTE.tideSurge,
    bonusText: 'Strikes deal +3 damage',
    hullBonus: 0,
    attackBonus: 3,
    extraDraw: 0,
  },
];

export const STATUS_INFO = {
  soaked: {
    name: 'Soaked',
    short: 'SOAK',
    color: '#4fc3f7',
    desc: 'Next Strike deals +4 damage and consumes 1 stack.',
  },
  pressure: {
    name: 'Pressure',
    short: 'PRES',
    color: '#c084fc',
    desc: 'At 5 stacks, bursts for 18 piercing Crush damage.',
  },
  barnacle: {
    name: 'Barnacle',
    short: 'THORN',
    color: '#52d6a0',
    desc: 'Deals damage equal to stacks when struck by an enemy.',
  },
  anchor: {
    name: 'Anchor',
    short: 'ANCH',
    color: '#f5c542',
    desc: 'Retain up to stacks of Hull into next turn.',
  },
  vulnerable: {
    name: 'Vulnerable',
    short: 'VULN',
    color: '#f87171',
    desc: 'Takes 50% more damage from Strikes.',
  },
  weak: {
    name: 'Weak',
    short: 'WEAK',
    color: '#94a3b8',
    desc: 'Deals 25% less attack damage.',
  },
  tidePower: {
    name: 'Undertow',
    short: 'FLOW',
    color: '#38bdf8',
    desc: 'Deals damage to all enemies whenever the Tide shifts.',
  },
  hullPower: {
    name: 'Coral Plating',
    short: 'CORAL',
    color: '#34d399',
    desc: 'Gain Hull at the start of every turn.',
  },
};

export const ROOM_TYPES = {
  combat: { id: 'combat', label: 'Skirmish', color: '#e06458' },
  elite: { id: 'elite', label: 'Abyssal Elite', color: '#f59e0b' },
  harbor: { id: 'harbor', label: 'Haven Harbor', color: '#38bdf8' },
  shop: { id: 'shop', label: 'Chandler', color: '#f5c542' },
  event: { id: 'event', label: 'Wreckage', color: '#c084fc' },
  boss: { id: 'boss', label: 'Trench Boss', color: '#f43f5e' },
};

export const RUN_DEFAULTS = {
  maxHp: 76,
  baseEnergy: 3,
  baseHandDraw: 5,
  startGold: 85,
  totalFathoms: 9,
};
