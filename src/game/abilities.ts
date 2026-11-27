import { AbilityDefinition, AbilityId } from './types';

export const ABILITIES: Record<AbilityId, AbilityDefinition> = {
  punch: {
    id: 'punch',
    key: '1',
    name: 'Stubby Punch',
    shortName: 'Punch',
    role: 'Short melee jab',
    requiresFruit: false,
    cooldown: 0.55,
    windupDuration: 0.08,
    activeDuration: 0.14,
    recoveryDuration: 0.12,
    damage: 15,
    range: 34,
    knockback: 95,
    accentColor: '#d97706',
  },
  pistol: {
    id: 'pistol',
    key: '1',
    name: 'Gomu Gomu no Pistol',
    shortName: 'Pistol',
    role: 'Long rubber snipe',
    requiresFruit: true,
    cooldown: 2.2,
    windupDuration: 0.12,
    activeDuration: 0.24,
    recoveryDuration: 0.14,
    damage: 35,
    range: 138,
    knockback: 185,
    accentColor: '#dc2626',
  },
  gatling: {
    id: 'gatling',
    key: '2',
    name: 'Gomu Gomu no Gatling',
    shortName: 'Gatling',
    role: 'Rapid fist barrage',
    requiresFruit: true,
    cooldown: 5.5,
    windupDuration: 0.1,
    activeDuration: 0.68,
    recoveryDuration: 0.18,
    damage: 14,
    range: 84,
    knockback: 75,
    accentColor: '#ea580c',
  },
  bazooka: {
    id: 'bazooka',
    key: '3',
    name: 'Gomu Gomu no Bazooka',
    shortName: 'Bazooka',
    role: 'Heavy double launch',
    requiresFruit: true,
    cooldown: 7.0,
    windupDuration: 0.22,
    activeDuration: 0.22,
    recoveryDuration: 0.24,
    damage: 55,
    range: 92,
    knockback: 310,
    accentColor: '#b91c1c',
  },
  rocket: {
    id: 'rocket',
    key: '4',
    name: 'Gomu Gomu no Rocket',
    shortName: 'Rocket',
    role: 'Grapple slingshot',
    requiresFruit: true,
    cooldown: 5.0,
    windupDuration: 0.14,
    activeDuration: 0.32,
    recoveryDuration: 0.16,
    damage: 32,
    range: 145,
    knockback: 210,
    accentColor: '#9333ea',
  },
  balloon: {
    id: 'balloon',
    key: '5',
    name: 'Gomu Gomu no Balloon',
    shortName: 'Balloon',
    role: 'Inflate & bounce foes',
    requiresFruit: true,
    cooldown: 9.0,
    windupDuration: 0.08,
    activeDuration: 0.95,
    recoveryDuration: 0.18,
    damage: 20,
    range: 48,
    knockback: 270,
    accentColor: '#2563eb',
  },
  gear2: {
    id: 'gear2',
    key: 'Q',
    name: 'Gear 2',
    shortName: 'Gear 2',
    role: 'Steam overdrive ult',
    requiresFruit: true,
    cooldown: 0.5,
    windupDuration: 0.16,
    activeDuration: 0.24,
    recoveryDuration: 0.1,
    damage: 45,
    range: 68,
    knockback: 280,
    accentColor: '#e11d48',
  },
};

export const GOMU_ABILITY_ORDER: AbilityId[] = [
  'pistol',
  'gatling',
  'bazooka',
  'rocket',
  'balloon',
];

export function getAvailableAbilities(hasEatenFruit: boolean): AbilityDefinition[] {
  if (!hasEatenFruit) {
    return [ABILITIES.punch];
  }
  return GOMU_ABILITY_ORDER.map((id) => ABILITIES[id]);
}

export function isAbilityUnlocked(id: AbilityId, hasEatenFruit: boolean): boolean {
  const def = ABILITIES[id];
  if (!def) return false;
  if (hasEatenFruit) {
    return def.requiresFruit; // Once fruit is eaten, punch upgrades into the Gomu abilities + Gear 2
  }
  return !def.requiresFruit;
}
