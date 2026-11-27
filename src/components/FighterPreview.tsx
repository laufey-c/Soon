import React, { useEffect, useRef } from 'react';
import { drawChibiFighterPreview } from '../game/pixelSprites';

interface FighterPreviewProps {
  isGear2: boolean;
}

export const FighterPreview: React.FC<FighterPreviewProps> = ({ isGear2 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw scaled crisp 17x21 pixel character centered on 136x168 canvas (8x scale)
    ctx.save();
    ctx.scale(6, 6);
    ctx.translate(4, 2);
    drawChibiFighterPreview(ctx, isGear2);
    ctx.restore();
  }, [isGear2]);

  return (
    <canvas
      ref={canvasRef}
      width={150}
      height={150}
      aria-label={isGear2 ? 'Sea Fighter preview in Gear 2' : 'Sea Fighter preview'}
      className="pixel-canvas w-[124px] h-[124px] mx-auto block"
    />
  );
};
