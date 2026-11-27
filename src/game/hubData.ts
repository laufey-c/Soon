export type HubTab =
  | 'inventory'
  | 'gacha'
  | 'news'
  | 'challenges'
  | 'story'
  | 'vs_bot';

export type EquipSlotId = 'head' | 'necklace' | 'pants' | 'special';

export interface EquipSlotMeta {
  id: EquipSlotId;
  label: string;
  description: string;
}

export const EQUIP_SLOTS: EquipSlotMeta[] = [
  {
    id: 'head',
    label: 'Head',
    description: 'Hats, crowns, bandanas, and battle visors.',
  },
  {
    id: 'necklace',
    label: 'Necklace',
    description: 'Amulets, sea charms, and combat talismans.',
  },
  {
    id: 'pants',
    label: 'Pants',
    description: 'Shorts, trousers, and agility leg gear.',
  },
  {
    id: 'special',
    label: 'Special',
    description: 'Devil Fruits, cloaks, and signature relics.',
  },
];

export interface HubNewsPost {
  id: string;
  date: string;
  category: string;
  title: string;
  body: string;
}

export const HUB_NEWS: HubNewsPost[] = [
  {
    id: 'sea-fighters-launch',
    date: 'Nov 2026',
    category: 'Update',
    title: 'Welcome to Sea Fighters',
    body: 'The main menu now opens straight into your Sea Fighters Hub with Inventory, Gacha Vault, News, Challenges, Story Mode, and VS Bot.',
  },
  {
    id: 'cooldown-rebalance',
    date: 'Nov 2026',
    category: 'Balance',
    title: 'Side Ability Rail & Tactical Cooldowns',
    body: 'Attacks now sit in a compact side panel so all moves stay visible at once, paired with longer real-game cooldowns and Gear 2 cooldown acceleration.',
  },
  {
    id: 'equipment-slots',
    date: 'Nov 2026',
    category: 'System',
    title: 'Fighter Loadout Slots Prepared',
    body: 'Head, Necklace, Pants, and Special slots are ready inside the Character & Skin Editor for upcoming gear and fighter releases.',
  },
];

export interface PlayerProgressStats {
  bestScore: number;
  totalKos: number;
  fruitsEaten: number;
  gear2Activations: number;
}

export interface ChallengeItem {
  id: string;
  title: string;
  goalLabel: string;
  current: number;
  target: number;
  rewardNote: string;
}

export function buildChallenges(stats: PlayerProgressStats): ChallengeItem[] {
  return [
    {
      id: 'eat-fruit',
      title: 'Awaken Devil Fruit',
      goalLabel: 'Eat the Gomu Gomu no Mi in combat',
      current: Math.min(1, stats.fruitsEaten),
      target: 1,
      rewardNote: 'Unlocks Gear 2 charge',
    },
    {
      id: 'activate-gear2',
      title: 'Steam Overdrive',
      goalLabel: 'Activate Gear 2 ultimate in a match',
      current: Math.min(3, stats.gear2Activations),
      target: 3,
      rewardNote: 'Mastery milestone',
    },
    {
      id: 'ko-targets',
      title: 'Pier Brawler',
      goalLabel: 'Knock out 10 training bots or targets',
      current: Math.min(10, stats.totalKos),
      target: 10,
      rewardNote: 'Bounty rank progression',
    },
    {
      id: 'bounty-500',
      title: 'Rising Pirate',
      goalLabel: 'Reach 500 Bounty in a single run',
      current: Math.min(500, stats.bestScore),
      target: 500,
      rewardNote: 'High-score benchmark',
    },
  ];
}
