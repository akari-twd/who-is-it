import React, { useState } from 'react';
import {
  Eye,
  Grid,
  HelpCircle,
  RotateCcw,
  Settings,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  soundEnabled: boolean;
  assistMode: boolean;
  showCoords: boolean;
  solvedCount: number;
  totalLevels: number;
  onToggleSound: () => void;
  onToggleAssist: () => void;
  onToggleCoords: () => void;
  onOpenHelp: () => void;
  onResetBoard: () => void;
  onResetAllProgress: () => void;
  onClose: () => void;
}

interface ToggleRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  icon,
  title,
  description,
  checked,
  onToggle,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onToggle}
    className="w-full flex items-center justify-between gap-3 p-3 rounded-[10px] bg-white border-2 border-[#232730]/15 hover:border-[#232730]/40 text-left transition-colors"
  >
    <div className="flex items-start gap-2.5 min-w-0">
      <span className="mt-0.5 text-[#1D4480] shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="font-display font-bold text-sm text-[#181B20]">{title}</p>
        <p className="text-[11.5px] text-slate-500 leading-snug">{description}</p>
      </div>
    </div>
    <span
      className={`shrink-0 w-11 h-6 rounded-full border-2 transition-colors relative ${
        checked
          ? 'bg-[#3EB649] border-[#1F5E24]'
          : 'bg-slate-200 border-slate-300'
      }`}
    >
      <span
        className={`absolute top-[2px] w-4 h-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[20px]' : 'translate-x-[2px]'
        }`}
      />
    </span>
  </button>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  soundEnabled,
  assistMode,
  showCoords,
  solvedCount,
  totalLevels,
  onToggleSound,
  onToggleAssist,
  onToggleCoords,
  onOpenHelp,
  onResetBoard,
  onResetAllProgress,
  onClose,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 pt-[env(safe-area-inset-top)] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onClick={() => {
        setConfirmClear(false);
        onClose();
      }}
    >
      <div
        className="w-full sm:max-w-[420px] max-h-[85dvh] flex flex-col bg-[#F5F7FA] rounded-t-[16px] sm:rounded-[14px] border-t-[3px] sm:border-[3px] border-[#181B20] tactile-board overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#1D4480]" />
            <h2 className="font-display text-lg font-extrabold text-[#181B20]">Settings</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label="Close settings"
            className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3.5 space-y-2.5">
          <ToggleRow
            icon={<Volume2 className="w-4 h-4" />}
            title="Sound Effects"
            description="Clicks, card taps, hints, and victory chimes"
            checked={soundEnabled}
            onToggle={onToggleSound}
          />

          <ToggleRow
            icon={<Eye className="w-4 h-4" />}
            title="Assist Mode"
            description="Show open spot counts and live clue checks on cards"
            checked={assistMode}
            onToggle={onToggleAssist}
          />

          <ToggleRow
            icon={<Grid className="w-4 h-4" />}
            title="Row & Column Numbers"
            description="Display coordinate numbers along the edges of the grid"
            checked={showCoords}
            onToggle={onToggleCoords}
          />

          {/* Actions */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenHelp();
              }}
              className="w-full py-2.5 px-3 rounded-[10px] bg-white hover:bg-slate-50 border-2 border-[#232730]/20 text-sm font-bold text-[#181B20] flex items-center justify-center gap-2 transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-[#1D4480]" />
              How to Play
            </button>

            <button
              type="button"
              onClick={() => {
                onResetBoard();
                onClose();
              }}
              className="w-full py-2.5 px-3 rounded-[10px] bg-white hover:bg-slate-50 border-2 border-[#232730]/20 text-sm font-bold text-[#181B20] flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-slate-600" />
              Reset Current Board
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="w-full py-2.5 px-3 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] border-2 border-[#FECACA] text-sm font-bold text-[#9E2424] flex items-center justify-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear Saved Progress ({solvedCount}/{totalLevels})
              </button>
            ) : (
              <div className="p-3 rounded-[10px] bg-[#FEF2F2] border-2 border-[#DC2626] space-y-2">
                <p className="text-xs font-bold text-[#9E2424] text-center">
                  Clear all solved levels and best times?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="py-2 rounded-[8px] bg-white border border-slate-300 text-xs font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllProgress();
                      setConfirmClear(false);
                      onClose();
                    }}
                    className="py-2 rounded-[8px] bg-[#B91C1C] text-white text-xs font-bold"
                  >
                    Yes, Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-3.5 py-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-white border-t border-slate-200 shrink-0 space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            className="w-full py-2.5 rounded-[9px] bg-[#1D4480] hover:bg-[#163668] text-white font-display font-bold text-sm border-2 border-[#11274E]"
          >
            Done
          </button>
          <p className="text-center font-mono-num text-[10.5px] font-semibold text-slate-400">
            Version {(import.meta as { env?: { VITE_APP_VERSION?: string } }).env?.VITE_APP_VERSION || 'Web'}
          </p>
        </div>
      </div>
    </div>
  );
};
