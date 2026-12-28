import React from 'react';
import { Check, Trash2, X } from 'lucide-react';
import {
  CellMeta,
  checkRelationalPredicate,
  checkUnaryPredicate,
} from '../game/solver';
import {
  CaseDef,
  CellCoord,
  FurnitureType,
  Placements,
  SuspectDef,
} from '../game/types';
import { PolaroidToken } from './SuspectAvatar';

const FURN_LABEL: Record<FurnitureType, string> = {
  bed: 'bed',
  chair: 'chair',
  car: 'car',
  rug: 'rug',
  table: 'table',
  bookshelf: 'bookshelf',
  plant: 'plant',
  lounger: 'lounger',
  tree: 'tree',
  fountain: 'fountain',
  umbrella: 'umbrella',
  bench: 'bench',
};

interface TilePickerModalProps {
  open: boolean;
  cell: CellCoord | null;
  caseDef: CaseDef;
  boardMeta: CellMeta[][];
  placements: Placements;
  isMarkedX: boolean;
  onPlaceSuspect: (suspectId: string, row: number, col: number) => void;
  onRemoveSuspect: (suspectId: string) => void;
  onToggleX: (row: number, col: number) => void;
  onClose: () => void;
}

function getMismatchReasonForCell(
  suspect: SuspectDef,
  caseDef: CaseDef,
  boardMeta: CellMeta[][],
  cell: CellCoord,
  placements: Placements
): string | null {
  // Check row / col occupied by someone else
  for (const other of caseDef.suspects) {
    if (other.id === suspect.id) continue;
    const pos = placements[other.id];
    if (!pos) continue;
    if (pos.row === cell.row) return `Same row as ${other.name}`;
    if (pos.col === cell.col) return `Same col as ${other.name}`;
  }

  const getRoomName = (id: string) =>
    caseDef.rooms.find((r) => r.id === id)?.name ?? id;
  const getPersonName = (id: string) =>
    caseDef.suspects.find((s) => s.id === id)?.name ?? id;

  // Unary clue checks on this exact tile
  for (const p of suspect.predicates) {
    if (!checkUnaryPredicate(boardMeta, cell, p)) {
      if (p.kind === 'on_furniture') return `Needs the ${FURN_LABEL[p.furniture]}`;
      if (p.kind === 'in_room') return `Must be in ${getRoomName(p.roomId)}`;
      if (p.kind === 'not_in_room') return `Not in ${getRoomName(p.roomId)}`;
      if (p.kind === 'next_to_furniture') return `Next to ${FURN_LABEL[p.furniture]}`;
      if (p.kind === 'not_next_to_furniture') return `Away from ${FURN_LABEL[p.furniture]}`;
      return 'Clue mismatch';
    }
  }

  // Relational checks against others already placed
  const hypothetical: Placements = { ...placements, [suspect.id]: cell };
  for (const p of suspect.predicates) {
    if (
      p.kind === 'relative_to' ||
      p.kind === 'next_to_person' ||
      p.kind === 'same_room_as' ||
      p.kind === 'alone_in_room' ||
      p.kind === 'victim'
    ) {
      if (
        !checkRelationalPredicate(
          boardMeta,
          suspect.id,
          hypothetical,
          p,
          caseDef.suspects.length
        )
      ) {
        if (p.kind === 'relative_to') {
          const dir =
            p.dir === 'right'
              ? 'right of'
              : p.dir === 'left'
                ? 'left of'
                : p.dir === 'above'
                  ? 'above'
                  : 'below';
          return `Must be ${dir} ${getPersonName(p.targetId)}`;
        }
        if (p.kind === 'next_to_person') return `Beside ${getPersonName(p.targetId)}`;
        if (p.kind === 'alone_in_room') return 'Must be alone in room';
        if (p.kind === 'victim') return 'Too many people in room';
        return 'Clue mismatch';
      }
    }
  }

  // Also ensure placing here doesn't directly break an already-placed suspect's clue
  for (const other of caseDef.suspects) {
    if (other.id === suspect.id || !placements[other.id]) continue;
    for (const p of other.predicates) {
      if (
        p.kind === 'relative_to' ||
        p.kind === 'next_to_person' ||
        p.kind === 'same_room_as' ||
        p.kind === 'alone_in_room' ||
        p.kind === 'victim'
      ) {
        if (
          !checkRelationalPredicate(
            boardMeta,
            other.id,
            hypothetical,
            p,
            caseDef.suspects.length
          )
        ) {
          return `Breaks ${other.name}'s clue`;
        }
      }
    }
  }

  return null;
}

export const TilePickerModal: React.FC<TilePickerModalProps> = ({
  open,
  cell,
  caseDef,
  boardMeta,
  placements,
  isMarkedX,
  onPlaceSuspect,
  onRemoveSuspect,
  onToggleX,
  onClose,
}) => {
  if (!open || !cell) return null;

  const meta = boardMeta[cell.row]?.[cell.col];
  if (!meta) return null;

  const roomName = caseDef.rooms.find((r) => r.id === meta.roomId)?.name ?? 'Room';
  const occupant = caseDef.suspects.find((s) => {
    const pos = placements[s.id];
    return pos && pos.row === cell.row && pos.col === cell.col;
  });

  const matching: { suspect: SuspectDef; alreadyPlaced: boolean }[] = [];
  const nonMatching: { suspect: SuspectDef; reason: string; alreadyPlaced: boolean }[] = [];

  for (const s of caseDef.suspects) {
    if (occupant && s.id === occupant.id) continue;
    const reason = getMismatchReasonForCell(s, caseDef, boardMeta, cell, placements);
    const alreadyPlaced = Boolean(placements[s.id]);
    if (!reason) {
      matching.push({ suspect: s, alreadyPlaced });
    } else {
      nonMatching.push({ suspect: s, reason, alreadyPlaced });
    }
  }

  // Sort unplaced matching suspects first
  matching.sort((a, b) => Number(a.alreadyPlaced) - Number(b.alreadyPlaced));

  const furnSummary =
    meta.furniture.length > 0
      ? `On ${meta.furniture.map((f) => FURN_LABEL[f]).join(', ')}`
      : 'Open floor';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 pt-[env(safe-area-inset-top)] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose suspect for this tile"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[440px] max-h-[85dvh] flex flex-col bg-[#F7F9FC] rounded-t-[16px] sm:rounded-[14px] border-t-[3px] sm:border-[3px] border-[#181B20] tactile-board overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#181B20] truncate">
              Row {cell.row + 1}, Col {cell.col + 1} · {roomName}
            </h3>
            <p className="text-xs text-slate-500">{furnSummary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tile menu"
            className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3.5 space-y-4">
          {/* Currently on this tile */}
          {occupant && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-[10px] bg-white border-2 border-[#1D4480]">
              <div className="flex items-center gap-2.5 min-w-0">
                <PolaroidToken
                  name={occupant.name}
                  gender={occupant.gender}
                  avatar={occupant.avatar}
                  size="sm"
                  isVictim={occupant.isVictim}
                  className="w-11 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1D4480]">Currently here</p>
                  <p className="text-sm font-bold text-[#181B20] truncate">{occupant.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onRemoveSuspect(occupant.id);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-[8px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#9E2424] border border-[#FECACA] text-xs font-bold flex items-center gap-1 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          )}

          {/* Matching suspects */}
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1A6D30] mb-2">
              Can be placed here ({matching.length})
            </p>
            {matching.length === 0 ? (
              <div className="p-3 rounded-[10px] bg-white border border-slate-200 text-xs text-slate-600">
                No suspect fits all rules on this tile right now. You can mark it with <strong>×</strong>.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {matching.map(({ suspect, alreadyPlaced }) => (
                  <button
                    key={suspect.id}
                    type="button"
                    onClick={() => {
                      onPlaceSuspect(suspect.id, cell.row, cell.col);
                      onClose();
                    }}
                    style={{ backgroundColor: suspect.cardColor }}
                    className="flex items-center gap-2 p-2 rounded-[10px] border-2 border-[#232730] hover:border-[#1D4480] tactile-card text-left transition-transform active:translate-y-[1px]"
                  >
                    <PolaroidToken
                      name={suspect.name}
                      gender={suspect.gender}
                      avatar={suspect.avatar}
                      size="sm"
                      isVictim={suspect.isVictim}
                      className="w-11 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block font-display font-extrabold text-sm text-[#181B20] truncate">
                        {suspect.name}
                      </span>
                      <span className="flex items-center gap-0.5 text-[10.5px] font-bold text-[#1A6D30]">
                        <Check className="w-3 h-3 stroke-[3]" />
                        {alreadyPlaced ? 'Move here' : 'Fits clue'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Non-matching suspects (shows why they don't fit, still tappable to test if wanted) */}
          {nonMatching.length > 0 && (
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Doesn&apos;t match ({nonMatching.length})
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {nonMatching.map(({ suspect, reason }) => (
                  <button
                    key={suspect.id}
                    type="button"
                    onClick={() => {
                      onPlaceSuspect(suspect.id, cell.row, cell.col);
                      onClose();
                    }}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[9px] bg-white border border-slate-200 hover:border-slate-400 text-left opacity-80 hover:opacity-100"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full border border-[#232730]/40 flex items-center justify-center text-[10px] font-extrabold text-[#181B20] shrink-0"
                        style={{ backgroundColor: suspect.cardColor }}
                      >
                        {suspect.name[0]}
                      </span>
                      <span className="text-xs font-bold text-[#181B20] truncate">
                        {suspect.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#9E2424] truncate">
                      {reason}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer quick X toggle */}
        <div className="px-3.5 py-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
          {!occupant && (
            <button
              type="button"
              onClick={() => {
                onToggleX(cell.row, cell.col);
                onClose();
              }}
              className="flex-1 py-2.5 px-3 rounded-[9px] border-2 border-[#232730]/80 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#181B20] flex items-center justify-center gap-1.5"
            >
              <X className="w-3.5 h-3.5 stroke-[2.8]" />
              {isMarkedX ? 'Remove × mark' : 'Mark × (empty)'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`${
              !occupant ? 'px-4' : 'w-full'
            } py-2.5 rounded-[9px] bg-[#1D4480] text-white text-xs font-display font-bold border-2 border-[#11274E]`}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
