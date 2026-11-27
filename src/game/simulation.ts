import { ABILITIES, isAbilityUnlocked } from './abilities';
import {
  AbilityId,
  ARENA_BOUNDS,
  ArenaTarget,
  GameModeState,
  HudSnapshot,
  MatchMode,
  Particle,
  ShockwaveRing,
  SimulationInput,
  TargetKind,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  WorldState,
} from './types';

export type SimEvent =
  | { type: 'chomp' }
  | { type: 'fruit_awakened' }
  | { type: 'windup'; ability: AbilityId }
  | { type: 'cast'; ability: AbilityId }
  | { type: 'hit'; heavy: boolean }
  | { type: 'ko'; kind: TargetKind }
  | { type: 'bounce' }
  | { type: 'hurt' }
  | { type: 'pickup'; kind: 'meat' | 'coin' }
  | { type: 'wave_clear' };

const MAX_PARTICLES = 180;
const MAX_RINGS = 16;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function hypot(dx: number, dy: number): number {
  return Math.sqrt(dx * dx + dy * dy);
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 0.0001) return hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  return hypot(px - cx, py - cy);
}

function createParticlePool(): Particle[] {
  const pool: Particle[] = [];
  for (let i = 0; i < MAX_PARTICLES; i++) {
    pool.push({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      color: '#ffffff',
      life: 0,
      maxLife: 1,
      gravity: 0,
    });
  }
  return pool;
}

function createRingPool(): ShockwaveRing[] {
  const pool: ShockwaveRing[] = [];
  for (let i = 0; i < MAX_RINGS; i++) {
    pool.push({
      active: false,
      x: 0,
      y: 0,
      radius: 4,
      maxRadius: 28,
      color: '#ffffff',
      life: 0,
      maxLife: 0.3,
    });
  }
  return pool;
}

export function spawnParticle(
  world: WorldState,
  x: number,
  y: number,
  vx: number,
  vy: number,
  color: string,
  size = 2,
  maxLife = 0.35,
  gravity = 90
): void {
  const p = world.particles[world.particleCursor];
  world.particleCursor = (world.particleCursor + 1) % world.particles.length;
  p.active = true;
  p.x = x;
  p.y = y;
  p.vx = vx;
  p.vy = vy;
  p.color = color;
  p.size = size;
  p.life = maxLife;
  p.maxLife = maxLife;
  p.gravity = gravity;
}

export function spawnBurst(
  world: WorldState,
  x: number,
  y: number,
  count: number,
  colors: string[],
  speedMin = 30,
  speedMax = 110,
  size = 2,
  life = 0.4
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((i * 1.37) % 0.6);
    const speed = speedMin + ((i * 37) % 100) / 100 * (speedMax - speedMin);
    const color = colors[i % colors.length];
    spawnParticle(
      world,
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - 18,
      color,
      size,
      life,
      110
    );
  }
}

export function spawnRing(
  world: WorldState,
  x: number,
  y: number,
  maxRadius: number,
  color: string,
  maxLife = 0.28
): void {
  const r = world.rings[world.ringCursor];
  world.ringCursor = (world.ringCursor + 1) % world.rings.length;
  r.active = true;
  r.x = x;
  r.y = y;
  r.radius = 4;
  r.maxRadius = maxRadius;
  r.color = color;
  r.life = maxLife;
  r.maxLife = maxLife;
}

export function addCallout(
  world: WorldState,
  text: string,
  x: number,
  y: number,
  color = '#ffffff',
  big = false
): void {
  const id = world.nextEntityId++;
  world.callouts.push({
    id,
    text,
    x,
    y,
    vy: -22,
    color,
    life: big ? 1.15 : 0.75,
    maxLife: big ? 1.15 : 0.75,
    big,
  });
}

function makeTarget(
  world: WorldState,
  kind: TargetKind,
  x: number,
  y: number
): ArenaTarget {
  const id = world.nextEntityId++;
  if (kind === 'dummy') {
    return {
      id,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 10,
      hp: 90,
      maxHp: 90,
      phase: 'idle',
      phaseTimer: 0,
      hitFlashTimer: 0,
      wobbleAmp: 0,
      wobblePhase: 0,
      koTimer: 0,
      patrolOriginX: x,
      patrolOriginY: y,
      patrolAngle: 0,
      lungeDirX: 0,
      lungeDirY: 0,
      points: 100,
    };
  }
  if (kind === 'crate') {
    return {
      id,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 9,
      hp: 30,
      maxHp: 30,
      phase: 'idle',
      phaseTimer: 0,
      hitFlashTimer: 0,
      wobbleAmp: 0,
      wobblePhase: 0,
      koTimer: 0,
      patrolOriginX: x,
      patrolOriginY: y,
      patrolAngle: 0,
      lungeDirX: 0,
      lungeDirY: 0,
      points: 50,
    };
  }
  if (kind === 'crab') {
    return {
      id,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 9,
      hp: 65,
      maxHp: 65,
      phase: 'patrol',
      phaseTimer: 1.5,
      hitFlashTimer: 0,
      wobbleAmp: 0,
      wobblePhase: 0,
      koTimer: 0,
      patrolOriginX: x,
      patrolOriginY: y,
      patrolAngle: (id % 6) * 1.0,
      lungeDirX: 1,
      lungeDirY: 0,
      points: 150,
    };
  }
  // charger
  return {
    id,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 10,
    hp: 80,
    maxHp: 80,
    phase: 'chase',
    phaseTimer: 1.4,
    hitFlashTimer: 0,
    wobbleAmp: 0,
    wobblePhase: 0,
    koTimer: 0,
    patrolOriginX: x,
    patrolOriginY: y,
    patrolAngle: 0,
    lungeDirX: -1,
    lungeDirY: 0,
    points: 200,
  };
}

export function spawnWaveTargets(world: WorldState, wave: number): ArenaTarget[] {
  const list: ArenaTarget[] = [];
  // Wave 1 stays welcoming: dummies + crates + 1 gentle crab on the right side
  if (wave === 1) {
    list.push(makeTarget(world, 'dummy', 238, 86));
    list.push(makeTarget(world, 'dummy', 274, 134));
    list.push(makeTarget(world, 'crate', 216, 146));
    list.push(makeTarget(world, 'crate', 298, 76));
    list.push(makeTarget(world, 'crate', 194, 68));
    list.push(makeTarget(world, 'crab', 286, 108));
    return list;
  }

  // Wave 2+: progressively richer mix of dummies, crates, scuttling crabs, and telegraphing chargers
  const dummyCount = Math.min(3, 1 + Math.floor(wave / 2));
  const crateCount = 3;
  const crabCount = Math.min(3, 1 + Math.floor(wave / 2));
  const chargerCount = Math.min(3, wave - 1);

  const spots: Array<[number, number]> = [
    [245, 76],
    [285, 136],
    [215, 146],
    [304, 92],
    [206, 66],
    [258, 114],
    [180, 152],
    [310, 150],
    [226, 98],
    [270, 66],
  ];

  let idx = 0;
  const nextSpot = (): [number, number] => {
    const s = spots[idx % spots.length];
    idx++;
    return s;
  };

  for (let i = 0; i < dummyCount; i++) {
    const [x, y] = nextSpot();
    list.push(makeTarget(world, 'dummy', x, y));
  }
  for (let i = 0; i < crateCount; i++) {
    const [x, y] = nextSpot();
    list.push(makeTarget(world, 'crate', x, y));
  }
  for (let i = 0; i < crabCount; i++) {
    const [x, y] = nextSpot();
    list.push(makeTarget(world, 'crab', x, y));
  }
  for (let i = 0; i < chargerCount; i++) {
    const [x, y] = nextSpot();
    list.push(makeTarget(world, 'charger', x, y));
  }

  return list;
}

export function createInitialWorld(
  mode: GameModeState = 'title',
  bestScore = 0,
  matchMode: MatchMode = 'story'
): WorldState {
  const world: WorldState = {
    mode,
    matchMode,
    time: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    score: 0,
    bestScore,
    combo: 0,
    comboTimer: 0,
    wave: 1,
    targetsCleared: 0,
    fruitsEatenRun: 0,
    gear2CountRun: 0,
    nextEntityId: 1,
    character: {
      x: 94,
      y: 112,
      vx: 0,
      vy: 0,
      radius: 10,
      facingX: 1,
      facingY: 0,
      hp: 5,
      maxHp: 5,
      hasEatenFruit: false,
      eatingTimer: 0,
      selectedAbility: 'punch',
      cooldowns: {
        punch: 0,
        pistol: 0,
        gatling: 0,
        bazooka: 0,
        rocket: 0,
        balloon: 0,
        gear2: 0,
      },
      cast: null,
      moveTarget: null,
      walkDistance: 0,
      squashX: 1,
      squashY: 1,
      invulnTimer: 0,
      hitFlashTimer: 0,
      balloonActiveTimer: 0,
      gear2Timer: 0,
      ultimateCharge: 0,
      ultimateMaxCharge: 100,
      afterimages: [],
    },
    fruit: {
      x: 152,
      y: 110,
      radius: 9,
      available: true,
      bobPhase: 0,
    },
    posts: [
      { id: 901, x: 52, y: 58, radius: 7 },
      { id: 902, x: 308, y: 58, radius: 7 },
      { id: 903, x: 52, y: 156, radius: 7 },
      { id: 904, x: 308, y: 156, radius: 7 },
    ],
    targets: [],
    pickups: [],
    callouts: [],
    particles: createParticlePool(),
    rings: createRingPool(),
    particleCursor: 0,
    ringCursor: 0,
    outcome: 'none',
    defeatDelayTimer: 0,
  };

  const initialWave = matchMode === 'vs_bot' ? 2 : 1;
  world.wave = initialWave;
  world.targets = spawnWaveTargets(world, initialWave);
  return world;
}

export function selectAbility(world: WorldState, ability: AbilityId): boolean {
  if (!isAbilityUnlocked(ability, world.character.hasEatenFruit)) {
    return false;
  }
  world.character.selectedAbility = ability;
  return true;
}

export function setMoveTarget(
  world: WorldState,
  worldX: number,
  worldY: number
): void {
  const x = clamp(worldX, ARENA_BOUNDS.minX, ARENA_BOUNDS.maxX);
  const y = clamp(worldY, ARENA_BOUNDS.minY, ARENA_BOUNDS.maxY);

  // Check if user clicked near the available Gomu Gomu no Mi fruit
  const clickedFruit =
    world.fruit.available &&
    hypot(x - world.fruit.x, y - world.fruit.y) <= world.fruit.radius + 14;

  world.character.moveTarget = {
    x: clickedFruit ? world.fruit.x : x,
    y: clickedFruit ? world.fruit.y : y,
    autoEatFruit: clickedFruit,
  };
}

export function triggerAbility(
  world: WorldState,
  aimX: number,
  aimY: number,
  eventsOut?: SimEvent[]
): boolean {
  const ch = world.character;
  if (world.mode !== 'playing') return false;
  if (ch.eatingTimer > 0) return false;
  if (ch.cast !== null) return false;

  const abilityId = ch.selectedAbility;
  if (!isAbilityUnlocked(abilityId, ch.hasEatenFruit)) {
    return false;
  }
  if (ch.cooldowns[abilityId] > 0) {
    return false;
  }
  if (abilityId === 'gear2' && (ch.ultimateCharge < ch.ultimateMaxCharge || ch.gear2Timer > 0)) {
    return false;
  }

  const def = ABILITIES[abilityId];
  let dx = aimX - ch.x;
  let dy = aimY - ch.y;
  const dist = hypot(dx, dy);
  if (dist > 2) {
    dx /= dist;
    dy /= dist;
  } else {
    dx = ch.facingX;
    dy = ch.facingY;
  }

  ch.facingX = dx;
  ch.facingY = dy;
  const cdScale = ch.gear2Timer > 0 ? 0.65 : 1;
  ch.cooldowns[abilityId] = def.cooldown * cdScale;

  // For Rocket, snap target to an anchor post if close to the aim ray, else max range along aim
  let targetX = clamp(
    ch.x + dx * Math.min(dist > 4 ? dist : def.range, def.range),
    ARENA_BOUNDS.minX,
    ARENA_BOUNDS.maxX
  );
  let targetY = clamp(
    ch.y + dy * Math.min(dist > 4 ? dist : def.range, def.range),
    ARENA_BOUNDS.minY,
    ARENA_BOUNDS.maxY
  );

  if (abilityId === 'rocket') {
    let bestPostScore = Infinity;
    for (const post of world.posts) {
      const pdx = post.x - ch.x;
      const pdy = post.y - ch.y;
      const pdist = hypot(pdx, pdy);
      if (pdist > 20 && pdist <= def.range + 20) {
        const dot = (pdx / pdist) * dx + (pdy / pdist) * dy;
        if (dot > 0.78) {
          const score = (1 - dot) * 100 + pdist * 0.1;
          if (score < bestPostScore) {
            bestPostScore = score;
            targetX = post.x;
            targetY = post.y;
          }
        }
      }
    }
    ch.moveTarget = null;
  }

  const windupDur = ch.gear2Timer > 0 ? def.windupDuration * 0.65 : def.windupDuration;
  ch.cast = {
    id: abilityId,
    phase: 'windup',
    timer: windupDur,
    duration: windupDur,
    dirX: dx,
    dirY: dy,
    targetX,
    targetY,
    stretchProgress: 0,
    hitTargetIds: [],
    gatlingShotsFired: 0,
  };

  if (abilityId === 'bazooka' || abilityId === 'pistol') {
    ch.squashX = 0.86;
    ch.squashY = 1.16;
  } else if (abilityId === 'balloon') {
    ch.squashX = 1.24;
    ch.squashY = 0.82;
  } else if (abilityId === 'gear2') {
    ch.squashX = 1.28;
    ch.squashY = 0.76;
  }

  eventsOut?.push({ type: 'windup', ability: abilityId });
  return true;
}

export function triggerGear2Ultimate(
  world: WorldState,
  eventsOut?: SimEvent[]
): boolean {
  const ch = world.character;
  if (world.mode !== 'playing') return false;
  if (!ch.hasEatenFruit || ch.eatingTimer > 0) return false;
  if (ch.ultimateCharge < ch.ultimateMaxCharge || ch.gear2Timer > 0) return false;

  // Allow Gear 2 to interrupt recovery or idle cleanly
  if (ch.cast && ch.cast.phase !== 'recovery') return false;

  const prevSelected = ch.selectedAbility;
  ch.cast = null;
  ch.selectedAbility = 'gear2';
  const ok = triggerAbility(world, ch.x + ch.facingX * 40, ch.y + ch.facingY * 40, eventsOut);
  // Keep previous combat ability selected so player can keep punching immediately in Gear 2!
  ch.selectedAbility = prevSelected === 'gear2' ? 'pistol' : prevSelected;
  return ok;
}

export function respawnFruit(world: WorldState): void {
  world.fruit.available = true;
  world.fruit.x = 152;
  world.fruit.y = 110;
  world.character.hasEatenFruit = false;
  world.character.selectedAbility = 'punch';
  world.character.cast = null;
  world.character.balloonActiveTimer = 0;
  world.character.gear2Timer = 0;
  world.character.ultimateCharge = 0;
  world.character.afterimages = [];
  spawnRing(world, world.fruit.x, world.fruit.y, 24, '#a855f7', 0.35);
}

function applyHitToTarget(
  world: WorldState,
  target: ArenaTarget,
  damage: number,
  knockX: number,
  knockY: number,
  heavy: boolean,
  eventsOut?: SimEvent[]
): void {
  if (target.phase === 'ko') return;

  target.hp -= damage;
  target.hitFlashTimer = 0.08;
  target.vx += knockX;
  target.vy += knockY;
  target.wobbleAmp = Math.min(1, target.wobbleAmp + (heavy ? 0.9 : 0.45));

  world.combo += 1;
  world.comboTimer = 3.2;

  if (world.character.hasEatenFruit && world.character.gear2Timer <= 0) {
    world.character.ultimateCharge = Math.min(
      world.character.ultimateMaxCharge,
      world.character.ultimateCharge + (heavy ? 15 : 8)
    );
  }

  const bonus = Math.min(4, Math.floor(world.combo / 3));
  const hitPoints = (heavy ? 25 : 10) + bonus * 5;
  world.score += hitPoints;
  if (world.score > world.bestScore) {
    world.bestScore = world.score;
  }

  addCallout(
    world,
    `-${damage}`,
    target.x,
    target.y - 12,
    heavy ? '#fde047' : '#ffffff'
  );

  spawnBurst(
    world,
    target.x,
    target.y - 4,
    heavy ? 14 : 6,
    target.kind === 'crate'
      ? ['#d97706', '#b45309', '#fde68a']
      : world.character.gear2Timer > 0
        ? ['#ffffff', '#fda4af', '#fb7185']
        : ['#ffffff', '#fde047', '#ef4444'],
    35,
    heavy ? 130 : 80,
    heavy ? 3 : 2,
    0.34
  );

  if (heavy) {
    world.hitstopTimer = Math.max(world.hitstopTimer, 0.045);
    world.shakeTrauma = Math.min(1, world.shakeTrauma + 0.45);
    spawnRing(
      world,
      target.x,
      target.y,
      24,
      world.character.gear2Timer > 0 ? '#fda4af' : '#fef08a',
      0.24
    );
  } else {
    world.hitstopTimer = Math.max(world.hitstopTimer, 0.02);
    world.shakeTrauma = Math.min(1, world.shakeTrauma + 0.16);
  }

  eventsOut?.push({ type: 'hit', heavy });

  if (target.hp <= 0) {
    target.hp = 0;
    target.phase = 'ko';
    target.koTimer = 0.36;
    world.targetsCleared += 1;
    world.score += target.points;
    if (world.score > world.bestScore) {
      world.bestScore = world.score;
    }
    if (world.character.hasEatenFruit && world.character.gear2Timer <= 0) {
      world.character.ultimateCharge = Math.min(
        world.character.ultimateMaxCharge,
        world.character.ultimateCharge + 14
      );
    }
    addCallout(world, `+${target.points}`, target.x, target.y - 20, '#fde047', true);
    eventsOut?.push({ type: 'ko', kind: target.kind });

    // Chance to drop Meat or Bounty Coin
    const dropKind =
      world.character.hp < world.character.maxHp && target.id % 2 === 0
        ? 'meat'
        : 'coin';
    world.pickups.push({
      id: world.nextEntityId++,
      kind: dropKind,
      x: target.x,
      y: target.y,
      vy: -55,
      z: 2,
      life: 12,
    });
  }
}

function eatFruit(world: WorldState, eventsOut?: SimEvent[]): void {
  const ch = world.character;
  world.fruit.available = false;
  ch.hasEatenFruit = true;
  world.fruitsEatenRun += 1;
  ch.eatingTimer = 0.58;
  ch.selectedAbility = 'pistol';
  ch.ultimateCharge = ch.ultimateMaxCharge; // Gear 2 immediately ready after eating fruit!
  ch.moveTarget = null;
  ch.vx = 0;
  ch.vy = 0;
  ch.squashX = 1.36;
  ch.squashY = 0.72;
  world.hitstopTimer = 0.05;
  world.shakeTrauma = Math.min(1, world.shakeTrauma + 0.35);

  spawnBurst(
    world,
    ch.x,
    ch.y - 8,
    18,
    ['#a855f7', '#7e22ce', '#facc15', '#f472b6'],
    45,
    120,
    3,
    0.55
  );
  spawnRing(world, ch.x, ch.y - 4, 34, '#c084fc', 0.4);
  addCallout(world, 'CHOMP!', ch.x, ch.y - 22, '#e879f9', true);
  addCallout(world, 'GOMU GOMU!', ch.x, ch.y - 34, '#fde047', true);

  eventsOut?.push({ type: 'chomp' });
  eventsOut?.push({ type: 'fruit_awakened' });
}

function stepAbilityCast(
  world: WorldState,
  dt: number,
  eventsOut?: SimEvent[]
): void {
  const ch = world.character;
  const cast = ch.cast;
  if (!cast) return;

  const def = ABILITIES[cast.id];
  const isGear2 = ch.gear2Timer > 0;
  const speedScale = isGear2 && cast.id !== 'gear2' ? 1.45 : 1;
  cast.timer -= dt * speedScale;

  if (cast.phase === 'windup') {
    if (cast.timer <= 0) {
      cast.phase = 'active';
      cast.duration = def.activeDuration;
      cast.timer = def.activeDuration;
      eventsOut?.push({ type: 'cast', ability: cast.id });

      if (cast.id === 'gear2') {
        ch.gear2Timer = 8.0;
        ch.ultimateCharge = 0;
        world.gear2CountRun += 1;
        ch.squashX = 0.78;
        ch.squashY = 1.3;
        world.hitstopTimer = 0.055;
        world.shakeTrauma = Math.min(1, world.shakeTrauma + 0.55);
        addCallout(world, 'GEAR 2!', ch.x, ch.y - 26, '#fda4af', true);
        spawnRing(world, ch.x, ch.y - 4, 62, '#fda4af', 0.38);
        spawnBurst(
          world,
          ch.x,
          ch.y - 6,
          24,
          ['#ffffff', '#ffe4e6', '#fda4af', '#fb7185'],
          55,
          145,
          3,
          0.55
        );
      } else if (cast.id === 'bazooka') {
        addCallout(world, isGear2 ? 'JET BAZOOKA!' : 'BAZOOKA!', ch.x, ch.y - 22, isGear2 ? '#fda4af' : '#fca5a5', true);
      } else if (cast.id === 'pistol') {
        addCallout(world, isGear2 ? 'JET PISTOL!' : 'PISTOL!', ch.x, ch.y - 20, isGear2 ? '#fda4af' : '#fde047', isGear2);
      } else if (cast.id === 'gatling') {
        addCallout(world, isGear2 ? 'JET GATLING!' : 'GATLING!', ch.x, ch.y - 22, isGear2 ? '#fda4af' : '#fb923c', true);
      } else if (cast.id === 'rocket') {
        addCallout(world, isGear2 ? 'JET ROCKET!' : 'ROCKET!', ch.x, ch.y - 20, isGear2 ? '#fda4af' : '#d8b4fe', true);
      } else if (cast.id === 'balloon') {
        addCallout(world, 'BALLOON!', ch.x, ch.y - 26, '#93c5fd', true);
        ch.balloonActiveTimer = def.activeDuration;
      }
    }
    return;
  }

  if (cast.phase === 'active') {
    const progress = clamp(1 - cast.timer / Math.max(0.001, cast.duration), 0, 1);
    // Triangle curve 0 -> 1 -> 0 for elastic snap
    cast.stretchProgress = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
    const dmgScale = isGear2 ? 1.4 : 1;

    if (cast.id === 'gear2') {
      for (const target of world.targets) {
        if (target.phase === 'ko' || cast.hitTargetIds.includes(target.id)) continue;
        const gdx = target.x - ch.x;
        const gdy = target.y - ch.y;
        const gdist = hypot(gdx, gdy);
        if (gdist <= def.range) {
          cast.hitTargetIds.push(target.id);
          const nx = gdist > 0.1 ? gdx / gdist : 1;
          const ny = gdist > 0.1 ? gdy / gdist : 0;
          applyHitToTarget(
            world,
            target,
            def.damage,
            nx * def.knockback,
            ny * def.knockback,
            true,
            eventsOut
          );
        }
      }
    } else if (cast.id === 'punch' || cast.id === 'pistol' || cast.id === 'bazooka') {
      const reach = def.range * (cast.id === 'punch' ? 1 : Math.max(0.25, cast.stretchProgress));
      const tipX = ch.x + cast.dirX * reach;
      const tipY = ch.y + cast.dirY * reach;
      const hitWidth = cast.id === 'bazooka' ? 18 : cast.id === 'pistol' ? 11 : 12;

      for (const target of world.targets) {
        if (target.phase === 'ko' || cast.hitTargetIds.includes(target.id)) continue;
        const d = pointToSegmentDist(target.x, target.y, ch.x, ch.y, tipX, tipY);
        if (d <= hitWidth + target.radius) {
          cast.hitTargetIds.push(target.id);
          applyHitToTarget(
            world,
            target,
            Math.round(def.damage * dmgScale),
            cast.dirX * def.knockback * (isGear2 ? 1.2 : 1),
            cast.dirY * def.knockback * (isGear2 ? 1.2 : 1),
            cast.id !== 'punch',
            eventsOut
          );
        }
      }
    } else if (cast.id === 'gatling') {
      const totalShots = isGear2 ? 14 : 10;
      const expectedShots = Math.floor(progress * totalShots) + 1;
      while (cast.gatlingShotsFired < expectedShots) {
        cast.gatlingShotsFired += 1;
        const angleJitter = (((cast.gatlingShotsFired * 73) % 100) / 100 - 0.5) * 0.56;
        const baseAngle = Math.atan2(cast.dirY, cast.dirX) + angleJitter;
        const dx = Math.cos(baseAngle);
        const dy = Math.sin(baseAngle);
        const tipX = ch.x + dx * def.range;
        const tipY = ch.y + dy * def.range;

        spawnParticle(
          world,
          ch.x + dx * (26 + (cast.gatlingShotsFired % 4) * 12),
          ch.y + dy * (26 + (cast.gatlingShotsFired % 4) * 12) - 4,
          dx * 90,
          dy * 90,
          isGear2 ? '#fda4af' : '#fef08a',
          2,
          0.14,
          0
        );

        for (const target of world.targets) {
          if (target.phase === 'ko') continue;
          const d = pointToSegmentDist(target.x, target.y, ch.x, ch.y, tipX, tipY);
          if (d <= 12 + target.radius) {
            applyHitToTarget(
              world,
              target,
              Math.round(def.damage * dmgScale),
              dx * def.knockback,
              dy * def.knockback,
              false,
              eventsOut
            );
          }
        }
      }
    } else if (cast.id === 'rocket') {
      // Slingshot character toward targetX, targetY
      const rdx = cast.targetX - ch.x;
      const rdy = cast.targetY - ch.y;
      const rdist = hypot(rdx, rdy);
      if (rdist > 4) {
        const speed = isGear2 ? 460 : 340;
        const step = Math.min(rdist, speed * dt);
        ch.x += (rdx / rdist) * step;
        ch.y += (rdy / rdist) * step;
      }
      ch.x = clamp(ch.x, ARENA_BOUNDS.minX, ARENA_BOUNDS.maxX);
      ch.y = clamp(ch.y, ARENA_BOUNDS.minY, ARENA_BOUNDS.maxY);

      for (const target of world.targets) {
        if (target.phase === 'ko' || cast.hitTargetIds.includes(target.id)) continue;
        if (hypot(target.x - ch.x, target.y - ch.y) <= ch.radius + target.radius + 8) {
          cast.hitTargetIds.push(target.id);
          applyHitToTarget(
            world,
            target,
            Math.round(def.damage * dmgScale),
            cast.dirX * def.knockback,
            cast.dirY * def.knockback,
            true,
            eventsOut
          );
        }
      }
    } else if (cast.id === 'balloon') {
      ch.balloonActiveTimer = Math.max(0, cast.timer);
      for (const target of world.targets) {
        if (target.phase === 'ko') continue;
        const bdx = target.x - ch.x;
        const bdy = target.y - ch.y;
        const bdist = hypot(bdx, bdy);
        if (bdist <= def.range && !cast.hitTargetIds.includes(target.id)) {
          cast.hitTargetIds.push(target.id);
          const nx = bdist > 0.1 ? bdx / bdist : 1;
          const ny = bdist > 0.1 ? bdy / bdist : 0;
          applyHitToTarget(
            world,
            target,
            Math.round(def.damage * dmgScale),
            nx * def.knockback,
            ny * def.knockback,
            true,
            eventsOut
          );
          spawnRing(world, ch.x, ch.y - 4, 46, '#93c5fd', 0.25);
          eventsOut?.push({ type: 'bounce' });
        }
      }
    }

    if (cast.timer <= 0) {
      cast.phase = 'recovery';
      const recDur = isGear2 ? def.recoveryDuration * 0.65 : def.recoveryDuration;
      cast.duration = recDur;
      cast.timer = recDur;
      cast.stretchProgress = 0;
      ch.balloonActiveTimer = 0;
    }
    return;
  }

  if (cast.phase === 'recovery') {
    if (cast.timer <= 0) {
      ch.cast = null;
    }
  }
}

export function stepWorld(
  world: WorldState,
  input: SimulationInput,
  rawDt: number,
  eventsOut?: SimEvent[]
): void {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  world.time += dt;

  // Decay screen shake & visual flashes in real dt even during hitstop
  world.shakeTrauma = Math.max(0, world.shakeTrauma - dt * 2.4);
  if (world.character.hitFlashTimer > 0) {
    world.character.hitFlashTimer = Math.max(0, world.character.hitFlashTimer - dt);
  }
  for (const t of world.targets) {
    if (t.hitFlashTimer > 0) {
      t.hitFlashTimer = Math.max(0, t.hitFlashTimer - dt);
    }
  }

  // Title screen ambient motion only (fruit bobbing + gentle ocean)
  world.fruit.bobPhase += dt * 3.4;
  if (world.mode !== 'playing') {
    return;
  }

  // Handle defeat delay transition
  if (world.defeatDelayTimer > 0) {
    world.defeatDelayTimer -= dt;
    if (world.defeatDelayTimer <= 0) {
      world.mode = 'gameover';
      world.outcome = 'defeat';
    }
    return;
  }

  // Hitstop freezes simulation physics briefly on heavy impact
  if (world.hitstopTimer > 0) {
    world.hitstopTimer = Math.max(0, world.hitstopTimer - dt);
    return;
  }

  const ch = world.character;

  // Combo decay
  if (world.combo > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 0;
    }
  }

  // Cooldowns (tick faster in Gear 2)
  const cdRate = ch.gear2Timer > 0 ? 1.55 : 1;
  (Object.keys(ch.cooldowns) as AbilityId[]).forEach((id) => {
    if (ch.cooldowns[id] > 0) {
      ch.cooldowns[id] = Math.max(0, ch.cooldowns[id] - dt * cdRate);
    }
  });

  // Gear 2 Overdrive Timer, steam particles, & passive ultimate recharge
  if (ch.gear2Timer > 0) {
    const prevTick = Math.floor(ch.gear2Timer * 12);
    ch.gear2Timer = Math.max(0, ch.gear2Timer - dt);
    const currTick = Math.floor(ch.gear2Timer * 12);
    if (currTick !== prevTick) {
      spawnParticle(
        world,
        ch.x + (((Math.random() - 0.5) * 14) | 0),
        ch.y - 6 + (((Math.random() - 0.5) * 10) | 0),
        (Math.random() - 0.5) * 12,
        -26 - Math.random() * 14,
        Math.random() > 0.35 ? '#ffffff' : '#ffe4e6',
        2,
        0.38,
        -15
      );
    }
  } else if (ch.hasEatenFruit && ch.ultimateCharge < ch.ultimateMaxCharge) {
    ch.ultimateCharge = Math.min(ch.ultimateMaxCharge, ch.ultimateCharge + dt * 5);
  }

  // Fade Soru speed afterimages
  for (let i = ch.afterimages.length - 1; i >= 0; i--) {
    ch.afterimages[i].life -= dt;
    if (ch.afterimages[i].life <= 0) {
      ch.afterimages.splice(i, 1);
    }
  }

  if (ch.invulnTimer > 0) {
    ch.invulnTimer = Math.max(0, ch.invulnTimer - dt);
  }

  // Squash & stretch elastic spring back to (1, 1)
  const damp = 1 - Math.exp(-14 * dt);
  ch.squashX += (1 - ch.squashX) * damp;
  ch.squashY += (1 - ch.squashY) * damp;

  // Eating timer
  if (ch.eatingTimer > 0) {
    ch.eatingTimer = Math.max(0, ch.eatingTimer - dt);
  }

  // Cast input
  if (input.castPressed) {
    triggerAbility(world, input.aimX, input.aimY, eventsOut);
  }

  // Step active ability
  stepAbilityCast(world, dt, eventsOut);

  // Movement: WASD overrides click-to-move waypoint
  const canWalk = ch.eatingTimer <= 0 && (!ch.cast || ch.cast.id === 'balloon');
  let dirX = input.moveX;
  let dirY = input.moveY;
  const keyMag = hypot(dirX, dirY);

  if (keyMag > 0.05) {
    ch.moveTarget = null;
    dirX /= keyMag;
    dirY /= keyMag;
  } else if (ch.moveTarget && canWalk) {
    const tdx = ch.moveTarget.x - ch.x;
    const tdy = ch.moveTarget.y - ch.y;
    const tdist = hypot(tdx, tdy);
    if (tdist <= 3) {
      ch.moveTarget = null;
      dirX = 0;
      dirY = 0;
    } else {
      dirX = tdx / tdist;
      dirY = tdy / tdist;
    }
  } else {
    dirX = 0;
    dirY = 0;
  }

  const moveSpeed = ch.gear2Timer > 0 ? 146 : ch.hasEatenFruit ? 94 : 84;
  if (canWalk && (dirX !== 0 || dirY !== 0)) {
    ch.vx = dirX * moveSpeed;
    ch.vy = dirY * moveSpeed;
    ch.facingX = dirX;
    ch.facingY = dirY;
  } else {
    ch.vx *= Math.exp(-16 * dt);
    ch.vy *= Math.exp(-16 * dt);
  }

  const prevX = ch.x;
  const prevY = ch.y;
  ch.x = clamp(ch.x + ch.vx * dt, ARENA_BOUNDS.minX, ARENA_BOUNDS.maxX);
  ch.y = clamp(ch.y + ch.vy * dt, ARENA_BOUNDS.minY, ARENA_BOUNDS.maxY);

  // Soft collision against anchor posts
  for (const post of world.posts) {
    const pdx = ch.x - post.x;
    const pdy = ch.y - post.y;
    const pdist = hypot(pdx, pdy);
    const minDist = ch.radius + post.radius;
    if (pdist < minDist && pdist > 0.001) {
      ch.x = post.x + (pdx / pdist) * minDist;
      ch.y = post.y + (pdy / pdist) * minDist;
    }
  }

  const moved = hypot(ch.x - prevX, ch.y - prevY);
  ch.walkDistance += moved;

  // Gear 2 Soru speed afterimage trail when moving fast
  if (
    ch.gear2Timer > 0 &&
    moved > 0.8 &&
    Math.floor(ch.walkDistance / 12) > Math.floor((ch.walkDistance - moved) / 12)
  ) {
    ch.afterimages.push({
      x: prevX,
      y: prevY,
      facingX: ch.facingX,
      life: 0.22,
      maxLife: 0.22,
    });
  }

  // Footstep dust particles synced to stride
  if (moved > 0.4 && Math.floor(ch.walkDistance / 16) > Math.floor((ch.walkDistance - moved) / 16)) {
    spawnParticle(
      world,
      ch.x + (((Math.random() - 0.5) * 6) | 0),
      ch.y + 6,
      -ch.facingX * 14,
      -8,
      ch.gear2Timer > 0 ? '#ffe4e6' : '#e7d3b1',
      2,
      0.24,
      20
    );
  }

  // Check Gomu Gomu no Mi eat trigger
  if (world.fruit.available) {
    const fdist = hypot(ch.x - world.fruit.x, ch.y - world.fruit.y);
    if (fdist <= ch.radius + world.fruit.radius + 3) {
      eatFruit(world, eventsOut);
    }
  }

  // Step Arena Targets & Enemy AI Policies
  let activeChargersLunging = 0;
  for (const t of world.targets) {
    if (t.phase === 'lunge' || t.phase === 'windup') activeChargersLunging++;
  }

  for (let i = world.targets.length - 1; i >= 0; i--) {
    const t = world.targets[i];
    t.wobbleAmp = Math.max(0, t.wobbleAmp - dt * 2.2);
    t.wobblePhase += dt * 20;

    if (t.phase === 'ko') {
      t.koTimer -= dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vx *= Math.exp(-8 * dt);
      t.vy *= Math.exp(-8 * dt);
      if (t.koTimer <= 0) {
        spawnBurst(world, t.x, t.y, 10, ['#fde68a', '#d97706', '#ffffff'], 25, 80, 2, 0.3);
        world.targets.splice(i, 1);
      }
      continue;
    }

    // Apply knockback velocity damping
    t.x = clamp(t.x + t.vx * dt, ARENA_BOUNDS.minX, ARENA_BOUNDS.maxX);
    t.y = clamp(t.y + t.vy * dt, ARENA_BOUNDS.minY, ARENA_BOUNDS.maxY);
    t.vx *= Math.exp(-9 * dt);
    t.vy *= Math.exp(-9 * dt);

    // Distinct Behavior Policies
    if (t.kind === 'crab') {
      // Policy 1: Lateral figure-eight/orbital patrol
      t.patrolAngle += dt * 1.6;
      const targetX = clamp(
        t.patrolOriginX + Math.cos(t.patrolAngle) * 32,
        ARENA_BOUNDS.minX + 8,
        ARENA_BOUNDS.maxX - 8
      );
      const targetY = clamp(
        t.patrolOriginY + Math.sin(t.patrolAngle * 2) * 16,
        ARENA_BOUNDS.minY + 8,
        ARENA_BOUNDS.maxY - 8
      );
      t.x += (targetX - t.x) * Math.min(1, dt * 3.5);
      t.y += (targetY - t.y) * Math.min(1, dt * 3.5);
    } else if (t.kind === 'charger') {
      // Policy 2: Pursue -> Telegraph Windup -> Lunge
      const pdx = ch.x - t.x;
      const pdy = ch.y - t.y;
      const pdist = hypot(pdx, pdy);

      if (t.phase === 'chase') {
        if (pdist > 46 && pdist > 0.1) {
          t.x += (pdx / pdist) * 34 * dt;
          t.y += (pdy / pdist) * 34 * dt;
        } else if (activeChargersLunging < 2) {
          t.phase = 'windup';
          t.phaseTimer = 0.6;
          t.lungeDirX = pdist > 0.1 ? pdx / pdist : -1;
          t.lungeDirY = pdist > 0.1 ? pdy / pdist : 0;
          activeChargersLunging++;
        }
      } else if (t.phase === 'windup') {
        t.phaseTimer -= dt;
        if (t.phaseTimer <= 0) {
          t.phase = 'lunge';
          t.phaseTimer = 0.35;
          t.vx = t.lungeDirX * 165;
          t.vy = t.lungeDirY * 165;
        }
      } else if (t.phase === 'lunge') {
        t.phaseTimer -= dt;
        if (t.phaseTimer <= 0) {
          t.phase = 'chase';
          t.phaseTimer = 1.2;
        }
      }
    }

    // Contact hazard check for mobile enemies (crab & lunging charger)
    if ((t.kind === 'crab' || t.kind === 'charger') && ch.balloonActiveTimer <= 0) {
      const cdist = hypot(t.x - ch.x, t.y - ch.y);
      if (cdist <= t.radius + ch.radius - 1 && ch.invulnTimer <= 0 && ch.eatingTimer <= 0) {
        // Only lunging chargers or moving crabs hurt
        if (t.kind === 'crab' || t.phase === 'lunge') {
          ch.hp = Math.max(0, ch.hp - 1);
          ch.invulnTimer = 1.1;
          ch.hitFlashTimer = 0.18;
          ch.squashX = 1.25;
          ch.squashY = 0.78;
          world.shakeTrauma = Math.min(1, world.shakeTrauma + 0.5);
          const nx = cdist > 0.1 ? (ch.x - t.x) / cdist : -1;
          const ny = cdist > 0.1 ? (ch.y - t.y) / cdist : 0;
          ch.vx = nx * 130;
          ch.vy = ny * 130;
          addCallout(world, '-1 HP', ch.x, ch.y - 20, '#f87171', true);
          eventsOut?.push({ type: 'hurt' });

          if (ch.hp <= 0) {
            world.defeatDelayTimer = 0.45;
          }
        }
      }
    } else if (
      (t.kind === 'crab' || t.kind === 'charger') &&
      ch.balloonActiveTimer > 0
    ) {
      // Balloon bounce reflection!
      const cdist = hypot(t.x - ch.x, t.y - ch.y);
      if (cdist <= t.radius + 22) {
        const nx = cdist > 0.1 ? (t.x - ch.x) / cdist : 1;
        const ny = cdist > 0.1 ? (t.y - ch.y) / cdist : 0;
        applyHitToTarget(world, t, 20, nx * 240, ny * 240, true, eventsOut);
        eventsOut?.push({ type: 'bounce' });
      }
    }
  }

  // Step pickups
  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const p = world.pickups[i];
    p.life -= dt;
    if (p.z > 0 || p.vy < 0) {
      p.z -= p.vy * dt;
      p.vy += 180 * dt;
      if (p.z <= 0) {
        p.z = 0;
        p.vy = 0;
      }
    }
    if (hypot(p.x - ch.x, p.y - ch.y) <= ch.radius + 10) {
      if (p.kind === 'meat') {
        ch.hp = Math.min(ch.maxHp, ch.hp + 1);
        addCallout(world, '+1 HP MEAT!', p.x, p.y - 16, '#86efac', true);
      } else {
        world.score += 75;
        if (world.score > world.bestScore) world.bestScore = world.score;
        addCallout(world, '+75', p.x, p.y - 14, '#fde047');
      }
      eventsOut?.push({ type: 'pickup', kind: p.kind });
      world.pickups.splice(i, 1);
      continue;
    }
    if (p.life <= 0) {
      world.pickups.splice(i, 1);
    }
  }

  // Wave completion -> Advance wave
  if (world.targets.length === 0 && world.defeatDelayTimer <= 0) {
    world.wave += 1;
    world.score += 200;
    if (world.score > world.bestScore) world.bestScore = world.score;
    addCallout(world, `WAVE ${world.wave}!`, VIRTUAL_WIDTH / 2, 74, '#fde047', true);
    eventsOut?.push({ type: 'wave_clear' });
    world.targets = spawnWaveTargets(world, world.wave);
  }

  // Step pooled particles
  for (const p of world.particles) {
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  // Step pooled rings
  for (const r of world.rings) {
    if (!r.active) continue;
    r.life -= dt;
    if (r.life <= 0) {
      r.active = false;
      continue;
    }
    const progress = 1 - r.life / r.maxLife;
    r.radius = 4 + (r.maxRadius - 4) * progress;
  }

  // Step callouts
  for (let i = world.callouts.length - 1; i >= 0; i--) {
    const c = world.callouts[i];
    c.life -= dt;
    c.y += c.vy * dt;
    c.vy *= Math.exp(-3 * dt);
    if (c.life <= 0) {
      world.callouts.splice(i, 1);
    }
  }
}

export function getHudSnapshot(world: WorldState): HudSnapshot {
  return {
    mode: world.mode,
    matchMode: world.matchMode,
    hp: world.character.hp,
    maxHp: world.character.maxHp,
    hasEatenFruit: world.character.hasEatenFruit,
    isEating: world.character.eatingTimer > 0,
    selectedAbility: world.character.selectedAbility,
    cooldowns: { ...world.character.cooldowns },
    score: Math.round(world.score),
    bestScore: Math.round(world.bestScore),
    combo: Math.round(world.combo),
    wave: world.wave,
    targetsRemaining: world.targets.length,
    targetsCleared: world.targetsCleared,
    fruitsEatenRun: world.fruitsEatenRun,
    gear2CountRun: world.gear2CountRun,
    outcome: world.outcome,
    fruitAvailable: world.fruit.available,
    gear2Timer: world.character.gear2Timer,
    ultimateCharge: Math.round(world.character.ultimateCharge),
    ultimateMaxCharge: world.character.ultimateMaxCharge,
  };
}
