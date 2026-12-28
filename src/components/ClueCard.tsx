import React from 'react';
import { Check } from 'lucide-react';
import { SuspectLiveStatus } from '../game/solver';
import { GamePhase, SuspectDef } from '../game/types';
import { PolaroidToken } from './SuspectAvatar';
import { useCanDrag } from '../hooks/useCanDrag';

interface ClueCardProps {
  suspect: SuspectDef;
  isPlaced: boolean;
  isSelected: boolean;
  isError: boolean;
  isHinted: boolean;
  phase: GamePhase;
  assistMode: boolean;
  liveStatus?: SuspectLiveStatus;
  onSelect: (suspectId: string) => void;
  onDragStart: (suspectId: string) => void;
  onHoverStart: (suspectId: string) => void;
  onHoverEnd: () => void;
  onRemoveFromBoard: (suspectId: string) => void;
  onAccuse: (suspectId: string) => void;
}

export const ClueCard: React.FC<ClueCardProps> = ({
  suspect,
  isPlaced,
  isSelected,
  isError,
  isHinted,
  phase,
  assistMode,
  liveStatus,
  onSelect,
  onDragStart,
  onHoverStart,
  onHoverEnd,
  onRemoveFromBoard,
  onAccuse,
}) => {
  const canDrag = useCanDrag();
  const canAccuse = phase === 'ACCUSE' && !suspect.isVictim;
  const showIssue =
    phase === 'PLAYING' && (isError || (assistMode && liveStatus?.state === 'issue'));

  return (
    <div
      role="button"
      tabIndex={0}
      draggable={canDrag && phase === 'PLAYING'}
      onMouseEnter={() => {
        if (phase === 'PLAYING') onHoverStart(suspect.id);
      }}
      onMouseLeave={() => {
        if (phase === 'PLAYING') onHoverEnd();
      }}
      onDragStart={(e) => {
        if (phase !== 'PLAYING') return;
        e.dataTransfer.setData('text/plain', suspect.id);
        e.dataTransfer.effectAllowed = 'move';
        onDragStart(suspect.id);
      }}
      onClick={() => {
        if (canAccuse) {
          onAccuse(suspect.id);
          return;
        }
        if (phase === 'PLAYING') {
          onSelect(suspect.id);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (canAccuse) {
            onAccuse(suspect.id);
          } else if (phase === 'PLAYING') {
            onSelect(suspect.id);
          }
        }
      }}
      style={{ backgroundColor: suspect.cardColor }}
      className={`group relative flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-[10px] border-[2px] sm:border-[2.5px] tactile-card transition-all duration-150 select-none touch-pan-y text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D4480] ${
        phase === 'PLAYING' || canAccuse ? 'cursor-pointer active:translate-y-[1px]' : 'cursor-default'
      } ${
        showIssue
          ? 'border-[#C62828] ring-2 ring-[#C62828]/35'
          : isSelected && phase === 'PLAYING'
            ? 'border-[#1D4480] ring-[3px] ring-[#2563EB]/45 -translate-y-[1px]'
            : isHinted && phase === 'PLAYING'
              ? 'border-amber-500 ring-[3px] ring-amber-400/50'
              : canAccuse
                ? 'border-[#232730] hover:border-[#C62828] hover:ring-2 hover:ring-[#C62828]/40'
                : 'border-[#232730] hover:border-[#111827]'
      }`}
    >
      {/* Polaroid Portrait */}
      <div className="relative shrink-0">
        <PolaroidToken
          name={suspect.name}
          gender={suspect.gender}
          avatar={suspect.avatar}
          size="sm"
          dimmed={isPlaced && phase === 'PLAYING'}
          isVictim={suspect.isVictim}
          className={`sm:w-[68px] ${
            phase === 'PLAYING' && !isPlaced
              ? 'group-hover:scale-[1.03] transition-transform duration-150'
              : ''
          }`}
        />
        {isPlaced && phase === 'PLAYING' && (
          <button
            type="button"
            title={`Remove ${suspect.name} from board`}
            aria-label={`Remove ${suspect.name} from board`}
            onClick={(e) => {
              e.stopPropagation();
              onRemoveFromBoard(suspect.id);
            }}
            className={`absolute -top-1.5 -left-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full text-white border-2 border-white shadow flex items-center justify-center transition-colors ${
              showIssue ? 'bg-[#C62828] hover:bg-[#9F1C1C]' : 'bg-[#248A3D] hover:bg-[#1E7332]'
            }`}
          >
            <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
          </button>
        )}
      </div>

      {/* Clue Copy */}
      <div className="flex-1 min-w-0">
        <p className="text-[12px] sm:text-[14.5px] leading-[1.28] sm:leading-[1.32] font-bold text-[#222630]">
          {suspect.clueParts.map((part, i) =>
            part.highlight ? (
              <span key={i} className="text-[#9E2424] font-extrabold">
                {part.text}
              </span>
            ) : (
              <React.Fragment key={i}>{part.text}</React.Fragment>
            )
          )}
        </p>

        {/* Subtle interactive affordance line during Accuse or Assist */}
        {canAccuse && (
          <p className="mt-1 text-[11px] sm:text-[12px] font-bold text-[#9E2424]">
            Tap to accuse {suspect.name}
          </p>
        )}
        {phase === 'PLAYING' && showIssue && (
          <p className="mt-0.5 sm:mt-1 text-[10.5px] sm:text-[11.5px] font-bold text-[#B91C1C] leading-tight">
            {liveStatus?.reason ?? "Doesn't match board placement"}
          </p>
        )}
        {phase === 'PLAYING' && assistMode && !showIssue && liveStatus?.state === 'ok' && (
          <p className="mt-0.5 sm:mt-1 text-[10.5px] sm:text-[11.5px] font-bold text-[#1A6D30] leading-tight">
            Matches clue
          </p>
        )}
        {phase === 'PLAYING' && assistMode && liveStatus?.state === 'unplaced' && (
          <p
            className={`mt-0.5 sm:mt-1 text-[10.5px] sm:text-[11.5px] font-bold leading-tight ${
              liveStatus.possibleCount === 0
                ? 'text-[#B91C1C]'
                : liveStatus.possibleCount === 1
                  ? 'text-[#1A6D30]'
                  : 'text-[#4B5563]'
            }`}
          >
            {liveStatus.possibleCount === 0
              ? 'No open spots'
              : liveStatus.possibleCount === 1
                ? '1 spot left!'
                : `${liveStatus.possibleCount} spots`}
          </p>
        )}
      </div>
    </div>
  );
};
