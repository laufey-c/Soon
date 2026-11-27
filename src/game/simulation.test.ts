import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialWorld,
  selectAbility,
  setMoveTarget,
  stepWorld,
  triggerAbility,
  triggerGear2Ultimate,
  respawnFruit,
  SimEvent,
} from './simulation';
import { ABILITIES, isAbilityUnlocked } from './abilities';

const idleInput = {
  moveX: 0,
  moveY: 0,
  aimX: 200,
  aimY: 110,
  castPressed: false,
};

test('character starts without fruit and cannot select Gomu Gomu abilities yet', () => {
  const world = createInitialWorld('playing');
  assert.equal(world.character.hasEatenFruit, false);
  assert.equal(world.character.selectedAbility, 'punch');
  assert.equal(world.fruit.available, true);

  assert.equal(isAbilityUnlocked('punch', false), true);
  assert.equal(isAbilityUnlocked('pistol', false), false);
  assert.equal(selectAbility(world, 'pistol'), false);
  assert.equal(world.character.selectedAbility, 'punch');
});

test('character survives initial seconds without input', () => {
  const world = createInitialWorld('playing');
  for (let i = 0; i < 180; i++) {
    stepWorld(world, idleInput, 1 / 60);
  }
  assert.equal(world.mode, 'playing');
  assert.equal(world.character.hp, 5);
});

test('clicking the Gomu Gomu no Mi moves character there and eats the fruit, unlocking all 5 abilities', () => {
  const world = createInitialWorld('playing');
  const events: SimEvent[] = [];

  setMoveTarget(world, world.fruit.x, world.fruit.y);
  assert.ok(world.character.moveTarget);
  assert.equal(world.character.moveTarget.autoEatFruit, true);

  for (let i = 0; i < 120; i++) {
    stepWorld(world, idleInput, 1 / 60, events);
  }

  assert.equal(world.character.hasEatenFruit, true);
  assert.equal(world.fruit.available, false);
  assert.equal(world.character.selectedAbility, 'pistol');
  assert.ok(events.some((e) => e.type === 'chomp'));
  assert.ok(events.some((e) => e.type === 'fruit_awakened'));

  // Now all 5 Gomu abilities can be selected
  for (const id of ['pistol', 'gatling', 'bazooka', 'rocket', 'balloon'] as const) {
    assert.equal(selectAbility(world, id), true);
    assert.equal(world.character.selectedAbility, id);
  }
});

test('WASD input overrides click-to-move waypoint and moves character cleanly', () => {
  const world = createInitialWorld('playing');
  setMoveTarget(world, 300, 150);
  assert.ok(world.character.moveTarget);

  const startY = world.character.y;
  stepWorld(
    world,
    { moveX: 0, moveY: -1, aimX: 94, aimY: 50, castPressed: false },
    0.05
  );
  assert.equal(world.character.moveTarget, null);
  assert.ok(world.character.y < startY);
});

test('Gomu Gomu no Pistol stretches and damages targets in line of fire', () => {
  const world = createInitialWorld('playing');
  // Eat fruit first
  world.character.x = world.fruit.x;
  world.character.y = world.fruit.y;
  stepWorld(world, idleInput, 0.02);
  // Finish eating timer
  for (let i = 0; i < 40; i++) {
    stepWorld(world, idleInput, 0.02);
  }
  assert.equal(world.character.hasEatenFruit, true);

  const target = world.targets[0];
  const initialHp = target.hp;
  selectAbility(world, 'pistol');
  const fired = triggerAbility(world, target.x, target.y);
  assert.equal(fired, true);

  // Step through windup + active phases
  for (let i = 0; i < 30; i++) {
    stepWorld(world, idleInput, 0.02);
  }

  assert.ok(target.hp < initialHp, 'Expected Pistol to damage target');
  assert.ok(world.score > 0, 'Expected score to increase on hit');
});

test('Gomu Gomu no Rocket dashes character toward target point and Balloon bounces nearby foes', () => {
  const world = createInitialWorld('playing');
  world.character.hasEatenFruit = true;
  world.fruit.available = false;
  world.character.eatingTimer = 0;

  selectAbility(world, 'rocket');
  const startX = world.character.x;
  triggerAbility(world, 308, 58);

  for (let i = 0; i < 30; i++) {
    stepWorld(world, idleInput, 0.02);
  }
  assert.ok(world.character.x > startX + 40, 'Expected Rocket to dash character forward');

  // Test Balloon in open arena space
  world.character.x = 180;
  world.character.y = 110;
  world.character.cast = null;
  world.character.cooldowns.balloon = 0;
  selectAbility(world, 'balloon');
  const dummy = world.targets[0];
  dummy.phase = 'idle';
  dummy.x = world.character.x + 24;
  dummy.y = world.character.y;
  const dummyStartX = dummy.x;

  triggerAbility(world, dummy.x, dummy.y);
  for (let i = 0; i < 20; i++) {
    stepWorld(world, idleInput, 0.02);
  }
  assert.ok(dummy.x > dummyStartX, 'Expected Balloon to bounce target away');

  // Respawn fruit resets character back to normal
  respawnFruit(world);
  assert.equal(world.character.hasEatenFruit, false);
  assert.equal(world.fruit.available, true);
  assert.equal(world.character.selectedAbility, 'punch');
  assert.equal(world.character.gear2Timer, 0);
  assert.equal(world.character.ultimateCharge, 0);
});

test('Gear 2 ultimate unlocks ready on eating fruit, triggers shockwave, boosts speed & Jet damage', () => {
  const world = createInitialWorld('playing');
  const events: SimEvent[] = [];

  // Cannot trigger Gear 2 before eating fruit
  assert.equal(triggerGear2Ultimate(world, events), false);

  // Eat fruit
  world.character.x = world.fruit.x;
  world.character.y = world.fruit.y;
  for (let i = 0; i < 40; i++) {
    stepWorld(world, idleInput, 0.02, events);
  }
  assert.equal(world.character.hasEatenFruit, true);
  assert.equal(world.character.ultimateCharge, 100);

  // Place a dummy near character to verify Gear 2 radial steam burst
  const nearTarget = world.targets[0];
  nearTarget.phase = 'idle';
  nearTarget.x = world.character.x + 28;
  nearTarget.y = world.character.y;
  const nearInitialHp = nearTarget.hp;

  // Activate Gear 2
  const triggered = triggerGear2Ultimate(world, events);
  assert.equal(triggered, true);
  assert.equal(world.character.selectedAbility, 'pistol');

  // Step through windup (0.16s) + hitstop (0.055s) + active burst (0.24s) + recovery (0.065s)
  for (let i = 0; i < 32; i++) {
    stepWorld(world, idleInput, 0.02, events);
  }
  assert.equal(world.character.cast, null);

  assert.ok(world.character.gear2Timer > 7.0, 'Expected 8s Gear 2 overdrive active');
  assert.equal(world.character.ultimateCharge, 0);
  assert.ok(
    events.some((e) => e.type === 'cast' && e.ability === 'gear2'),
    'Expected gear2 cast event'
  );
  assert.equal(
    nearTarget.hp,
    nearInitialHp - 45,
    'Expected Gear 2 steam shockwave to deal 45 damage'
  );

  // Verify boosted movement speed in Gear 2 (> 94 px/s base rubber speed)
  const startX = world.character.x;
  stepWorld(
    world,
    { moveX: 1, moveY: 0, aimX: 300, aimY: 110, castPressed: false },
    0.05
  );
  const dx = world.character.x - startX;
  assert.ok(dx > 6.5, `Expected Gear 2 speed (~146 px/s -> 7.3px per 0.05s), got ${dx}`);

  // Verify Jet Pistol deals 1.4x damage (35 * 1.4 = 49)
  const farTarget = world.targets[1];
  farTarget.phase = 'idle';
  farTarget.x = world.character.x + 50;
  farTarget.y = world.character.y;
  const farInitialHp = farTarget.hp;
  world.character.cast = null;
  world.character.cooldowns.pistol = 0;
  selectAbility(world, 'pistol');
  assert.equal(triggerAbility(world, farTarget.x, farTarget.y, events), true);

  for (let i = 0; i < 25; i++) {
    stepWorld(world, idleInput, 0.02, events);
  }
  assert.equal(farTarget.hp, farInitialHp - 49, 'Expected Jet Pistol to deal 49 damage');
});

test('hub mode pauses simulation, vs_bot starts at Wave 2, and real-game cooldowns apply on cast', () => {
  const hubWorld = createInitialWorld('hub');
  const startCharX = hubWorld.character.x;
  stepWorld(
    hubWorld,
    { moveX: 1, moveY: 0, aimX: 300, aimY: 110, castPressed: true },
    0.25
  );
  assert.equal(hubWorld.mode, 'hub');
  assert.equal(hubWorld.character.x, startCharX);

  const botWorld = createInitialWorld('playing', 0, 'vs_bot');
  assert.equal(botWorld.matchMode, 'vs_bot');
  assert.equal(botWorld.wave, 2);

  assert.ok(ABILITIES.pistol.cooldown >= 2.0);
  assert.ok(ABILITIES.bazooka.cooldown >= 7.0);
  assert.ok(ABILITIES.balloon.cooldown >= 9.0);

  botWorld.character.hasEatenFruit = true;
  selectAbility(botWorld, 'pistol');
  assert.equal(triggerAbility(botWorld, 260, 110), true);
  assert.ok(botWorld.character.cooldowns.pistol > 1.5);
});
