import React from 'react';
import { Anchor } from 'lucide-react';
import { GomuFruitIcon } from './AbilityIcons';

interface TitleOverlayProps {
  visible: boolean;
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ visible, onStart }) => {
  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-30 flex flex-col justify-between p-6 md:p-10 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-none'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      {/* Top-Left Title Emblem & Primary Start CTA leaving pier centerpiece visible */}
      <div className={`max-w-md ${visible ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        <div className="pixel-panel p-6 md:p-7">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-12 h-12 bg-[#0c4a6e] flex items-center justify-center border-3 border-[#2b1d14] shrink-0">
              <Anchor className="w-6 h-6 text-[#fde047]" />
            </div>
            <div>
              <h1 className="font-pixel text-4xl md:text-5xl font-bold tracking-tight text-[#1c1410] leading-none">
                Sea Fighters
              </h1>
              <p className="text-xs md:text-sm font-semibold text-[#78350f] mt-1.5 flex items-center gap-1.5">
                <GomuFruitIcon active />
                <span>Devil Fruit Arena · Gear 2 Awakening</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            data-start="true"
            tabIndex={visible ? 0 : -1}
            onClick={(e) => {
              e.currentTarget.blur();
              onStart();
            }}
            className="pixel-btn w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-pixel text-2xl font-bold py-3 px-6 cursor-pointer whitespace-nowrap"
          >
            Start
          </button>
        </div>
      </div>

      {/* Flat single-line control hint in bottom safe margin */}
      <div className="flex justify-center">
        <p className="bg-[#160e09]/90 border-2 border-[#2b1d14] px-4 py-1.5 text-xs md:text-sm font-semibold text-[#fef9c3] tracking-wide text-center">
          Press Start or Enter to Open Inventory · Story Mode · VS Bot
        </p>
      </div>
    </div>
  );
};
