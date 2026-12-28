import React, { useMemo, useState } from 'react';
import { Check, Shuffle, ShieldAlert, X } from 'lucide-react';
import {
  CAMPAIGN_SUMMARIES,
  GenerateOptions,
  TOTAL_CAMPAIGN_LEVELS,
  VENUE_OPTIONS,
  VenueKey,
} from '../game/generator';
import { CaseProgress } from '../game/types';

interface CaseDrawerProps {
  open: boolean;
  activeLevel: number | null;
  activeCaseId: string;
  progress: Record<string, CaseProgress>;
  onSelectLevel: (levelNumber: number) => void;
  onGenerateRandom: (options: GenerateOptions) => void;
  onClose: () => void;
}

type RangeTab = '1-20' | '21-40' | '41-60' | '61-80' | '81-100' | 'boss';

const RANGE_TABS: { key: RangeTab; label: string }[] = [
  { key: '1-20', label: '1–20' },
  { key: '21-40', label: '21–40' },
  { key: '41-60', label: '41–60' },
  { key: '61-80', label: '61–80' },
  { key: '81-100', label: '81–100' },
  { key: 'boss', label: 'Hard 10s' },
];

const SHORT_VENUE_LABEL: Record<VenueKey, string> = {
  any: 'Any Place',
  pool: 'Pool Club',
  garden: 'Garden',
  beach: 'Beach',
  rooftop: 'Rooftop',
  cruise: 'Cruise Ship',
  hotel: 'Hotel',
  hospital: 'Hospital',
  museum: 'Museum',
  campus: 'Campus',
  cafe: 'Bistro Cafe',
  theater: 'Theater',
  villa: 'Estate',
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CaseDrawer: React.FC<CaseDrawerProps> = ({
  open,
  activeLevel,
  activeCaseId,
  progress,
  onSelectLevel,
  onGenerateRandom,
  onClose,
}) => {
  const [drawerTab, setDrawerTab] = useState<'levels' | 'custom'>('levels');
  const [rangeTab, setRangeTab] = useState<RangeTab>('1-20');
  const [venue, setVenue] = useState<VenueKey>('any');
  const [gridSize, setGridSize] = useState<number>(6);
  const [extraCols, setExtraCols] = useState<number>(1);

  const visibleLevels = useMemo(() => {
    if (rangeTab === 'boss') {
      return CAMPAIGN_SUMMARIES.filter((item) => item.isBoss);
    }
    const [start, end] = rangeTab.split('-').map(Number);
    return CAMPAIGN_SUMMARIES.filter((item) => item.level >= start && item.level <= end);
  }, [rangeTab]);

  if (!open) return null;

  const solvedCount = CAMPAIGN_SUMMARIES.filter((c) => progress[c.id]?.solved).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Case Files"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[440px] h-full bg-[#F5F7FA] sm:border-l-[3px] border-[#181B20] shadow-2xl flex flex-col overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] border-b border-slate-200 bg-white shrink-0">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#181B20]">
              Case Files
            </h2>
            <p className="text-xs text-slate-500">
              {solvedCount} of {TOTAL_CAMPAIGN_LEVELS} levels closed
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case files"
            className="w-9 h-9 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch (Tap buttons — zero dropdowns) */}
        <div className="px-3 pt-3 pb-2 bg-white border-b border-slate-200 shrink-0 space-y-2.5">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-[10px]">
            <button
              type="button"
              onClick={() => setDrawerTab('levels')}
              className={`py-2 text-xs font-bold rounded-[8px] transition-colors ${
                drawerTab === 'levels'
                  ? 'bg-white text-[#181B20] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              100 Levels
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('custom')}
              className={`py-2 text-xs font-bold rounded-[8px] transition-colors ${
                drawerTab === 'custom'
                  ? 'bg-white text-[#181B20] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Custom Case
            </button>
          </div>

          {drawerTab === 'levels' && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
              {RANGE_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRangeTab(tab.key)}
                  className={`py-1.5 px-1 rounded-[7px] text-[11px] font-bold border transition-colors whitespace-nowrap ${
                    rangeTab === tab.key
                      ? tab.key === 'boss'
                        ? 'bg-[#9E2424] border-[#7A1818] text-white'
                        : 'bg-[#1D4480] border-[#11274E] text-white'
                      : tab.key === 'boss'
                        ? 'bg-[#FEF2F2] border-[#FECACA] text-[#9E2424]'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        {drawerTab === 'levels' ? (
          <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3 pb-[calc(2rem+env(safe-area-inset-bottom))] grid grid-cols-1 gap-2">
            {visibleLevels.map((item) => {
              const p = progress[item.id];
              const isActive = activeLevel === item.level || activeCaseId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectLevel(item.level);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[10px] border-[2px] transition-all flex items-center justify-between gap-2.5 ${
                    isActive
                      ? 'bg-white border-[#1D4480] ring-2 ring-[#2563EB]/25'
                      : item.isBoss
                        ? 'bg-[#FFF7F7] border-[#DC2626]/50 hover:border-[#9E2424]'
                        : 'bg-white border-[#252A34]/15 hover:border-[#252A34]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`shrink-0 w-9 h-9 rounded-[8px] font-mono-num text-xs font-extrabold flex items-center justify-center border ${
                        item.isBoss
                          ? 'bg-[#9E2424] text-white border-[#7A1818]'
                          : isActive
                            ? 'bg-[#1D4480] text-white border-[#11274E]'
                            : 'bg-slate-100 text-[#181B20] border-slate-200'
                      }`}
                    >
                      {item.level}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-[14px] text-[#181B20] truncate">
                          {item.location}
                        </span>
                        {item.isBoss && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#9E2424] shrink-0">
                            <ShieldAlert className="w-3 h-3" />
                            Hard
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500 mt-0.5">
                        <span>{item.isBoss ? 'Boss Level' : item.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.gridSize} people ({item.gridSize}×{item.gridCols})
                        </span>
                        {p?.bestTimeSec != null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num text-slate-700">
                              {formatTime(p.bestTimeSec)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1">
                    {p?.solved ? (
                      <span className="flex items-center gap-0.5 text-[11px] font-bold text-[#1E7A38]">
                        <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                        Done
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-400">Play</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* Custom Generator — 100% tap buttons, NO <select> dropdowns */
          <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-4 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-5">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Choose Place
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {VENUE_OPTIONS.map((v) => {
                  const selected = venue === v.key;
                  return (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() => setVenue(v.key)}
                      className={`px-2.5 py-2.5 rounded-[9px] border-2 text-xs font-bold text-center transition-colors ${
                        selected
                          ? 'bg-[#1D4480] border-[#11274E] text-white'
                          : 'bg-white border-slate-200 text-[#181B20] hover:border-slate-400'
                      }`}
                    >
                      {SHORT_VENUE_LABEL[v.key]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Number of People
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[5, 6, 7, 8, 9, 10].map((sz) => {
                  const selected = gridSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setGridSize(sz)}
                      className={`py-2.5 rounded-[9px] border-2 text-center transition-colors ${
                        selected
                          ? 'bg-[#1D4480] border-[#11274E] text-white'
                          : 'bg-white border-slate-200 text-[#181B20] hover:border-slate-400'
                      }`}
                    >
                      <span className="block font-display text-base font-extrabold leading-none">
                        {sz}
                      </span>
                      <span
                        className={`block text-[10px] font-semibold mt-0.5 ${
                          selected ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {sz}×{sz} grid
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Board Shape
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((extra) => {
                  const cols = Math.min(10, gridSize + extra);
                  const selected = extraCols === extra;
                  const disabled = gridSize + extra > 10;
                  return (
                    <button
                      key={extra}
                      type="button"
                      disabled={disabled}
                      onClick={() => setExtraCols(extra)}
                      className={`py-2 rounded-[9px] border-2 text-center text-xs font-bold transition-colors disabled:opacity-35 ${
                        selected
                          ? 'bg-[#1D4480] border-[#11274E] text-white'
                          : 'bg-white border-slate-200 text-[#181B20] hover:border-slate-400'
                      }`}
                    >
                      {gridSize}×{cols}
                      <span
                        className={`block text-[10px] font-semibold mt-0.5 ${
                          selected ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {extra === 0 ? 'Square' : `Wide +${extra}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onGenerateRandom({ gridSize, extraCols, venue });
                onClose();
              }}
              className="w-full py-3 px-4 rounded-[10px] bg-[#3EB649] hover:bg-[#339E3D] text-white font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 border-2 border-[#1F5E24] tactile-card transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              Play Custom Case
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
