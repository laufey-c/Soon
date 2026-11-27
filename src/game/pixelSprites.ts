import { ArenaTarget, CharacterState, FruitState, PickupItem } from './types';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawOutlinedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#1c1410'
): void {
  px(ctx, x - 1, y - 1, w + 2, h + 2, outline);
  px(ctx, x, y, w, h, fill);
}

export function drawGomuFruit(
  ctx: CanvasRenderingContext2D,
  fruit: FruitState,
  time: number
): void {
  if (!fruit.available) return;

  const cx = Math.round(fruit.x);
  const cy = Math.round(fruit.y);
  const bob = Math.round(Math.sin(fruit.bobPhase) * 2);

  // Wooden pedestal crate beneath fruit
  px(ctx, cx - 8, cy + 1, 16, 7, '#1c1410');
  px(ctx, cx - 7, cy + 2, 14, 5, '#9a5b2c');
  px(ctx, cx - 6, cy + 2, 12, 1, '#c27b43');
  px(ctx, cx - 3, cy + 3, 6, 3, '#7c451e');

  const fy = cy - 7 + bob;

  // Ground / crate shadow
  px(ctx, cx - 5, cy + 1, 10, 2, 'rgba(28, 20, 16, 0.45)');

  // Green curly stem
  px(ctx, cx - 1, fy - 7, 3, 3, '#14532d');
  px(ctx, cx, fy - 6, 2, 3, '#22c55e');
  px(ctx, cx + 1, fy - 7, 3, 2, '#16a34a');
  px(ctx, cx + 3, fy - 6, 2, 2, '#22c55e');

  // Chunky purple fruit body (fat round pixel pear/melon shape with dark outline)
  px(ctx, cx - 6, fy - 3, 12, 9, '#2e1065');
  px(ctx, cx - 7, fy - 1, 14, 6, '#2e1065');
  px(ctx, cx - 5, fy - 4, 10, 11, '#2e1065');

  // Main purple fill
  px(ctx, cx - 5, fy - 3, 10, 9, '#9333ea');
  px(ctx, cx - 6, fy - 1, 12, 5, '#9333ea');

  // Highlight & shadow shading
  px(ctx, cx - 4, fy - 3, 4, 3, '#c084fc');
  px(ctx, cx - 3, fy - 2, 2, 1, '#e9d5ff');
  px(ctx, cx + 1, fy + 2, 4, 3, '#6b21a8');

  // Characteristic Devil Fruit spiral swirls
  px(ctx, cx - 4, fy, 3, 1, '#4c1d95');
  px(ctx, cx - 4, fy + 1, 1, 2, '#4c1d95');
  px(ctx, cx - 3, fy + 2, 2, 1, '#4c1d95');
  px(ctx, cx + 1, fy - 2, 3, 1, '#4c1d95');
  px(ctx, cx + 3, fy - 1, 1, 2, '#4c1d95');
  px(ctx, cx + 1, fy, 2, 1, '#4c1d95');

  // Animated sparkle pixels
  const sp = Math.floor(time * 4) % 4;
  if (sp === 0 || sp === 2) {
    px(ctx, cx - 9, fy - 4, 2, 2, '#fde047');
    px(ctx, cx + 8, fy + 2, 1, 1, '#e9d5ff');
  } else {
    px(ctx, cx + 8, fy - 5, 2, 2, '#f0abfc');
    px(ctx, cx - 8, fy + 3, 1, 1, '#fde047');
  }
}

export function drawRubberArmAndFist(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  fistSize = 3,
  isPalm = false,
  alpha = 1,
  skinColor = '#f5c49c',
  highlightColor = '#fbdac0'
): void {
  ctx.save();
  ctx.globalAlpha = alpha;

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.max(2, Math.floor(dist / 2));

  // Crisp 2px rubber arm with 1px dark outline matching chibi character scale
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = Math.round(x0 + dx * t);
    const sy = Math.round(y0 + dy * t);
    px(ctx, sx - 1, sy - 1, 3, 3, '#0f1722');
  }
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = Math.round(x0 + dx * t);
    const sy = Math.round(y0 + dy * t);
    px(ctx, sx, sy, 1, 1, skinColor);
    if (Math.abs(dx) >= Math.abs(dy)) {
      px(ctx, sx, sy - 1, 1, 1, skinColor);
    } else {
      px(ctx, sx - 1, sy, 1, 1, skinColor);
    }
  }

  // Proportioned chunky pixel fist / double palm at tip
  const fx = Math.round(x1);
  const fy = Math.round(y1);
  const r = Math.max(2, Math.round(fistSize));
  px(ctx, fx - r - 1, fy - r - 1, r * 2 + 2, r * 2 + 2, '#0f1722');
  px(ctx, fx - r, fy - r, r * 2, r * 2, skinColor);
  px(ctx, fx - r + 1, fy - r + 1, Math.max(1, r - 1), 1, highlightColor);
  if (isPalm) {
    px(ctx, fx - r + 1, fy, r * 2 - 2, 1, '#e5a97c');
  }

  ctx.restore();
}

export function drawFatCharacter(
  ctx: CanvasRenderingContext2D,
  ch: CharacterState,
  time: number
): void {
  const cx = Math.round(ch.x);
  const cy = Math.round(ch.y);

  // Draw Gear 2 Soru speed afterimages behind character
  if (ch.afterimages.length > 0) {
    for (const ghost of ch.afterimages) {
      const alpha = Math.max(0.08, (ghost.life / ghost.maxLife) * 0.42);
      ctx.save();
      ctx.globalAlpha = alpha;
      const gx = Math.round(ghost.x);
      const gy = Math.round(ghost.y);
      const gFlip = ghost.facingX < -0.15 ? -1 : 1;
      const gStartX = gx - 8;
      const gStartY = gy + 5 - 20;
      for (let row = 0; row <= 20; row++) {
        const line = SPRITE_ROWS[row];
        for (let col = 0; col < 17; col++) {
          const srcCol = gFlip > 0 ? col : 16 - col;
          const chKey = line[srcCol];
          if (chKey === '.') continue;
          ctx.fillStyle = chKey === 'K' ? '#be123c' : '#fda4af';
          ctx.fillRect(gStartX + col, gStartY + row, 1, 1);
        }
      }
      ctx.restore();
    }
  }

  // Invulnerability blink
  if (ch.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0 && ch.balloonActiveTimer <= 0) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawCharacterBody(ctx, ch, cx, cy, time);
    ctx.restore();
    return;
  }

  drawCharacterBody(ctx, ch, cx, cy, time);
}

export function drawChibiFighterPreview(
  ctx: CanvasRenderingContext2D,
  isGear2 = false
): void {
  const palette: Record<string, string> = {
    K: '#0f1722',
    h: '#263240',
    S: isGear2 ? '#fda4af' : '#f5c49c',
    s: isGear2 ? '#fb7185' : '#e6ae84',
    E: '#334155',
    C: isGear2 ? '#f43f5e' : '#f29b94',
    R: '#c92a2a',
    r: '#a61e1e',
    Y: '#f4c430',
    B: '#2b6cb0',
    H: '#b0824a',
    T: '#cfa065',
    L: '#e5be84',
  };

  for (let row = 0; row <= 18; row++) {
    const line = SPRITE_ROWS[row];
    for (let col = 0; col < 17; col++) {
      const chKey = line[col];
      if (chKey === '.') continue;
      ctx.fillStyle = palette[chKey];
      ctx.fillRect(col, row, 1, 1);
    }
  }
  // Row 19 & 20: stubby sandals
  px(ctx, 4, 19, 1, 2, palette.K);
  px(ctx, 5, 19, 2, 1, palette.S);
  px(ctx, 7, 19, 1, 2, palette.K);
  px(ctx, 5, 20, 2, 1, palette.K);
  px(ctx, 9, 19, 1, 2, palette.K);
  px(ctx, 10, 19, 2, 1, palette.S);
  px(ctx, 12, 19, 1, 2, palette.K);
  px(ctx, 10, 20, 2, 1, palette.K);
}

// 17x20 crisp chibi pixel sprite matrix matching reference art
const SPRITE_ROWS: string[] = [
  '.....HHHHHHH.....', // 0: hat crown top (cols 5..11)
  '....HLLTTTTTH....', // 1
  '...HLTTTTTTTTH...', // 2
  '...HTRRRRRRRRH...', // 3: red hat band
  '..HHTRRRRRRRRTH..', // 4
  '.HHTTTTTTTTTTTHH.', // 5: straw brim
  'HHTKKKKKKKKKKKTHH', // 6: brim tips + hair top
  'HHKKhKKKKKKKhKKHH', // 7: hair bangs
  '.HKKKKKSKSKKKKKH.', // 8: center tuft (col 8) + hair
  '..KKKSSSSSSSKKK..', // 9: forehead (7px wide, cols 5..11)
  '..KKKSKSSSKSKKK..', // 10: eyes top (cols 6 & 10, 3px apart)
  '...KKSESSSESKKK..', // 11: eyes bottom
  '...KKCCsSsCCKK...', // 12: rosy cheeks & chin (cols 5..6 & 10..11)
  '....KKRRsRRKK....', // 13: vest collar + chest skin (col 8)
  '..KKRRRRSRRRRKK..', // 14: vest shoulders
  '.KrrRRRRSRRRRrrK.', // 15: sleeves
  '.KSSrrRYYYRrrSSK.', // 16: hands + yellow sash
  '..KKKBBBBBYBKKK..', // 17: blue shorts + sash tail
  '...KKBBKKBYYKK...', // 18: shorts split (col 7,8) + sash tail
  '....KSSKKSSK.....', // 19: bare ankles
  '....KKKKKKK......', // 20: shoes placeholder
];

function drawCharacterBody(
  ctx: CanvasRenderingContext2D,
  ch: CharacterState,
  cx: number,
  cy: number,
  time: number
): void {
  const flip = ch.facingX < -0.15 ? -1 : 1;
  const speed = Math.sqrt(ch.vx * ch.vx + ch.vy * ch.vy);
  const isMoving = speed > 6;
  const isGear2 = ch.gear2Timer > 0;
  const strideFreq = isGear2 ? 0.34 : 0.28;
  const stride = isMoving ? Math.sin(ch.walkDistance * strideFreq) : 0;

  // Clean integer vertical bob: 1px hop on walk step, subtle rhythmic rubber/Gear2 bounce when idle
  let bob = 0;
  if (isMoving) {
    bob = Math.abs(stride) > 0.45 ? -1 : 0;
  } else if (ch.eatingTimer > 0) {
    bob = Math.floor(time * 14) % 2 === 0 ? -1 : 0;
  } else if (isGear2) {
    bob = Math.floor(time * 10) % 2 === 0 ? -1 : 0;
  } else if (ch.hasEatenFruit) {
    bob = Math.sin(time * 4.5) > 0.65 ? -1 : 0;
  }

  // Subtle ground shadow (pink-tinted glow ring under Gear 2)
  const shadowW = ch.balloonActiveTimer > 0 ? 24 : 14;
  px(
    ctx,
    cx - shadowW / 2,
    cy + 5,
    shadowW,
    3,
    isGear2 ? 'rgba(225, 29, 72, 0.35)' : 'rgba(15, 23, 42, 0.32)'
  );

  const skinCol = isGear2 ? '#fda4af' : '#f5c49c';
  const skinHighlight = isGear2 ? '#ffe4e6' : '#fbdac0';
  const shoulderY = cy - 4 + bob;
  const frontShoulderX = cx + flip * 6;
  const backShoulderX = cx - flip * 5;

  // Stretch attacks attached cleanly at exact shoulder pixels
  const isStretchingArm =
    ch.cast !== null &&
    (ch.cast.phase === 'active' || ch.cast.phase === 'windup') &&
    (ch.cast.id === 'punch' ||
      ch.cast.id === 'pistol' ||
      ch.cast.id === 'bazooka' ||
      ch.cast.id === 'gatling' ||
      ch.cast.id === 'rocket');

  if (ch.cast && ch.cast.phase === 'active') {
    const reach =
      ch.cast.id === 'punch'
        ? 22
        : ch.cast.id === 'pistol'
          ? 130 * ch.cast.stretchProgress
          : ch.cast.id === 'bazooka'
            ? 86 * ch.cast.stretchProgress
            : 0;

    if (ch.cast.id === 'pistol' || ch.cast.id === 'punch') {
      const tipX = ch.x + ch.cast.dirX * Math.max(14, reach);
      const tipY = shoulderY + ch.cast.dirY * Math.max(14, reach);
      drawRubberArmAndFist(
        ctx,
        frontShoulderX,
        shoulderY,
        tipX,
        tipY,
        ch.cast.id === 'pistol' ? 3 : 2,
        false,
        1,
        skinCol,
        skinHighlight
      );
    } else if (ch.cast.id === 'bazooka') {
      const tipX = ch.x + ch.cast.dirX * Math.max(15, reach);
      const tipY = shoulderY + ch.cast.dirY * Math.max(15, reach);
      const perpX = -ch.cast.dirY * 3;
      const perpY = ch.cast.dirX * 3;
      drawRubberArmAndFist(
        ctx,
        cx - 5,
        shoulderY,
        tipX + perpX,
        tipY + perpY,
        4,
        true,
        1,
        skinCol,
        skinHighlight
      );
      drawRubberArmAndFist(
        ctx,
        cx + 5,
        shoulderY,
        tipX - perpX,
        tipY - perpY,
        4,
        true,
        1,
        skinCol,
        skinHighlight
      );
    } else if (ch.cast.id === 'gatling') {
      const fistCount = isGear2 ? 7 : 5;
      for (let g = 0; g < fistCount; g++) {
        const phase = (time * (isGear2 ? 20 : 14) + g * 0.57) % 1;
        const angleOff = (g - Math.floor(fistCount / 2)) * 0.13;
        const baseA = Math.atan2(ch.cast.dirY, ch.cast.dirX) + angleOff;
        const r = 14 + phase * 64;
        const gx = ch.x + Math.cos(baseA) * r;
        const gy = shoulderY + Math.sin(baseA) * r;
        drawRubberArmAndFist(
          ctx,
          frontShoulderX,
          shoulderY,
          gx,
          gy,
          2,
          false,
          0.85,
          skinCol,
          skinHighlight
        );
      }
    } else if (ch.cast.id === 'rocket') {
      drawRubberArmAndFist(
        ctx,
        frontShoulderX,
        shoulderY,
        ch.cast.targetX,
        ch.cast.targetY - 4,
        3,
        false,
        1,
        skinCol,
        skinHighlight
      );
    }
  }

  // Windup visual cues (retracted fist behind shoulder for Pistol/Bazooka, crouch for Gear 2!)
  if (ch.cast && ch.cast.phase === 'windup') {
    if (ch.cast.id === 'bazooka') {
      const backX = ch.x - ch.cast.dirX * 18;
      const backY = shoulderY - ch.cast.dirY * 18;
      drawRubberArmAndFist(ctx, cx - 5, shoulderY, backX - 2, backY, 3, true, 1, skinCol, skinHighlight);
      drawRubberArmAndFist(ctx, cx + 5, shoulderY, backX + 2, backY, 3, true, 1, skinCol, skinHighlight);
    } else if (ch.cast.id === 'pistol') {
      const backX = ch.x - ch.cast.dirX * 16;
      const backY = shoulderY - ch.cast.dirY * 16;
      drawRubberArmAndFist(ctx, frontShoulderX, shoulderY, backX, backY, 3, false, 1, skinCol, skinHighlight);
    } else if (ch.cast.id === 'rocket') {
      drawRubberArmAndFist(
        ctx,
        frontShoulderX,
        shoulderY,
        ch.cast.targetX,
        ch.cast.targetY - 4,
        3,
        false,
        1,
        skinCol,
        skinHighlight
      );
    }
  }

  ctx.save();
  ctx.translate(cx, cy + 5);
  ctx.scale(ch.squashX, ch.squashY);
  ctx.translate(-cx, -(cy + 5));

  // GIANT INFLATED BALLOON MODE (clean minimal style!)
  if (ch.balloonActiveTimer > 0) {
    const pulse = Math.round(Math.sin(time * 24) * 1);
    const r = 13 + pulse;
    px(ctx, cx - r - 1, cy - r - 4, r * 2 + 2, r * 2 - 2, '#0f1722');
    px(ctx, cx - r + 2, cy - r - 7, r * 2 - 4, r * 2 + 4, '#0f1722');
    px(ctx, cx - r, cy - r - 3, r * 2, r * 2 - 4, skinCol);
    px(ctx, cx - r + 3, cy - r - 6, r * 2 - 6, r * 2 + 2, skinCol);
    px(ctx, cx - r + 4, cy - r - 2, 5, 3, skinHighlight);
    px(ctx, cx - r, cy - 9, 3, 9, '#c92a2a');
    px(ctx, cx + r - 3, cy - 9, 3, 9, '#c92a2a');
    px(ctx, cx - 5, cy + 4, 3, 2, '#0f1722');
    px(ctx, cx + 2, cy + 4, 3, 2, '#0f1722');
    px(ctx, cx - 4, cy - r - 8, 8, 5, skinCol);
    px(ctx, cx - 2, cy - r - 6, 1, 2, '#0f1722');
    px(ctx, cx + 1, cy - r - 6, 1, 2, '#0f1722');
    drawStrawHat(ctx, cx, cy - r - 10);
    ctx.restore();
    return;
  }

  const flash = ch.hitFlashTimer > 0;
  const palette: Record<string, string> = {
    K: flash ? '#ffffff' : '#0f1722',
    h: flash ? '#ffffff' : '#263240',
    S: flash ? '#ffffff' : isGear2 ? '#fda4af' : '#f5c49c',
    s: flash ? '#ffffff' : isGear2 ? '#fb7185' : '#e6ae84',
    E: flash ? '#ffffff' : '#334155',
    C: flash ? '#ffffff' : isGear2 ? '#f43f5e' : '#f29b94',
    R: flash ? '#ffffff' : '#c92a2a',
    r: flash ? '#ffffff' : '#a61e1e',
    Y: flash ? '#ffffff' : '#f4c430',
    B: flash ? '#ffffff' : '#2b6cb0',
    H: flash ? '#ffffff' : '#b0824a',
    T: flash ? '#ffffff' : '#cfa065',
    L: flash ? '#ffffff' : '#e5be84',
  };

  // Top-left origin of the 17x21 pixel sprite centered horizontally at cx, feet at cy+5
  const startX = cx - 8;
  const gear2Crouch = ch.cast?.id === 'gear2' && ch.cast.phase === 'windup' ? 2 : 0;
  const startY = cy + 5 - 20 + bob + gear2Crouch;

  // Draw rows 0..18 cleanly from pixel matrix (retracting casting hands when stretched!)
  for (let row = 0; row <= 18; row++) {
    const line = SPRITE_ROWS[row];
    for (let col = 0; col < 17; col++) {
      // Hide static front hand pixels on rows 15-16 during arm stretch
      if (isStretchingArm && (row === 15 || row === 16)) {
        const isRightArm = col >= 13;
        const isLeftArm = col <= 3;
        if (ch.cast?.id === 'bazooka' && (isLeftArm || isRightArm)) continue;
        if (flip > 0 && isRightArm) continue;
        if (flip < 0 && isLeftArm) continue;
      }

      const srcCol = flip > 0 ? col : 16 - col;
      const chKey = line[srcCol];
      if (chKey === '.') continue;
      ctx.fillStyle = palette[chKey];
      ctx.fillRect(startX + col, startY + row, 1, 1);
    }
  }

  // Subtle 1px walk swing on arms when moving and not stretching
  if (isMoving && !isStretchingArm) {
    const swing = stride > 0.35 ? -1 : stride < -0.35 ? 1 : 0;
    if (swing === -1) {
      // Left arm up 1px, right arm down 1px
      px(ctx, startX + 2, startY + 15, 2, 1, palette.S);
      px(ctx, startX + 2, startY + 16, 2, 1, palette.r);
      px(ctx, startX + 13, startY + 16, 2, 1, palette.r);
      px(ctx, startX + 13, startY + 17, 2, 1, palette.S);
      px(ctx, startX + 13, startY + 18, 2, 1, palette.K);
    } else if (swing === 1) {
      // Left arm down 1px, right arm up 1px
      px(ctx, startX + 2, startY + 16, 2, 1, palette.r);
      px(ctx, startX + 2, startY + 17, 2, 1, palette.S);
      px(ctx, startX + 2, startY + 18, 2, 1, palette.K);
      px(ctx, startX + 13, startY + 15, 2, 1, palette.S);
      px(ctx, startX + 13, startY + 16, 2, 1, palette.r);
    }
  }

  // Row 19 & 20: Animated stubby bare ankles + sandals with clean 1px upward lift (never sinks below ground)
  const leftLift = stride > 0.35 ? -1 : 0;
  const rightLift = stride < -0.35 ? -1 : 0;

  // Left leg & shoe (cols 4..7)
  const lx = flip > 0 ? startX + 4 : startX + 9;
  px(ctx, lx, startY + 19 + leftLift, 1, 2, palette.K);
  px(ctx, lx + 1, startY + 19 + leftLift, 2, 1, palette.S);
  px(ctx, lx + 3, startY + 19 + leftLift, 1, 2, palette.K);
  px(ctx, lx + 1, startY + 20 + leftLift, 2, 1, palette.K);

  // Right leg & shoe (cols 9..12)
  const rx = flip > 0 ? startX + 9 : startX + 4;
  px(ctx, rx, startY + 19 + rightLift, 1, 2, palette.K);
  px(ctx, rx + 1, startY + 19 + rightLift, 2, 1, palette.S);
  px(ctx, rx + 3, startY + 19 + rightLift, 1, 2, palette.K);
  px(ctx, rx + 1, startY + 20 + rightLift, 2, 1, palette.K);

  // Stuffed purple cheeks while eating the Gomu Gomu no Mi!
  if (ch.eatingTimer > 0) {
    const chew = Math.floor(time * 16) % 2;
    px(ctx, cx - 2, startY + 11, 4, 2 + chew, '#9333ea');
    px(ctx, cx - 1, startY + 12, 2, 1, '#e9d5ff');
  }

  // Subtle purple sparkle pixel when Rubber Body is active (or pink steam glint in Gear 2)
  if (ch.hasEatenFruit && Math.floor(time * (isGear2 ? 12 : 6)) % 3 === 0) {
    px(ctx, cx - 9, startY + 11, 1, 1, isGear2 ? '#ffffff' : '#c084fc');
    px(ctx, cx + 9, startY + 8, 1, 1, isGear2 ? '#ffe4e6' : '#e879f9');
  }

  ctx.restore();
}

function drawStrawHat(ctx: CanvasRenderingContext2D, cx: number, y: number): void {
  const startX = cx - 8;
  const hatPalette: Record<string, string> = {
    H: '#b0824a',
    T: '#cfa065',
    L: '#e5be84',
    R: '#c92a2a',
  };
  for (let row = 0; row <= 5; row++) {
    const line = SPRITE_ROWS[row];
    for (let col = 0; col < 17; col++) {
      const key = line[col];
      if (!hatPalette[key]) continue;
      ctx.fillStyle = hatPalette[key];
      ctx.fillRect(startX + col, y + row, 1, 1);
    }
  }
}

export function drawArenaTarget(
  ctx: CanvasRenderingContext2D,
  t: ArenaTarget,
  time: number
): void {
  const cx = Math.round(t.x + Math.sin(t.wobblePhase) * t.wobbleAmp * 3);
  const cy = Math.round(t.y);
  const flash = t.hitFlashTimer > 0;

  ctx.save();
  if (t.phase === 'ko') {
    ctx.globalAlpha = Math.max(0.2, t.koTimer / 0.36);
    ctx.translate(cx, cy + 4);
    ctx.rotate(0.8);
    ctx.translate(-cx, -(cy + 4));
  }

  // Ground shadow
  px(ctx, cx - 8, cy + 4, 16, 3, 'rgba(15, 23, 42, 0.3)');

  if (t.kind === 'dummy') {
    // Wooden post & straw target dummy
    px(ctx, cx - 2, cy - 2, 4, 8, '#1c1410');
    px(ctx, cx - 1, cy - 2, 2, 7, '#92400e');
    // Crossbar arms
    drawOutlinedRect(ctx, cx - 9, cy - 10, 18, 3, flash ? '#ffffff' : '#b45309');
    // Straw body
    drawOutlinedRect(ctx, cx - 6, cy - 12, 12, 11, flash ? '#ffffff' : '#eab308');
    px(ctx, cx - 4, cy - 10, 8, 7, flash ? '#ffffff' : '#fde047');
    // Red target bullseye
    px(ctx, cx - 3, cy - 9, 6, 5, flash ? '#ffffff' : '#dc2626');
    px(ctx, cx - 1, cy - 7, 2, 2, '#ffffff');
    // Straw head
    drawOutlinedRect(ctx, cx - 5, cy - 20, 10, 8, flash ? '#ffffff' : '#facc15');
    px(ctx, cx - 3, cy - 17, 2, 2, '#1c1410');
    px(ctx, cx + 1, cy - 17, 2, 2, '#1c1410');
  } else if (t.kind === 'crate') {
    // Chunky wooden supply crate
    drawOutlinedRect(ctx, cx - 8, cy - 10, 16, 15, flash ? '#ffffff' : '#b45309');
    px(ctx, cx - 6, cy - 8, 12, 11, flash ? '#ffffff' : '#d97706');
    // Diagonal brace
    px(ctx, cx - 6, cy - 8, 3, 3, flash ? '#ffffff' : '#92400e');
    px(ctx, cx - 3, cy - 5, 3, 3, flash ? '#ffffff' : '#92400e');
    px(ctx, cx, cy - 2, 3, 3, flash ? '#ffffff' : '#92400e');
    px(ctx, cx + 3, cy + 1, 3, 2, flash ? '#ffffff' : '#92400e');
    px(ctx, cx - 6, cy - 8, 12, 2, flash ? '#ffffff' : '#f59e0b');
  } else if (t.kind === 'crab') {
    // Fat armored pirate crab bot
    const legStep = Math.round(Math.sin(time * 12 + t.id) * 1.5);
    px(ctx, cx - 9, cy - 1 + legStep, 3, 5, '#1c1410');
    px(ctx, cx + 6, cy - 1 - legStep, 3, 5, '#1c1410');
    drawOutlinedRect(ctx, cx - 8, cy - 10, 16, 11, flash ? '#ffffff' : '#ef4444');
    px(ctx, cx - 6, cy - 9, 12, 4, flash ? '#ffffff' : '#f87171');
    // Claws
    drawOutlinedRect(ctx, cx - 11, cy - 13, 4, 5, flash ? '#ffffff' : '#dc2626');
    drawOutlinedRect(ctx, cx + 7, cy - 13, 4, 5, flash ? '#ffffff' : '#dc2626');
    // Eyes
    px(ctx, cx - 4, cy - 7, 2, 3, '#ffffff');
    px(ctx, cx + 2, cy - 7, 2, 3, '#ffffff');
    px(ctx, cx - 3, cy - 6, 1, 2, '#1c1410');
    px(ctx, cx + 3, cy - 6, 1, 2, '#1c1410');
  } else if (t.kind === 'charger') {
    // Heavy Barrel Brawler Bot with windup telegraph!
    if (t.phase === 'windup') {
      // Bright warning telegraph circle & aim line
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(Math.round(cx + t.lungeDirX * 38), Math.round(cy + t.lungeDirY * 38));
      ctx.stroke();
    }
    const bodyCol =
      t.phase === 'windup' && Math.floor(time * 20) % 2 === 0
        ? '#fca5a5'
        : flash
          ? '#ffffff'
          : '#475569';
    drawOutlinedRect(ctx, cx - 8, cy - 13, 16, 16, bodyCol);
    px(ctx, cx - 6, cy - 11, 12, 3, '#94a3b8');
    // Angry visor
    px(ctx, cx - 5, cy - 7, 10, 3, '#1c1410');
    px(ctx, cx - 4, cy - 6, 3, 2, t.phase === 'windup' ? '#fde047' : '#ef4444');
    px(ctx, cx + 1, cy - 6, 3, 2, t.phase === 'windup' ? '#fde047' : '#ef4444');
  }

  // Compact HP bar above damaged targets
  if (t.hp < t.maxHp && t.phase !== 'ko') {
    const bw = 16;
    const fillW = Math.max(1, Math.round((t.hp / t.maxHp) * bw));
    px(ctx, cx - bw / 2 - 1, cy - 24, bw + 2, 4, '#1c1410');
    px(ctx, cx - bw / 2, cy - 23, fillW, 2, '#ef4444');
  }

  ctx.restore();
}

export function drawPickup(
  ctx: CanvasRenderingContext2D,
  p: PickupItem,
  time: number
): void {
  const cx = Math.round(p.x);
  const cy = Math.round(p.y - p.z + Math.sin(time * 6 + p.id) * 1.5);
  px(ctx, cx - 4, Math.round(p.y) + 2, 8, 2, 'rgba(15, 23, 42, 0.3)');

  if (p.kind === 'meat') {
    // Classic anime bone-in meat drumstick!
    px(ctx, cx - 6, cy - 3, 4, 3, '#1c1410');
    px(ctx, cx - 5, cy - 2, 3, 1, '#fef3c7'); // bone
    drawOutlinedRect(ctx, cx - 2, cy - 5, 8, 7, '#b45309');
    px(ctx, cx - 1, cy - 4, 6, 4, '#ea580c');
    px(ctx, cx, cy - 3, 3, 2, '#fb923c');
  } else {
    // Gold bounty coin
    drawOutlinedRect(ctx, cx - 3, cy - 5, 6, 7, '#eab308');
    px(ctx, cx - 2, cy - 4, 4, 5, '#fde047');
    px(ctx, cx - 1, cy - 3, 1, 3, '#fef9c3');
  }
}
