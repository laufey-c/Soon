export const VIRTUAL_WIDTH = 360;
export const VIRTUAL_HEIGHT = 202;

export const ARENA_BOUNDS = {
  minX: 28,
  maxX: 332,
  minY: 42,
  maxY: 168,
} as const;

export type GameModeState = 'title' | 'hub' | 'playing' | 'paused' | 'gameover';

export type MatchMode = 'story' | 'vs_bot';

export type AbilityId =
  | 'punch'
  | 'pistol'
  | 'gatling'
  | 'bazooka'
  | 'rocket'
  | 'balloon'
  | 'gear2';

export type AbilityPhase = 'idle' | 'windup' | 'active' | 'recovery';

export interface AbilityDefinition {
  id: AbilityId;
  key: string;
  name: string;
  shortName: string;
  role: string;
  requiresFruit: boolean;
  cooldown: number;
  windupDuration: number;
  activeDuration: number;
  recoveryDuration: number;
  damage: number;
  range: number;
  knockback: number;
  accentColor: string;
}

export interface ActiveAbilityCast {
  id: AbilityId;
  phase: AbilityPhase;
  timer: number;
  duration: number;
  dirX: number;
  dirY: number;
  targetX: number;
  targetY: number;
  stretchProgress: number;
  hitTargetIds: number[];
  gatlingShotsFired: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facingX: number;
  life: number;
  maxLife: number;
}

export interface CharacterState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  facingX: number;
  facingY: number;
  hp: number;
  maxHp: number;
  hasEatenFruit: boolean;
  eatingTimer: number; // > 0 while chomping the Gomu Gomu no Mi
  selectedAbility: AbilityId;
  cooldowns: Record<AbilityId, number>;
  cast: ActiveAbilityCast | null;
  moveTarget: { x: number; y: number; autoEatFruit?: boolean } | null;
  walkDistance: number;
  squashX: number;
  squashY: number;
  invulnTimer: number;
  hitFlashTimer: number;
  balloonActiveTimer: number;
  gear2Timer: number;
  ultimateCharge: number;
  ultimateMaxCharge: number;
  afterimages: Afterimage[];
}

export interface FruitState {
  x: number;
  y: number;
  radius: number;
  available: boolean;
  bobPhase: number;
}

export type TargetKind = 'dummy' | 'crate' | 'crab' | 'charger';

export type EnemyStatePhase = 'idle' | 'patrol' | 'chase' | 'windup' | 'lunge' | 'ko';

export interface ArenaTarget {
  id: number;
  kind: TargetKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  phase: EnemyStatePhase;
  phaseTimer: number;
  hitFlashTimer: number;
  wobbleAmp: number;
  wobblePhase: number;
  koTimer: number;
  patrolOriginX: number;
  patrolOriginY: number;
  patrolAngle: number;
  lungeDirX: number;
  lungeDirY: number;
  points: number;
}

export interface PickupItem {
  id: number;
  kind: 'meat' | 'coin';
  x: number;
  y: number;
  vy: number;
  z: number;
  life: number;
}

export interface FloatingCallout {
  id: number;
  text: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

export interface AnchorPost {
  id: number;
  x: number;
  y: number;
  radius: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface ShockwaveRing {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface SimulationInput {
  moveX: number; // -1..1
  moveY: number; // -1..1
  aimX: number;  // world X
  aimY: number;  // world Y
  castPressed: boolean;
}

export interface WorldState {
  mode: GameModeState;
  matchMode: MatchMode;
  time: number;
  hitstopTimer: number;
  shakeTrauma: number;
  score: number;
  bestScore: number;
  combo: number;
  comboTimer: number;
  wave: number;
  targetsCleared: number;
  fruitsEatenRun: number;
  gear2CountRun: number;
  nextEntityId: number;
  character: CharacterState;
  fruit: FruitState;
  posts: AnchorPost[];
  targets: ArenaTarget[];
  pickups: PickupItem[];
  callouts: FloatingCallout[];
  particles: Particle[];
  rings: ShockwaveRing[];
  particleCursor: number;
  ringCursor: number;
  outcome: 'none' | 'victory' | 'defeat';
  defeatDelayTimer: number;
}

export interface HudSnapshot {
  mode: GameModeState;
  matchMode: MatchMode;
  hp: number;
  maxHp: number;
  hasEatenFruit: boolean;
  isEating: boolean;
  selectedAbility: AbilityId;
  cooldowns: Record<AbilityId, number>;
  score: number;
  bestScore: number;
  combo: number;
  wave: number;
  targetsRemaining: number;
  targetsCleared: number;
  fruitsEatenRun: number;
  gear2CountRun: number;
  outcome: 'none' | 'victory' | 'defeat';
  fruitAvailable: boolean;
  gear2Timer: number;
  ultimateCharge: number;
  ultimateMaxCharge: number;
}
