import React from 'react';
import { Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { ABILITIES, getAvailableAbilities } from '../game/abilities';
import { AbilityId, HudSnapshot } from '../game/types';
import { AbilitySvgIcon, GomuFruitIcon, HeartPipIcon } from './AbilityIcons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onSelectAbility: (id: AbilityId) => void;
  onCastAbility: () => void;
  onActivateGear2: () => void;
  onWalkToFruit: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  onSelectAbility,
  onCastAbility,
  onActivateGear2,
  onWalkToFruit,
  onToggleMute,
  onTogglePause,
  onRestart,
}) => {
  const abilities = getAvailableAbilities(hud.hasEatenFruit);
  const activeDef = ABILITIES[hud.selectedAbility];
  const activeCd = hud.cooldowns[hud.selectedAbility] || 0;
  const gear2Active = hud.gear2Timer > 0;
  const gear2Ready =
    hud.hasEatenFruit && !gear2Active && hud.ultimateCharge >= hud.ultimateMaxCharge;
  const gear2Ratio =
    hud.ultimateMaxCharge > 0
      ? Math.min(1, Math.max(0, hud.ultimateCharge / hud.ultimateMaxCharge))
      : 0;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top Perimeter Clusters */}
      <div className="flex items-start justify-between gap-2 md:gap-4 p-2.5 md:p-4">
        {/* Top-Left: Vitality, Fruit/Gear 2 State & Bounty */}
        <div className="pointer-events-auto pixel-panel px-2.5 py-1.5 md:px-3.5 md:py-2 flex flex-wrap items-center gap-2 md:gap-4 max-w-[calc(100%-8.5rem)]">
          {/* Heart Pips */}
          <div className="flex items-center gap-0.5 md:gap-1" aria-label={`Health ${hud.hp} of ${hud.maxHp}`}>
            {Array.from({ length: hud.maxHp }).map((_, i) => (
              <HeartPipIcon key={i} state={i < hud.hp ? 'full' : 'empty'} />
            ))}
          </div>

          <span className="hidden sm:inline text-[#a89070] font-bold" aria-hidden="true">/</span>

          {/* Fruit & Gear 2 Status (unboxed text + icon, zero pills) */}
          <div className="flex items-center gap-1.5 text-xs md:text-sm font-bold text-[#1c1410]">
            <GomuFruitIcon active={hud.hasEatenFruit} />
            <span className={gear2Active ? 'text-[#be123c] font-mono-num' : ''}>
              {hud.isEating
                ? 'Eating...'
                : gear2Active
                  ? `Gear 2 · ${hud.gear2Timer.toFixed(1)}s`
                  : hud.hasEatenFruit
                    ? 'Rubber Body'
                    : 'Normal Body'}
            </span>
          </div>

          <span className="hidden sm:inline text-[#a89070] font-bold" aria-hidden="true">/</span>

          {/* Bounty & Wave */}
          <div className="flex items-baseline gap-2.5 md:gap-3 text-[#1c1410]">
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#78350f]">
                Bounty
              </span>
              <span className="font-mono-num text-base md:text-xl font-bold leading-none">
                {hud.score}
              </span>
            </div>

            {hud.combo > 1 && (
              <div className="flex items-baseline gap-1 text-[#b91c1c]">
                <span className="font-mono-num text-sm font-bold leading-none">
                  {hud.combo}x
                </span>
              </div>
            )}

            <div className="flex items-baseline gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#78350f]">
                Wave
              </span>
              <span className="font-mono-num text-sm md:text-base font-bold leading-none">
                {hud.wave}
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right: Compact Utility Icon Buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5 md:gap-2 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
            title="Mute [M]"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="pixel-btn w-9 h-9 md:w-10 md:h-10 bg-[#f6ead2] hover:bg-[#efe0c0] text-[#1c1410] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 md:w-5 md:h-5" /> : <Volume2 className="w-4 h-4 md:w-5 md:h-5" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Pause game (P)"
            title="Pause [P]"
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePause();
            }}
            className="pixel-btn w-9 h-9 md:w-10 md:h-10 bg-[#f6ead2] hover:bg-[#efe0c0] text-[#1c1410] flex items-center justify-center cursor-pointer"
          >
            <Pause className="w-4 h-4 md:w-5 md:h-5" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Restart arena (R)"
            title="Restart [R]"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="pixel-btn w-9 h-9 md:w-10 md:h-10 bg-[#f6ead2] hover:bg-[#efe0c0] text-[#1c1410] flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      </div>

      {/* Compact Left-Side Vertical Attack Rail (All Attacks Visible at Once) */}
      <aside
        aria-label="Attacks"
        className="pointer-events-auto fixed left-2 md:left-3 top-1/2 -translate-y-1/2 pixel-panel p-1.5 flex flex-col gap-1 w-[168px] md:w-[184px]"
      >
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#78350f] px-1 leading-none">
          Attacks
        </div>

        {abilities.map((ab) => {
          const isSelected = hud.selectedAbility === ab.id;
          const cd = hud.cooldowns[ab.id] || 0;
          const cdRatio = ab.cooldown > 0 ? Math.min(1, cd / ab.cooldown) : 0;

          return (
            <button
              key={ab.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`Select ${ab.name} (${ab.key}) - ${ab.role}`}
              title={`${ab.name} [${ab.key}] · ${ab.role} (${ab.cooldown.toFixed(1)}s CD)`}
              onClick={(e) => {
                e.currentTarget.blur();
                onSelectAbility(ab.id);
              }}
              className={`relative overflow-hidden border-2 border-[#2b1d14] px-1.5 py-1 flex items-center justify-between gap-1 cursor-pointer whitespace-nowrap text-left transition-colors ${
                isSelected
                  ? 'bg-[#fde047] text-[#1c1410]'
                  : 'bg-[#fff7e6] hover:bg-[#fef0c7] text-[#1c1410]'
              }`}
            >
              {/* Cooldown drain bar */}
              {cd > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#1c1410]/30 pointer-events-none origin-left"
                  style={{ transform: `scaleX(${cdRatio})` }}
                />
              )}

              <span className="relative z-10 flex items-center gap-1 min-w-0">
                <span className="font-mono-num text-[10px] font-bold bg-[#2b1d14] text-[#fef08a] px-1 py-0.5 leading-none shrink-0">
                  {ab.key}
                </span>
                <span className="w-3.5 h-3.5 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5 shrink-0">
                  <AbilitySvgIcon id={ab.id} />
                </span>
                <span className="font-pixel text-[11px] md:text-xs font-bold leading-none">
                  {ab.shortName}
                </span>
              </span>

              <span
                className={`relative z-10 font-mono-num text-[10px] font-bold leading-none shrink-0 ${
                  cd > 0 ? 'text-[#991b1b]' : 'text-[#57412d]'
                }`}
              >
                {cd > 0 ? `${cd.toFixed(1)}s` : 'Ready'}
              </span>
            </button>
          );
        })}

        {hud.hasEatenFruit && (
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onActivateGear2();
            }}
            disabled={!gear2Ready || hud.isEating}
            aria-label="Activate Gear 2 Ultimate (Q)"
            title="Gear 2 Ultimate [Q]"
            className={`relative overflow-hidden border-2 border-[#2b1d14] px-1.5 py-1 flex items-center justify-between gap-1 whitespace-nowrap text-left transition-colors ${
              gear2Active
                ? 'bg-[#e11d48] text-white cursor-default'
                : gear2Ready
                  ? 'bg-[#fb7185] hover:bg-[#f43f5e] text-[#1c1410] cursor-pointer'
                  : 'bg-[#e7d7bc] text-[#57412d] cursor-not-allowed'
            }`}
          >
            {!gear2Active && (
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[#fda4af]/60 pointer-events-none origin-left"
                style={{ transform: `scaleX(${gear2Ratio})` }}
              />
            )}

            <span className="relative z-10 flex items-center gap-1 min-w-0">
              <span className="font-mono-num text-[10px] font-bold bg-[#2b1d14] text-[#fda4af] px-1 py-0.5 leading-none shrink-0">
                Q
              </span>
              <span className="w-3.5 h-3.5 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5 shrink-0">
                <AbilitySvgIcon id="gear2" />
              </span>
              <span className="font-pixel text-[11px] md:text-xs font-bold leading-none">
                Gear 2
              </span>
            </span>

            <span
              className={`relative z-10 font-mono-num text-[10px] font-bold leading-none shrink-0 ${
                gear2Active ? 'text-[#ffe4e6]' : 'text-[#57412d]'
              }`}
            >
              {gear2Active
                ? `${hud.gear2Timer.toFixed(1)}s`
                : gear2Ready
                  ? 'ULT!'
                  : `${hud.ultimateCharge}%`}
            </span>
          </button>
        )}

        {!hud.hasEatenFruit && hud.fruitAvailable && (
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onWalkToFruit();
            }}
            className="border-2 border-[#2b1d14] bg-[#9333ea] hover:bg-[#7e22ce] text-white px-2 py-1 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="w-3.5 h-3.5 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5 shrink-0">
              <GomuFruitIcon active />
            </span>
            <span className="font-pixel text-[11px] md:text-xs font-bold leading-none">
              Eat Fruit [E]
            </span>
          </button>
        )}

        {/* Compact Cast Action */}
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onCastAbility();
          }}
          disabled={activeCd > 0 || hud.isEating}
          aria-label={`Use ${activeDef.name} (Space)`}
          className="border-2 border-[#2b1d14] bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-[#78716c] text-white px-1.5 py-1.5 font-pixel text-[11px] md:text-xs font-bold cursor-pointer whitespace-nowrap text-center mt-0.5"
        >
          Use {activeDef.shortName} [Space]
        </button>
      </aside>
    </div>
  );
};
