import React from 'react';
import { HudSnapshot } from '../game/types';

interface StatusModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onReturnToHub: () => void;
  onReturnToTitle: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  hud,
  onResume,
  onRestart,
  onReturnToHub,
  onReturnToTitle,
}) => {
  if (hud.mode !== 'paused' && hud.mode !== 'gameover') {
    return null;
  }

  const isPaused = hud.mode === 'paused';
  const isVictory = hud.outcome === 'victory';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#0c1a2b]/65"
    >
      <div className="pixel-panel w-full max-w-sm p-6 text-[#1c1410]">
        <h2
          id="status-modal-title"
          className="font-pixel text-3xl font-bold text-center leading-none mb-2"
        >
          {isPaused ? 'Paused' : isVictory ? 'Island Cleared' : 'Knocked Out'}
        </h2>

        <p className="text-xs font-semibold text-center text-[#78350f] mb-5">
          {isPaused
            ? 'Take a breather on the pier.'
            : isVictory
              ? 'Every target on the dock went flying.'
              : 'Get back up and stretch again.'}
        </p>

        {/* Tabular-numerals run metrics */}
        <div className="grid grid-cols-3 gap-2 mb-5 bg-[#ebd8b5] border-2 border-[#2b1d14] p-3 text-center">
          <div>
            <div className="text-[11px] font-bold uppercase text-[#78350f]">Bounty</div>
            <div className="font-mono-num text-xl font-bold">{hud.score}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-[#78350f]">Best</div>
            <div className="font-mono-num text-xl font-bold">{hud.bestScore}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-[#78350f]">Wave</div>
            <div className="font-mono-num text-xl font-bold">{hud.wave}</div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="pixel-btn w-full bg-[#16a34a] hover:bg-[#15803d] text-white font-pixel text-lg font-bold py-2.5 px-4 cursor-pointer whitespace-nowrap"
            >
              Resume
            </button>
          ) : null}

          <button
            type="button"
            data-start={isPaused ? undefined : 'true'}
            onClick={onRestart}
            className="pixel-btn w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-pixel text-lg font-bold py-2.5 px-4 cursor-pointer whitespace-nowrap"
          >
            {isPaused ? 'Restart Arena' : 'Play Again'}
          </button>

          <button
            type="button"
            onClick={onReturnToHub}
            className="pixel-btn w-full bg-[#fde047] hover:bg-[#facc15] text-[#1c1410] font-pixel text-base font-bold py-2 px-4 cursor-pointer whitespace-nowrap"
          >
            Inventory &amp; Hub
          </button>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="pixel-btn w-full bg-[#fff7e6] hover:bg-[#fef0c7] text-[#1c1410] font-pixel text-base font-bold py-2 px-4 cursor-pointer whitespace-nowrap"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
