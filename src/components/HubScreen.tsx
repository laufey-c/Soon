import React, { useState } from 'react';
import {
  Anchor,
  Backpack,
  Bot,
  Compass,
  Crown,
  Gem,
  Newspaper,
  PackageOpen,
  ScrollText,
  Shirt,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import {
  buildChallenges,
  EQUIP_SLOTS,
  EquipSlotId,
  HUB_NEWS,
  HubTab,
  PlayerProgressStats,
} from '../game/hubData';
import { MatchMode } from '../game/types';
import { FighterPreview } from './FighterPreview';

interface HubScreenProps {
  visible: boolean;
  stats: PlayerProgressStats;
  onLaunchMatch: (mode: MatchMode) => void;
  onReturnToTitle: () => void;
}

const HUB_NAV: Array<{ id: HubTab; label: string; icon: React.ReactNode }> = [
  { id: 'inventory', label: 'Inventory', icon: <Backpack className="w-4 h-4 shrink-0" /> },
  { id: 'gacha', label: 'Gacha', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
  { id: 'news', label: 'News', icon: <Newspaper className="w-4 h-4 shrink-0" /> },
  { id: 'challenges', label: 'Challenges', icon: <Trophy className="w-4 h-4 shrink-0" /> },
  { id: 'story', label: 'Story Mode', icon: <Compass className="w-4 h-4 shrink-0" /> },
  { id: 'vs_bot', label: 'VS Bot', icon: <Swords className="w-4 h-4 shrink-0" /> },
];

function SlotIcon({ id }: { id: EquipSlotId }) {
  switch (id) {
    case 'head':
      return <Crown className="w-4 h-4 text-[#78350f] shrink-0" />;
    case 'necklace':
      return <Gem className="w-4 h-4 text-[#0369a1] shrink-0" />;
    case 'pants':
      return <Shirt className="w-4 h-4 text-[#1d4ed8] shrink-0" />;
    case 'special':
      return <Star className="w-4 h-4 text-[#9333ea] shrink-0" />;
  }
}

export const HubScreen: React.FC<HubScreenProps> = ({
  visible,
  stats,
  onLaunchMatch,
  onReturnToTitle,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('inventory');
  const [itemFilter, setItemFilter] = useState<'all' | EquipSlotId>('all');
  const [selectedSlot, setSelectedSlot] = useState<EquipSlotId>('head');
  const [previewGear2, setPreviewGear2] = useState<boolean>(false);

  const challenges = buildChallenges(stats);
  const selectedSlotMeta =
    EQUIP_SLOTS.find((s) => s.id === selectedSlot) ?? EQUIP_SLOTS[0];

  return (
    <section
      aria-hidden={!visible}
      aria-label="Sea Fighters Hub"
      className={`fixed inset-0 z-20 flex flex-col p-3 md:p-6 bg-[#072138]/92 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-8 opacity-0 pointer-events-none'
      }`}
    >
      <div className="w-full max-w-[1360px] mx-auto flex-1 min-h-0 flex flex-col gap-3 md:gap-4">
        {/* Top Hub Navigation Bar */}
        <header className="pixel-panel px-3 py-2.5 md:px-5 md:py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-[#0c4a6e] border-2 border-[#2b1d14] flex items-center justify-center shrink-0">
              <Anchor className="w-4 h-4 text-[#fde047]" />
            </div>
            <span className="font-pixel text-xl md:text-2xl font-bold text-[#1c1410] whitespace-nowrap shrink-0">
              Sea Fighters
            </span>
          </div>

          <nav
            aria-label="Hub Sections"
            className="flex items-center gap-1.5 md:gap-2 overflow-x-auto max-w-full py-0.5"
          >
            {HUB_NAV.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  tabIndex={visible ? 0 : -1}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setActiveTab(item.id);
                  }}
                  className={`pixel-btn px-3 py-1.5 flex items-center gap-1.5 font-pixel text-sm md:text-base font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#fde047] text-[#1c1410]'
                      : 'bg-[#fff7e6] hover:bg-[#fef0c7] text-[#1c1410]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnToTitle();
            }}
            className="pixel-btn px-3 py-1.5 bg-[#e7d7bc] hover:bg-[#dec7a2] text-[#1c1410] font-pixel text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            Title
          </button>
        </header>

        {/* Main Hub Content Area */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {activeTab === 'inventory' && (
            <div
              data-testid="inventory-grid"
              className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch lg:h-full"
            >
              {/* Panel 1: Item Inventory (Equal Width & Height) */}
              <div
                data-testid="panel-item-inventory"
                className="pixel-panel p-4 md:p-5 flex flex-col justify-between min-h-[420px] lg:min-h-0"
              >
                <div className="flex flex-col gap-3 flex-1 min-h-0">
                  <div className="flex items-baseline justify-between gap-2 border-b-2 border-[#d6c2a1] pb-2.5">
                    <h2 className="font-pixel text-xl font-bold text-[#1c1410] flex items-center gap-2">
                      <PackageOpen className="w-5 h-5 text-[#78350f]" />
                      <span>Item Inventory</span>
                    </h2>
                    <span className="font-mono-num text-xs font-bold text-[#78350f]">
                      0 / 12 Items
                    </span>
                  </div>

                  {/* Slot Category Filter Buttons */}
                  <div
                    role="group"
                    aria-label="Filter items by slot"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'head', label: 'Head' },
                        { id: 'necklace', label: 'Necklace' },
                        { id: 'pants', label: 'Pants' },
                        { id: 'special', label: 'Special' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        tabIndex={visible ? 0 : -1}
                        onClick={() => setItemFilter(f.id)}
                        className={`px-2.5 py-1 border-2 border-[#2b1d14] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          itemFilter === f.id
                            ? 'bg-[#2b1d14] text-[#fef08a]'
                            : 'bg-[#fff7e6] hover:bg-[#fef0c7] text-[#1c1410]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Clean Empty 4x3 Item Grid */}
                  <div className="grid grid-cols-4 gap-2 flex-1 content-start">
                    {Array.from({ length: 12 }).map((_, idx) => (
                      <div
                        key={idx}
                        aria-hidden="true"
                        className="aspect-square bg-[#ebd8b5] border-2 border-[#bfa47a] flex items-center justify-center"
                      >
                        <span className="w-2 h-2 bg-[#d6be96]" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t-2 border-[#d6c2a1] text-xs font-medium text-[#57412d]">
                  {itemFilter === 'all'
                    ? 'No items stored yet. Gear earned from Gacha and Challenges will appear here.'
                    : `No ${itemFilter} items stored yet.`}
                </div>
              </div>

              {/* Panel 2: Character Inventory (Equal Width & Height) */}
              <div
                data-testid="panel-character-inventory"
                className="pixel-panel p-4 md:p-5 flex flex-col justify-between min-h-[420px] lg:min-h-0"
              >
                <div className="flex flex-col gap-3 flex-1 min-h-0">
                  <div className="flex items-baseline justify-between gap-2 border-b-2 border-[#d6c2a1] pb-2.5">
                    <h2 className="font-pixel text-xl font-bold text-[#1c1410] flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#78350f]" />
                      <span>Character Inventory</span>
                    </h2>
                    <span className="font-mono-num text-xs font-bold text-[#78350f]">
                      0 / 9 Unlocked
                    </span>
                  </div>

                  <p className="text-xs font-medium text-[#57412d]">
                    Extra fighters unlocked from the Gacha Vault can be inspected and swapped here.
                  </p>

                  {/* Clean Empty 3x3 Character Roster Grid */}
                  <div className="grid grid-cols-3 gap-2.5 flex-1 content-start">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div
                        key={idx}
                        aria-hidden="true"
                        className="aspect-square bg-[#ebd8b5] border-2 border-[#bfa47a] flex items-center justify-center"
                      >
                        <span className="font-pixel text-xs text-[#9c825a]">—</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t-2 border-[#d6c2a1] text-xs font-medium text-[#57412d]">
                  Default Sea Fighter is active in the editor. No extra characters created yet.
                </div>
              </div>

              {/* Panel 3: Character Item / Skin Editor (Equal Width & Height) */}
              <div
                data-testid="panel-character-editor"
                className="pixel-panel p-4 md:p-5 flex flex-col justify-between min-h-[420px] lg:min-h-0"
              >
                <div className="flex flex-col gap-3 flex-1 min-h-0">
                  <div className="flex items-baseline justify-between gap-2 border-b-2 border-[#d6c2a1] pb-2.5">
                    <h2 className="font-pixel text-xl font-bold text-[#1c1410]">
                      Character &amp; Skin Editor
                    </h2>
                    <span className="text-xs font-bold text-[#78350f]">
                      Base Fighter
                    </span>
                  </div>

                  {/* Live Pixel Fighter Preview + Form Toggle */}
                  <div className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-3 flex flex-col items-center gap-2">
                    <FighterPreview isGear2={previewGear2} />

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        tabIndex={visible ? 0 : -1}
                        onClick={() => setPreviewGear2(false)}
                        className={`px-2.5 py-1 border-2 border-[#2b1d14] text-xs font-bold cursor-pointer whitespace-nowrap ${
                          !previewGear2
                            ? 'bg-[#fde047] text-[#1c1410]'
                            : 'bg-[#fff7e6] text-[#57412d]'
                        }`}
                      >
                        Normal Skin
                      </button>
                      <button
                        type="button"
                        tabIndex={visible ? 0 : -1}
                        onClick={() => setPreviewGear2(true)}
                        className={`px-2.5 py-1 border-2 border-[#2b1d14] text-xs font-bold cursor-pointer whitespace-nowrap ${
                          previewGear2
                            ? 'bg-[#e11d48] text-white'
                            : 'bg-[#fff7e6] text-[#57412d]'
                        }`}
                      >
                        Gear 2 Skin
                      </button>
                    </div>
                  </div>

                  {/* 4 Equipment Slots: Head, Necklace, Pants, Special */}
                  <div
                    role="group"
                    aria-label="Character equipment slots"
                    className="grid grid-cols-2 gap-2"
                  >
                    {EQUIP_SLOTS.map((slot) => {
                      const active = selectedSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          tabIndex={visible ? 0 : -1}
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedSlot(slot.id);
                            setItemFilter(slot.id);
                          }}
                          className={`p-2.5 border-2 border-[#2b1d14] text-left cursor-pointer transition-colors flex items-center gap-2.5 ${
                            active
                              ? 'bg-[#fde047] text-[#1c1410]'
                              : 'bg-[#fff7e6] hover:bg-[#fef0c7] text-[#1c1410]'
                          }`}
                        >
                          <div className="w-8 h-8 bg-[#ebd8b5] border-2 border-[#2b1d14] flex items-center justify-center shrink-0">
                            <SlotIcon id={slot.id} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-pixel text-sm font-bold leading-none">
                              {slot.label}
                            </div>
                            <div className="text-[11px] font-semibold text-[#57412d] mt-1">
                              Empty Slot
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t-2 border-[#d6c2a1] text-xs font-medium text-[#57412d]">
                  <span className="font-bold text-[#1c1410]">{selectedSlotMeta.label} Slot:</span>{' '}
                  {selectedSlotMeta.description}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gacha' && (
            <div className="pixel-panel p-6 md:p-8 max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#d6c2a1] pb-4 mb-5">
                <div>
                  <h2 className="font-pixel text-2xl md:text-3xl font-bold text-[#1c1410]">
                    Gacha Inventory &amp; Summon Vault
                  </h2>
                  <p className="text-sm font-medium text-[#57412d] mt-1">
                    Pull tickets, banners, and unlocked gear drops will live here.
                  </p>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#78350f]">
                  0 Pulls Stored
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-5">
                  <div className="font-pixel text-lg font-bold text-[#1c1410] mb-1">
                    Character Banner
                  </div>
                  <p className="text-xs font-medium text-[#57412d]">
                    No summonable characters have been added yet. Your base Sea Fighter is ready for Story Mode and VS Bot.
                  </p>
                </div>
                <div className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-5">
                  <div className="font-pixel text-lg font-bold text-[#1c1410] mb-1">
                    Gear &amp; Relic Banner
                  </div>
                  <p className="text-xs font-medium text-[#57412d]">
                    No Head, Necklace, Pants, or Special items have been released yet.
                  </p>
                </div>
              </div>

              <button
                type="button"
                tabIndex={visible ? 0 : -1}
                onClick={() => setActiveTab('inventory')}
                className="pixel-btn bg-[#fff7e6] hover:bg-[#fef0c7] text-[#1c1410] font-pixel text-base font-bold px-5 py-2.5 cursor-pointer whitespace-nowrap"
              >
                Back to Inventory
              </button>
            </div>
          )}

          {activeTab === 'news' && (
            <div className="pixel-panel p-6 md:p-8 max-w-4xl mx-auto">
              <div className="flex items-center justify-between gap-3 border-b-2 border-[#d6c2a1] pb-4 mb-5">
                <h2 className="font-pixel text-2xl md:text-3xl font-bold text-[#1c1410] flex items-center gap-2.5">
                  <ScrollText className="w-6 h-6 text-[#78350f]" />
                  <span>Sea Fighters News</span>
                </h2>
                <span className="font-mono-num text-xs font-bold text-[#78350f]">
                  {HUB_NEWS.length} Posts
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {HUB_NEWS.map((post) => (
                  <article
                    key={post.id}
                    className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-4"
                  >
                    <div className="text-xs font-bold text-[#78350f] mb-1">
                      <span>{post.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{post.date}</span>
                    </div>
                    <h3 className="font-pixel text-lg font-bold text-[#1c1410]">
                      {post.title}
                    </h3>
                    <p className="text-sm font-medium text-[#443120] mt-1">
                      {post.body}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'challenges' && (
            <div className="pixel-panel p-6 md:p-8 max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#d6c2a1] pb-4 mb-5">
                <div>
                  <h2 className="font-pixel text-2xl md:text-3xl font-bold text-[#1c1410]">
                    Island Challenges
                  </h2>
                  <p className="text-sm font-medium text-[#57412d] mt-1">
                    Progress tracks directly from your Story Mode and VS Bot fights.
                  </p>
                </div>
                <button
                  type="button"
                  tabIndex={visible ? 0 : -1}
                  onClick={() => onLaunchMatch('story')}
                  className="pixel-btn bg-[#dc2626] hover:bg-[#b91c1c] text-white font-pixel text-base font-bold px-4 py-2 cursor-pointer whitespace-nowrap"
                >
                  Fight Now
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {challenges.map((c) => {
                  const pct = Math.min(1, c.current / Math.max(1, c.target));
                  const done = c.current >= c.target;
                  return (
                    <div
                      key={c.id}
                      className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-pixel text-lg font-bold text-[#1c1410]">
                            {c.title}
                          </h3>
                          <span
                            className={`font-mono-num text-xs font-bold ${
                              done ? 'text-[#15803d]' : 'text-[#78350f]'
                            }`}
                          >
                            {c.current} / {c.target}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#57412d] mt-1">
                          {c.goalLabel} · {c.rewardNote}
                        </p>
                      </div>

                      <div className="h-2.5 bg-[#d6be96] border border-[#2b1d14] overflow-hidden">
                        <div
                          className={`h-full origin-left ${
                            done ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
                          }`}
                          style={{ transform: `scaleX(${pct})` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'story' && (
            <div className="pixel-panel p-6 md:p-8 max-w-3xl mx-auto">
              <div className="flex items-center gap-3 border-b-2 border-[#d6c2a1] pb-4 mb-5">
                <div className="w-11 h-11 bg-[#0c4a6e] border-2 border-[#2b1d14] flex items-center justify-center shrink-0">
                  <Compass className="w-6 h-6 text-[#fde047]" />
                </div>
                <div>
                  <h2 className="font-pixel text-2xl md:text-3xl font-bold text-[#1c1410]">
                    Story Mode · Chapter 1: Foosha Pier
                  </h2>
                  <p className="text-sm font-medium text-[#57412d]">
                    Start beside the Gomu Gomu no Mi, awaken rubber attacks, and clear island waves.
                  </p>
                </div>
              </div>

              <div className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-4 mb-5 text-sm font-medium text-[#443120] space-y-1.5">
                <p>1. Walk to the purple Gomu Gomu no Mi fruit on the pier to unlock all 5 rubber abilities.</p>
                <p>2. Manage your tactical cooldowns from the compact side attack rail.</p>
                <p>3. Press Q to unleash Gear 2 steam overdrive for speed, afterimages, and Jet attacks.</p>
              </div>

              <button
                type="button"
                data-start="true"
                tabIndex={visible ? 0 : -1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLaunchMatch('story');
                }}
                className="pixel-btn w-full md:w-auto bg-[#dc2626] hover:bg-[#b91c1c] text-white font-pixel text-xl font-bold px-8 py-3 cursor-pointer whitespace-nowrap"
              >
                Play Story Mode
              </button>
            </div>
          )}

          {activeTab === 'vs_bot' && (
            <div className="pixel-panel p-6 md:p-8 max-w-3xl mx-auto">
              <div className="flex items-center gap-3 border-b-2 border-[#d6c2a1] pb-4 mb-5">
                <div className="w-11 h-11 bg-[#7f1d1d] border-2 border-[#2b1d14] flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6 text-[#fde047]" />
                </div>
                <div>
                  <h2 className="font-pixel text-2xl md:text-3xl font-bold text-[#1c1410]">
                    VS Bot · Skirmish Arena
                  </h2>
                  <p className="text-sm font-medium text-[#57412d]">
                    Jump straight into Wave 2 intensity with scuttling crab bots and lunging heavy brawlers.
                  </p>
                </div>
              </div>

              <div className="bg-[#ebd8b5] border-2 border-[#2b1d14] p-4 mb-5 text-sm font-medium text-[#443120] space-y-1.5">
                <p>Best Bounty Record: <span className="font-mono-num font-bold text-[#1c1410]">{stats.bestScore}</span></p>
                <p>Total Targets Cleared: <span className="font-mono-num font-bold text-[#1c1410]">{stats.totalKos}</span></p>
              </div>

              <button
                type="button"
                tabIndex={visible ? 0 : -1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLaunchMatch('vs_bot');
                }}
                className="pixel-btn w-full md:w-auto bg-[#dc2626] hover:bg-[#b91c1c] text-white font-pixel text-xl font-bold px-8 py-3 cursor-pointer whitespace-nowrap"
              >
                Start VS Bot
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
