import React from 'react';
import { ArrowRight, RotateCcw, Shuffle } from 'lucide-react';
import { CaseDef, SuspectDef } from '../game/types';
import { PolaroidToken } from './SuspectAvatar';

interface VictoryModalProps {
  open: boolean;
  type: 'VICTORY' | 'GAME_OVER';
  caseDef: CaseDef;
  murderer: SuspectDef | null;
  victimName?: string;
  victimRoomName: string;
  elapsedSec: number;
  mistakesUsed: number;
  hintsUsed: number;
  hasNextCase: boolean;
  onNextCase: () => void;
  onReplay: () => void;
  onRandomCase: () => void;
  onClose: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  open,
  type,
  caseDef,
  murderer,
  victimName = 'the victim',
  victimRoomName,
  elapsedSec,
  mistakesUsed,
  hintsUsed,
  hasNextCase,
  onNextCase,
  onReplay,
  onRandomCase,
  onClose,
}) => {
  if (!open) return null;

  const isVictory = type === 'VICTORY';
  const isPerfect = isVictory && mistakesUsed === 0 && hintsUsed === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={isVictory ? 'Case Closed' : 'Investigation Failed'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-[14px] border-[3px] border-[#181B20] tactile-board p-6 text-center animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <p
          className={`text-xs font-bold tracking-wider uppercase ${
            isVictory ? 'text-[#1E7A38]' : 'text-[#B91C1C]'
          }`}
        >
          {isVictory ? (isPerfect ? 'Perfect Deduction' : 'Case Closed') : 'Out of Strikes'}
        </p>

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181B20] mt-1">
          {isVictory && murderer ? `${murderer.name} Arrested!` : 'Case Went Cold'}
        </h2>

        {isVictory && murderer ? (
          <>
            <div className="my-5 flex justify-center">
              <div className="relative">
                <PolaroidToken
                  name={murderer.name}
                  gender={murderer.gender}
                  avatar={murderer.avatar}
                  size="md"
                  className="scale-110 ring-[3px] ring-[#B91C1C]"
                />
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
              <strong className="text-[#181B20]">{murderer.name}</strong> was alone with {victimName} in{' '}
              <strong className="text-[#181B20]">{victimRoomName}</strong>.
            </p>

            {/* Clean unboxed summary stats */}
            <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-center gap-4 text-xs text-slate-500">
              <span>
                Time <strong className="font-mono-num text-[#181B20]">{formatTime(elapsedSec)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Mistakes <strong className="font-mono-num text-[#181B20]">{mistakesUsed}/3</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Hints <strong className="font-mono-num text-[#181B20]">{hintsUsed}</strong>
              </span>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-600 leading-relaxed mt-3 mb-5">
            You used all 3 strikes on <strong className="text-[#181B20]">{caseDef.title}</strong>. Reset the board and re-examine the clues to catch the killer.
          </p>
        )}

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5">
          {isVictory ? (
            <>
              {hasNextCase ? (
                <button
                  type="button"
                  onClick={onNextCase}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-[10px] bg-[#3EB649] hover:bg-[#339E3D] text-white font-display font-bold text-sm border-2 border-[#1F6A26] tactile-card flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  Next Case
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRandomCase}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-[10px] bg-[#3EB649] hover:bg-[#339E3D] text-white font-display font-bold text-sm border-2 border-[#1F6A26] tactile-card flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Shuffle className="w-4 h-4" />
                  New Random Case
                </button>
              )}
              <button
                type="button"
                onClick={onReplay}
                className="w-full sm:w-auto py-2.5 px-4 rounded-[10px] bg-white hover:bg-slate-100 text-[#181B20] font-semibold text-sm border-2 border-[#232730] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Replay
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onReplay}
              className="w-full py-2.5 px-4 rounded-[10px] bg-[#1D4480] hover:bg-[#163668] text-white font-display font-bold text-sm border-2 border-[#11274E] tactile-card flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
