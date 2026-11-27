import {
  drawArenaTarget,
  drawFatCharacter,
  drawGomuFruit,
  drawPickup,
} from './pixelSprites';
import {
  ARENA_BOUNDS,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  WorldState,
} from './types';

export class PixelRenderer {
  private bufferCanvas: HTMLCanvasElement;
  private bctx: CanvasRenderingContext2D;
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;

  constructor() {
    this.bufferCanvas = document.createElement('canvas');
    this.bufferCanvas.width = VIRTUAL_WIDTH;
    this.bufferCanvas.height = VIRTUAL_HEIGHT;
    const bctx = this.bufferCanvas.getContext('2d');
    if (!bctx) throw new Error('2D context unavailable');
    bctx.imageSmoothingEnabled = false;
    this.bctx = bctx;

    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.width = VIRTUAL_WIDTH;
    this.bgCanvas.height = VIRTUAL_HEIGHT;
    const bgCtx = this.bgCanvas.getContext('2d');
    if (!bgCtx) throw new Error('2D bg context unavailable');
    bgCtx.imageSmoothingEnabled = false;
    this.bgCtx = bgCtx;

    this.bakeStaticBackground();
  }

  private bakeStaticBackground(): void {
    const ctx = this.bgCtx;

    // Full-buffer deep ocean base so bgCanvas is 100% opaque across 360x202
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Sky / distant ocean horizon band
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 32);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 20, VIRTUAL_WIDTH, 16);

    // Distant horizon clouds (chunky pixel puffs)
    const clouds = [
      [34, 8, 28, 6],
      [130, 5, 36, 7],
      [252, 9, 32, 6],
      [318, 6, 22, 5],
    ];
    for (const [cx, cy, cw, ch] of clouds) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx + 3, cy - 2, cw - 6, 3);
    }

    // Southern shallow ocean band below the pier
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 174, VIRTUAL_WIDTH, 28);

    // Sandy coastal rim
    ctx.fillStyle = '#fcd34d';
    ctx.fillRect(10, 32, VIRTUAL_WIDTH - 20, 144);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(10, 170, VIRTUAL_WIDTH - 20, 6);

    // Lush island grass courtyard (right half & upper border)
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(16, 36, VIRTUAL_WIDTH - 32, 134);
    ctx.fillStyle = '#22c55e';
    for (let gx = 20; gx < VIRTUAL_WIDTH - 24; gx += 16) {
      for (let gy = 40; gy < 164; gy += 14) {
        if ((gx + gy) % 32 === 0) {
          ctx.fillRect(gx, gy, 4, 2);
          ctx.fillRect(gx + 6, gy + 5, 3, 2);
        }
      }
    }

    // Sunlit Wooden Pirate Pier / Deck (left-to-center arena zone)
    ctx.fillStyle = '#7c451e';
    ctx.fillRect(18, 42, 170, 128);
    for (let py = 44; py < 168; py += 8) {
      ctx.fillStyle = py % 16 === 0 ? '#b46934' : '#c27b43';
      ctx.fillRect(20, py, 166, 7);
      // Wood plank nail pixels
      ctx.fillStyle = '#5c3114';
      ctx.fillRect(24, py + 2, 2, 2);
      ctx.fillRect(104, py + 2, 2, 2);
      ctx.fillRect(180, py + 2, 2, 2);
    }
    // Dock front edge posts
    ctx.fillStyle = '#5c3114';
    ctx.fillRect(18, 168, 170, 4);

    // Cobblestone training plaza on right side of grass courtyard
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(194, 44, 144, 122);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(194, 44, 144, 3);
    ctx.fillRect(194, 163, 144, 3);
    for (let sx = 200; sx < 332; sx += 18) {
      for (let sy = 50; sy < 158; sy += 14) {
        ctx.fillStyle = (sx + sy) % 28 === 0 ? '#e2e8f0' : '#b8c4d4';
        ctx.fillRect(sx, sy, 14, 10);
      }
    }

    // Center training circle ring
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(236, 82, 60, 48);
  }

  public render(
    displayCanvas: HTMLCanvasElement,
    world: WorldState,
    aimWorldX: number,
    aimWorldY: number
  ): void {
    const ctx = this.bctx;

    // 1. Static background
    ctx.drawImage(this.bgCanvas, 0, 0);

    // 2. Animated ocean waves top & bottom
    const waveShift = Math.floor(world.time * 12) % 16;
    ctx.fillStyle = '#7dd3fc';
    for (let wx = -16 + waveShift; wx < VIRTUAL_WIDTH; wx += 24) {
      ctx.fillRect(wx, 26, 10, 2);
      ctx.fillRect(wx + 8, 180, 12, 2);
      ctx.fillRect(wx - 4, 190, 9, 2);
    }

    // 3. Swaying pixel palm trees at top corners (decor outside walkable bounds)
    this.drawPalmTree(ctx, 22, 34, world.time);
    this.drawPalmTree(ctx, 336, 36, world.time + 1.2);

    // 4. Click-to-move waypoint indicator
    if (world.character.moveTarget && world.mode === 'playing') {
      const mx = Math.round(world.character.moveTarget.x);
      const my = Math.round(world.character.moveTarget.y);
      const pulse = Math.floor(world.time * 8) % 2;
      const col = world.character.moveTarget.autoEatFruit ? '#c084fc' : '#fde047';
      ctx.fillStyle = '#1c1410';
      ctx.fillRect(mx - 5 - pulse, my - 1, 10 + pulse * 2, 3);
      ctx.fillRect(mx - 1, my - 5 - pulse, 3, 10 + pulse * 2);
      ctx.fillStyle = col;
      ctx.fillRect(mx - 4 - pulse, my, 8 + pulse * 2, 1);
      ctx.fillRect(mx, my - 4 - pulse, 1, 8 + pulse * 2);
    }

    // 5. Subtle aim direction reticle when playing
    if (world.mode === 'playing') {
      const ax = Math.round(Math.max(ARENA_BOUNDS.minX, Math.min(ARENA_BOUNDS.maxX, aimWorldX)));
      const ay = Math.round(Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, aimWorldY)));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(ax - 3, ay, 2, 1);
      ctx.fillRect(ax + 2, ay, 2, 1);
      ctx.fillRect(ax, ay - 3, 1, 2);
      ctx.fillRect(ax, ay + 2, 1, 2);
    }

    // 6. Shockwave rings on ground
    for (const r of world.rings) {
      if (!r.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0.15, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(r.x), Math.round(r.y), Math.round(r.radius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Y-sorted entities (Posts, Fruit, Pickups, Targets, Character)
    type DrawItem = { y: number; draw: () => void };
    const drawList: DrawItem[] = [];

    for (const post of world.posts) {
      drawList.push({
        y: post.y,
        draw: () => this.drawAnchorPost(ctx, post.x, post.y),
      });
    }

    if (world.fruit.available) {
      drawList.push({
        y: world.fruit.y,
        draw: () => drawGomuFruit(ctx, world.fruit, world.time),
      });
    }

    for (const p of world.pickups) {
      drawList.push({
        y: p.y,
        draw: () => drawPickup(ctx, p, world.time),
      });
    }

    for (const t of world.targets) {
      drawList.push({
        y: t.y,
        draw: () => drawArenaTarget(ctx, t, world.time),
      });
    }

    drawList.push({
      y: world.character.y,
      draw: () => drawFatCharacter(ctx, world.character, world.time),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) {
      item.draw();
    }

    // 8. Pooled particles
    for (const p of world.particles) {
      if (!p.active) continue;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // 9. Diegetic crisp pixel downward arrow above Gomu Gomu no Mi before eaten
    if (world.fruit.available && world.mode === 'playing') {
      const fy = Math.round(world.fruit.y - 22 + Math.sin(world.time * 5) * 2);
      const fx = Math.round(world.fruit.x);
      // Dark outline
      ctx.fillStyle = '#1c1410';
      ctx.fillRect(fx - 3, fy - 7, 6, 5);
      ctx.fillRect(fx - 5, fy - 3, 10, 3);
      ctx.fillRect(fx - 3, fy, 6, 2);
      ctx.fillRect(fx - 1, fy + 2, 2, 2);
      // Bright yellow-purple arrow fill
      ctx.fillStyle = '#fde047';
      ctx.fillRect(fx - 2, fy - 6, 4, 4);
      ctx.fillRect(fx - 4, fy - 2, 8, 2);
      ctx.fillRect(fx - 2, fy, 4, 1);
      ctx.fillRect(fx - 1, fy + 1, 2, 1);
    }

    // 10. Floating pixel callouts
    ctx.textAlign = 'center';
    for (const c of world.callouts) {
      const alpha = Math.min(1, c.life / Math.min(0.25, c.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = c.big ? 'bold 8px monospace' : 'bold 7px monospace';
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      ctx.fillStyle = '#1c1410';
      ctx.fillText(c.text, cx + 1, cy + 1);
      ctx.fillText(c.text, cx - 1, cy);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, cx, cy);
      ctx.restore();
    }

    // 11. Upscale low-res buffer crisply to display canvas with camera trauma shake
    const dctx = displayCanvas.getContext('2d');
    if (!dctx) return;

    dctx.imageSmoothingEnabled = false;
    const shakeMag = world.shakeTrauma * world.shakeTrauma * 10;
    const sx = shakeMag > 0.2 ? (Math.sin(world.time * 95) * shakeMag) | 0 : 0;
    const sy = shakeMag > 0.2 ? (Math.cos(world.time * 110) * shakeMag) | 0 : 0;

    const { scale, offsetX: baseOffsetX, offsetY: baseOffsetY } = getViewportTransform(
      displayCanvas.width,
      displayCanvas.height,
      world.character.x
    );
    const drawW = Math.round(VIRTUAL_WIDTH * scale);
    const drawH = Math.round(VIRTUAL_HEIGHT * scale);
    const offsetX = Math.round(baseOffsetX) + sx;
    const offsetY = Math.round(baseOffsetY) + sy;

    // Seamless sky top & deep ocean bottom fill for any vertical letterbox margin
    dctx.fillStyle = '#0ea5e9';
    dctx.fillRect(0, 0, displayCanvas.width, Math.max(0, offsetY + Math.round(32 * scale)));
    dctx.fillStyle = '#0369a1';
    dctx.fillRect(0, Math.max(0, offsetY + Math.round(32 * scale)), displayCanvas.width, displayCanvas.height);

    dctx.drawImage(this.bufferCanvas, offsetX, offsetY, drawW, drawH);
  }

  private drawAnchorPost(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const cx = Math.round(x);
    const cy = Math.round(y);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(cx - 6, cy + 2, 12, 3);
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(cx - 5, cy - 12, 10, 15);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 4, cy - 11, 8, 13);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - 3, cy - 11, 4, 12);
    // Coiled rope ring
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(cx - 4, cy - 6, 8, 2);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cx - 4, cy - 4, 8, 1);
  }

  private drawPalmTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const sway = Math.round(Math.sin(time * 2.2) * 1.5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 2, y - 16, 4, 18);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x - 1, y - 15, 2, 16);
    // Fronds
    const fx = x + sway;
    const fy = y - 18;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(fx - 12, fy, 24, 4);
    ctx.fillRect(fx - 8, fy - 4, 16, 4);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(fx - 10, fy - 2, 20, 3);
    // Coconuts
    ctx.fillStyle = '#451a03';
    ctx.fillRect(fx - 2, fy + 2, 2, 2);
    ctx.fillRect(fx + 1, fy + 2, 2, 2);
  }
}

export function getViewportTransform(
  viewW: number,
  viewH: number,
  charX: number
): { scale: number; offsetX: number; offsetY: number } {
  const aspect = viewW / Math.max(1, viewH);
  if (aspect >= 1.35) {
    // Fit entire arena horizontally & vertically on desktop/landscape
    const scale = Math.min(viewW / VIRTUAL_WIDTH, viewH / VIRTUAL_HEIGHT);
    const drawW = VIRTUAL_WIDTH * scale;
    const drawH = VIRTUAL_HEIGHT * scale;
    return {
      scale,
      offsetX: (viewW - drawW) / 2,
      offsetY: (viewH - drawH) / 2,
    };
  }

  // Portrait/mobile: zoom comfortably and center camera horizontally on character
  const scale = Math.max(viewW / 215, viewH / 340);
  const drawW = VIRTUAL_WIDTH * scale;
  const drawH = VIRTUAL_HEIGHT * scale;
  const rawOffsetX = viewW / 2 - charX * scale;
  const minOffsetX = viewW - drawW;
  const offsetX = Math.max(minOffsetX, Math.min(0, rawOffsetX));
  const offsetY = (viewH - drawH) / 2;
  return { scale, offsetX, offsetY };
}

export function screenToWorld(
  clientX: number,
  clientY: number,
  canvasRect: DOMRect,
  charX = VIRTUAL_WIDTH / 2
): { x: number; y: number } {
  const { scale, offsetX, offsetY } = getViewportTransform(
    canvasRect.width,
    canvasRect.height,
    charX
  );

  const localX = clientX - canvasRect.left - offsetX;
  const localY = clientY - canvasRect.top - offsetY;

  return {
    x: localX / scale,
    y: localY / scale,
  };
}
