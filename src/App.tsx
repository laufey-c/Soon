import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { HubScreen } from './components/HubScreen';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { GOMU_ABILITY_ORDER } from './game/abilities';
import { soundEngine } from './game/audio';
import { PlayerProgressStats } from './game/hubData';
import { PixelRenderer, screenToWorld } from './game/renderer';
import {
  createInitialWorld,
  getHudSnapshot,
  selectAbility,
  setMoveTarget,
  SimEvent,
  stepWorld,
  triggerAbility,
  triggerGear2Ultimate,
} from './game/simulation';
import { AbilityId, HudSnapshot, MatchMode, WorldState } from './game/types';

const STATS_STORAGE_KEY = 'sea-fighters-stats';

function loadPlayerStats(): PlayerProgressStats {
  const fallback: PlayerProgressStats = {
    bestScore: 0,
    totalKos: 0,
    fruitsEaten: 0,
    gear2Activations: 0,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerProgressStats>;
    return {
      bestScore: typeof parsed.bestScore === 'number' && parsed.bestScore >= 0 ? parsed.bestScore : 0,
      totalKos: typeof parsed.totalKos === 'number' && parsed.totalKos >= 0 ? parsed.totalKos : 0,
      fruitsEaten: typeof parsed.fruitsEaten === 'number' && parsed.fruitsEaten >= 0 ? parsed.fruitsEaten : 0,
      gear2Activations:
        typeof parsed.gear2Activations === 'number' && parsed.gear2Activations >= 0
          ? parsed.gear2Activations
          : 0,
    };
  } catch {
    return fallback;
  }
}

function savePlayerStats(stats: PlayerProgressStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

function hudChanged(a: HudSnapshot, b: HudSnapshot): boolean {
  if (
    a.mode !== b.mode ||
    a.matchMode !== b.matchMode ||
    a.hp !== b.hp ||
    a.hasEatenFruit !== b.hasEatenFruit ||
    a.isEating !== b.isEating ||
    a.selectedAbility !== b.selectedAbility ||
    a.score !== b.score ||
    a.bestScore !== b.bestScore ||
    a.combo !== b.combo ||
    a.wave !== b.wave ||
    a.targetsRemaining !== b.targetsRemaining ||
    a.outcome !== b.outcome ||
    a.fruitAvailable !== b.fruitAvailable ||
    Math.ceil(a.gear2Timer * 10) !== Math.ceil(b.gear2Timer * 10) ||
    a.ultimateCharge !== b.ultimateCharge
  ) {
    return true;
  }
  const keys = Object.keys(a.cooldowns) as AbilityId[];
  for (const k of keys) {
    if (Math.ceil(a.cooldowns[k] * 10) !== Math.ceil(b.cooldowns[k] * 10)) {
      return true;
    }
  }
  return false;
}

export default function App() {
  const initialStats = loadPlayerStats();
  const initialMode = shouldAutostart() ? 'playing' : 'title';
  const worldRef = useRef<WorldState>(createInitialWorld(initialMode, initialStats.bestScore, 'story'));
  const rendererRef = useRef<PixelRenderer | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const keysRef = useRef<Set<string>>(new Set());
  const castQueuedRef = useRef<boolean>(false);
  const aimRef = useRef<{ x: number; y: number }>({ x: 240, y: 110 });
  const hudRef = useRef<HudSnapshot>(getHudSnapshot(worldRef.current));

  const playerStatsRef = useRef<PlayerProgressStats>(initialStats);
  const runProgressRef = useRef<{
    targetsCleared: number;
    fruitsEatenRun: number;
    gear2CountRun: number;
  }>({
    targetsCleared: 0,
    fruitsEatenRun: 0,
    gear2CountRun: 0,
  });

  const [hud, setHud] = useState<HudSnapshot>(hudRef.current);
  const [playerStats, setPlayerStats] = useState<PlayerProgressStats>(initialStats);
  const [muted, setMuted] = useState<boolean>(false);

  const syncProgressStats = useCallback((snap: HudSnapshot) => {
    const prevRun = runProgressRef.current;
    const prevStats = playerStatsRef.current;

    const deltaKos = Math.max(0, snap.targetsCleared - prevRun.targetsCleared);
    const deltaFruits = Math.max(0, snap.fruitsEatenRun - prevRun.fruitsEatenRun);
    const deltaGear2 = Math.max(0, snap.gear2CountRun - prevRun.gear2CountRun);
    const nextBest = Math.max(prevStats.bestScore, snap.bestScore);

    if (deltaKos > 0 || deltaFruits > 0 || deltaGear2 > 0 || nextBest > prevStats.bestScore) {
      runProgressRef.current = {
        targetsCleared: Math.max(prevRun.targetsCleared, snap.targetsCleared),
        fruitsEatenRun: Math.max(prevRun.fruitsEatenRun, snap.fruitsEatenRun),
        gear2CountRun: Math.max(prevRun.gear2CountRun, snap.gear2CountRun),
      };
      const updated: PlayerProgressStats = {
        bestScore: nextBest,
        totalKos: prevStats.totalKos + deltaKos,
        fruitsEaten: prevStats.fruitsEaten + deltaFruits,
        gear2Activations: prevStats.gear2Activations + deltaGear2,
      };
      playerStatsRef.current = updated;
      setPlayerStats(updated);
      savePlayerStats(updated);
    }
  }, []);

  const syncHudImmediate = useCallback(() => {
    const snap = getHudSnapshot(worldRef.current);
    hudRef.current = snap;
    setHud(snap);
    document.body.dataset.state = snap.mode;
    syncProgressStats(snap);
  }, [syncProgressStats]);

  useEffect(() => {
    document.body.dataset.state = worldRef.current.mode;
  }, []);

  const handleOpenHub = useCallback(() => {
    soundEngine.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    keysRef.current.clear();
    castQueuedRef.current = false;
    worldRef.current.mode = 'hub';
    syncHudImmediate();
  }, [syncHudImmediate]);

  const handleLaunchMatch = useCallback(
    (matchMode: MatchMode) => {
      soundEngine.unlock();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      keysRef.current.clear();
      castQueuedRef.current = false;
      runProgressRef.current = {
        targetsCleared: 0,
        fruitsEatenRun: 0,
        gear2CountRun: 0,
      };
      const best = Math.max(worldRef.current.bestScore, playerStatsRef.current.bestScore);
      worldRef.current = createInitialWorld('playing', best, matchMode);
      canvasRef.current?.focus();
      syncHudImmediate();
    },
    [syncHudImmediate]
  );

  const handleRestart = useCallback(() => {
    soundEngine.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    keysRef.current.clear();
    castQueuedRef.current = false;
    runProgressRef.current = {
      targetsCleared: 0,
      fruitsEatenRun: 0,
      gear2CountRun: 0,
    };
    const best = Math.max(worldRef.current.bestScore, playerStatsRef.current.bestScore);
    const matchMode = worldRef.current.matchMode;
    worldRef.current = createInitialWorld('playing', best, matchMode);
    canvasRef.current?.focus();
    syncHudImmediate();
  }, [syncHudImmediate]);

  const handleReturnToHub = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    keysRef.current.clear();
    castQueuedRef.current = false;
    worldRef.current.mode = 'hub';
    syncHudImmediate();
  }, [syncHudImmediate]);

  const handleReturnToTitle = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    keysRef.current.clear();
    castQueuedRef.current = false;
    runProgressRef.current = {
      targetsCleared: 0,
      fruitsEatenRun: 0,
      gear2CountRun: 0,
    };
    const best = Math.max(worldRef.current.bestScore, playerStatsRef.current.bestScore);
    worldRef.current = createInitialWorld('title', best, worldRef.current.matchMode);
    syncHudImmediate();
  }, [syncHudImmediate]);

  const handleTogglePause = useCallback(() => {
    const w = worldRef.current;
    if (w.mode === 'playing') {
      w.mode = 'paused';
      keysRef.current.clear();
      castQueuedRef.current = false;
      syncHudImmediate();
    } else if (w.mode === 'paused') {
      w.mode = 'playing';
      keysRef.current.clear();
      canvasRef.current?.focus();
      syncHudImmediate();
    }
  }, [syncHudImmediate]);

  const handleToggleMute = useCallback(() => {
    soundEngine.muted = !soundEngine.muted;
    setMuted(soundEngine.muted);
  }, []);

  const handleSelectAbility = useCallback(
    (id: AbilityId) => {
      soundEngine.unlock();
      if (selectAbility(worldRef.current, id)) {
        syncHudImmediate();
      }
    },
    [syncHudImmediate]
  );

  const handleCastAbility = useCallback(() => {
    soundEngine.unlock();
    const w = worldRef.current;
    const events: SimEvent[] = [];
    const ch = w.character;
    const aimX = aimRef.current.x ?? ch.x + ch.facingX * 60;
    const aimY = aimRef.current.y ?? ch.y + ch.facingY * 60;
    if (triggerAbility(w, aimX, aimY, events)) {
      events.forEach((ev) => soundEngine.handleEvent(ev));
      syncHudImmediate();
    }
  }, [syncHudImmediate]);

  const handleActivateGear2 = useCallback(() => {
    soundEngine.unlock();
    const w = worldRef.current;
    const events: SimEvent[] = [];
    if (triggerGear2Ultimate(w, events)) {
      events.forEach((ev) => soundEngine.handleEvent(ev));
      syncHudImmediate();
    }
  }, [syncHudImmediate]);

  const handleWalkToFruit = useCallback(() => {
    soundEngine.unlock();
    const w = worldRef.current;
    if (w.mode === 'playing' && w.fruit.available) {
      setMoveTarget(w, w.fruit.x, w.fruit.y);
    }
  }, []);

  // Main 60 FPS loop & ResizeObserver mounted once
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    rendererRef.current = new PixelRenderer();

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    updateCanvasSize();
    const ro = new ResizeObserver(updateCanvasSize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    const events: SimEvent[] = [];

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;

      const keys = keysRef.current;
      let moveX = 0;
      let moveY = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) moveY -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveY += 1;

      const castPressed = castQueuedRef.current;
      castQueuedRef.current = false;

      events.length = 0;
      stepWorld(
        worldRef.current,
        {
          moveX,
          moveY,
          aimX: aimRef.current.x,
          aimY: aimRef.current.y,
          castPressed,
        },
        rawDt,
        events
      );

      for (let i = 0; i < events.length; i++) {
        soundEngine.handleEvent(events[i]);
      }

      rendererRef.current?.render(
        canvas,
        worldRef.current,
        aimRef.current.x,
        aimRef.current.y
      );

      const nextSnap = getHudSnapshot(worldRef.current);
      syncProgressStats(nextSnap);
      if (hudChanged(hudRef.current, nextSnap)) {
        hudRef.current = nextSnap;
        setHud(nextSnap);
        document.body.dataset.state = nextSnap.mode;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [syncProgressStats]);

  // Keyboard bindings & focus-loss key clearing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const w = worldRef.current;

      if (w.mode === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleOpenHub();
        }
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (w.mode === 'hub') {
        return;
      }

      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (w.mode === 'playing' || w.mode === 'paused') {
          e.preventDefault();
          handleTogglePause();
        }
        return;
      }

      if (e.code === 'KeyR' && !e.metaKey && !e.ctrlKey) {
        if (w.mode === 'playing' || w.mode === 'paused' || w.mode === 'gameover') {
          e.preventDefault();
          handleRestart();
        }
        return;
      }

      if (w.mode !== 'playing') return;

      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (e.code === 'Space' || e.code === 'KeyF' || e.code === 'KeyJ') {
          soundEngine.unlock();
          castQueuedRef.current = true;
        } else if (e.code === 'KeyE') {
          handleWalkToFruit();
        } else if (e.code === 'Digit1') {
          handleSelectAbility(w.character.hasEatenFruit ? 'pistol' : 'punch');
        } else if (e.code === 'Digit2') {
          handleSelectAbility(GOMU_ABILITY_ORDER[1]);
        } else if (e.code === 'Digit3') {
          handleSelectAbility(GOMU_ABILITY_ORDER[2]);
        } else if (e.code === 'Digit4') {
          handleSelectAbility(GOMU_ABILITY_ORDER[3]);
        } else if (e.code === 'Digit5') {
          handleSelectAbility(GOMU_ABILITY_ORDER[4]);
        } else if (e.code === 'KeyQ' || e.code === 'Digit6') {
          handleActivateGear2();
        }
      }

      keysRef.current.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const clearInputs = () => {
      keysRef.current.clear();
      castQueuedRef.current = false;
    };

    const onVisibility = () => {
      if (document.hidden) clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    handleActivateGear2,
    handleOpenHub,
    handleRestart,
    handleSelectAbility,
    handleToggleMute,
    handleTogglePause,
    handleWalkToFruit,
  ]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = screenToWorld(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      worldRef.current.character.x
    );
    aimRef.current = pt;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (worldRef.current.mode !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    soundEngine.unlock();
    canvas.focus();

    const pt = screenToWorld(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      worldRef.current.character.x
    );
    aimRef.current = pt;

    if (e.button === 2) {
      // Right-click fires active ability toward cursor
      castQueuedRef.current = true;
    } else if (e.button === 0) {
      // Left-click sets movement destination (or walks to eat fruit)
      setMoveTarget(worldRef.current, pt.x, pt.y);
    }
  };

  return (
    <main
      ref={containerRef}
      className="relative w-screen h-screen overflow-hidden bg-[#0369a1]"
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        data-testid="arena-canvas"
        aria-label="Sea Fighters pixel-art arena"
        onPointerMove={handleCanvasPointerMove}
        onPointerDown={handleCanvasPointerDown}
        onContextMenu={(e) => e.preventDefault()}
        className="pixel-canvas block w-full h-full outline-none cursor-crosshair"
      />

      <TitleOverlay visible={hud.mode === 'title'} onStart={handleOpenHub} />

      <HubScreen
        visible={hud.mode === 'hub'}
        stats={playerStats}
        onLaunchMatch={handleLaunchMatch}
        onReturnToTitle={handleReturnToTitle}
      />

      {hud.mode !== 'title' && hud.mode !== 'hub' && (
        <GameHud
          hud={hud}
          muted={muted}
          onSelectAbility={handleSelectAbility}
          onCastAbility={handleCastAbility}
          onActivateGear2={handleActivateGear2}
          onWalkToFruit={handleWalkToFruit}
          onToggleMute={handleToggleMute}
          onTogglePause={handleTogglePause}
          onRestart={handleRestart}
        />
      )}

      <StatusModal
        hud={hud}
        onResume={handleTogglePause}
        onRestart={handleRestart}
        onReturnToHub={handleReturnToHub}
        onReturnToTitle={handleReturnToTitle}
      />
    </main>
  );
}
