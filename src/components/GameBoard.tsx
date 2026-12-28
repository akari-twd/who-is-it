import React, { useMemo, useState } from 'react';
import { buildBoardIndex, getGridDims } from '../game/solver';
import { CaseDef, CellCoord, FloorStyle, GamePhase, Placements, SuspectDef } from '../game/types';
import { FurnitureSvg } from './FurnitureSvg';
import { PolaroidToken } from './SuspectAvatar';
import { useCanDrag } from '../hooks/useCanDrag';

const FLOOR_CLASS: Record<FloorStyle, string> = {
  'wood-warm': 'floor-wood-warm',
  'tile-kitchen': 'floor-tile-kitchen',
  concrete: 'floor-concrete',
  'wood-cool': 'floor-wood-cool',
  parquet: 'floor-parquet',
  sage: 'floor-sage',
  stone: 'floor-stone',
  walnut: 'floor-walnut',
  marble: 'floor-marble',
  deck: 'floor-deck',
  'carpet-crimson': 'floor-carpet-crimson',
  clinic: 'floor-clinic',
  pool: 'floor-pool',
  grass: 'floor-grass',
  sand: 'floor-sand',
  terracotta: 'floor-terracotta',
};

interface GameBoardProps {
  caseDef: CaseDef;
  placements: Placements;
  xMarks: ReadonlySet<string>;
  selectedSuspectId: string | null;
  markMode: boolean;
  phase: GamePhase;
  rowConflicts: number[];
  colConflicts: number[];
  failedSuspectIds: string[];
  hintCell: CellCoord | null;
  blockedShakeCell: string | null;
  murdererId: string | null;
  assistMode: boolean;
  activeAssistSuspectId: string | null;
  showCoords?: boolean;
  onCellClick: (row: number, col: number) => void;
  onCellRightClick: (row: number, col: number) => void;
  onDropSuspect: (suspectId: string, row: number, col: number) => void;
  onDragStartSuspect: (suspectId: string) => void;
  onAccuseSuspect: (suspectId: string) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  caseDef,
  placements,
  xMarks,
  selectedSuspectId,
  markMode,
  phase,
  rowConflicts,
  colConflicts,
  failedSuspectIds,
  hintCell,
  blockedShakeCell,
  murdererId,
  assistMode,
  activeAssistSuspectId,
  showCoords = true,
  onCellClick,
  onCellRightClick,
  onDropSuspect,
  onDragStartSuspect,
  onAccuseSuspect,
}) => {
  const canDrag = useCanDrag();
  const { rows, cols } = getGridDims(caseDef);
  const maxDim = Math.max(rows, cols);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [hoverCell, setHoverCell] = useState<CellCoord | null>(null);

  const boardMeta = useMemo(() => buildBoardIndex(caseDef), [caseDef]);

  const roomMap = useMemo(() => {
    const map = new Map(caseDef.rooms.map((r) => [r.id, r]));
    return map;
  }, [caseDef.rooms]);

  const rugSet = useMemo(() => {
    const set = new Set<string>();
    for (const [r, c] of caseDef.rugCells ?? []) {
      set.add(`${r},${c}`);
    }
    return set;
  }, [caseDef.rugCells]);

  const suspectAtCell = useMemo(() => {
    const map = new Map<string, SuspectDef>();
    for (const s of caseDef.suspects) {
      const coord = placements[s.id];
      if (coord) {
        map.set(`${coord.row},${coord.col}`, s);
      }
    }
    return map;
  }, [caseDef.suspects, placements]);

  const victimRoomId = useMemo(() => {
    const victim = caseDef.suspects.find((s) => s.isVictim);
    if (!victim) return null;
    const coord = placements[victim.id];
    if (!coord) return null;
    return caseDef.roomGrid[coord.row][coord.col];
  }, [caseDef, placements]);

  const rowConflictSet = useMemo(() => new Set(rowConflicts), [rowConflicts]);
  const colConflictSet = useMemo(() => new Set(colConflicts), [colConflicts]);
  const failedSet = useMemo(() => new Set(failedSuspectIds), [failedSuspectIds]);

  const isShowingAssist =
    phase === 'PLAYING' && assistMode && Boolean(activeAssistSuspectId) && !markMode;

  const takenRowsByOthers = useMemo(() => {
    const set = new Set<number>();
    for (const [id, coord] of Object.entries(placements)) {
      if (id !== activeAssistSuspectId) set.add(coord.row);
    }
    return set;
  }, [placements, activeAssistSuspectId]);

  const takenColsByOthers = useMemo(() => {
    const set = new Set<number>();
    for (const [id, coord] of Object.entries(placements)) {
      if (id !== activeAssistSuspectId) set.add(coord.col);
    }
    return set;
  }, [placements, activeAssistSuspectId]);

  const roomCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const coord of Object.values(placements)) {
      const rId = caseDef.roomGrid[coord.row][coord.col];
      counts[rId] = (counts[rId] ?? 0) + 1;
    }
    return counts;
  }, [caseDef.roomGrid, placements]);

  const gridTemplate = {
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
  };

  return (
    <div className="relative w-full max-w-[560px] mx-auto select-none touch-pan-y">
      {/* Subtle coordinate ruler along top & left for crisp logic reference */}
      {showCoords && (
        <div className="flex items-center pl-4 sm:pl-5 mb-0.5 sm:mb-1">
          <div className="grid w-full text-center" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }, (_, c) => {
              const taken = isShowingAssist && takenColsByOthers.has(c);
              return (
                <span
                  key={c}
                  className={`font-mono-num text-[9.5px] sm:text-[11px] font-semibold transition-colors ${
                    taken
                      ? 'text-slate-300 line-through'
                      : hoverCell?.col === c
                        ? 'text-[#181B20]'
                        : 'text-slate-400'
                  }`}
                >
                  {c + 1}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-stretch">
        {/* Left row numbers */}
        {showCoords && (
          <div
            className="grid w-4 sm:w-5 pr-1 sm:pr-1.5 items-center text-right"
            style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: rows }, (_, r) => {
              const taken = isShowingAssist && takenRowsByOthers.has(r);
              return (
                <span
                  key={r}
                  className={`font-mono-num text-[9.5px] sm:text-[11px] font-semibold transition-colors ${
                    taken
                      ? 'text-slate-300 line-through'
                      : hoverCell?.row === r
                        ? 'text-[#181B20]'
                        : 'text-slate-400'
                  }`}
                >
                  {r + 1}
                </span>
              );
            })}
          </div>
        )}

        {/* Main architectural floorplan frame (true square cells even on 6×7 or 6×8!) */}
        <div
          className="relative flex-1 border-[4px] border-[#181B20] bg-[#181B20] tactile-board overflow-hidden"
          style={{ aspectRatio: `${cols} / ${rows}` }}
          onMouseLeave={() => setHoverCell(null)}
        >
          {/* LAYER 1: Floor tiles, rug geometry, and room walls */}
          <div className="absolute inset-0 grid" style={gridTemplate}>
            {Array.from({ length: rows * cols }, (_, idx) => {
              const r = Math.floor(idx / cols);
              const c = idx % cols;
              const roomId = caseDef.roomGrid[r][c];
              const room = roomMap.get(roomId);
              const floorClass = room ? FLOOR_CLASS[room.floor] : 'floor-wood-warm';

              const wallTop = r > 0 && caseDef.roomGrid[r - 1][c] !== roomId;
              const wallBottom = r < rows - 1 && caseDef.roomGrid[r + 1][c] !== roomId;
              const wallLeft = c > 0 && caseDef.roomGrid[r][c - 1] !== roomId;
              const wallRight = c < cols - 1 && caseDef.roomGrid[r][c + 1] !== roomId;

              const isRug = rugSet.has(`${r},${c}`);
              const rugTop = isRug && !rugSet.has(`${r - 1},${c}`);
              const rugBottom = isRug && !rugSet.has(`${r + 1},${c}`);
              const rugLeft = isRug && !rugSet.has(`${r},${c - 1}`);
              const rugRight = isRug && !rugSet.has(`${r},${c + 1}`);

              const isVictimRoomHighlight =
                (phase === 'ACCUSE' || phase === 'VICTORY') && victimRoomId === roomId;

              return (
                <div
                  key={`floor-${r}-${c}`}
                  className={`relative ${floorClass}`}
                  style={{
                    borderTop: wallTop ? '4px solid #181B20' : r > 0 ? '1px solid rgba(24,27,32,0.22)' : undefined,
                    borderBottom: wallBottom ? '2px solid #181B20' : undefined,
                    borderLeft: wallLeft ? '4px solid #181B20' : c > 0 ? '1px solid rgba(24,27,32,0.22)' : undefined,
                    borderRight: wallRight ? '2px solid #181B20' : undefined,
                  }}
                >
                  {/* Woven blue rug layer */}
                  {isRug && (
                    <div
                      className="absolute inset-0 bg-[#5269A8]/90 pointer-events-none"
                      style={{
                        borderTop: rugTop ? '3px solid #D9E2F5' : undefined,
                        borderBottom: rugBottom ? '3px solid #D9E2F5' : undefined,
                        borderLeft: rugLeft ? '3px solid #D9E2F5' : undefined,
                        borderRight: rugRight ? '3px solid #D9E2F5' : undefined,
                        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.2)',
                      }}
                    />
                  )}

                  {/* Subtle spotlight tint on victim's room during Accuse / Victory */}
                  {isVictimRoomHighlight && (
                    <div className="absolute inset-0 bg-amber-300/25 pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>

          {/* LAYER 2: Multi-cell and single-cell illustrated furniture */}
          <div className="absolute inset-0 grid pointer-events-none" style={gridTemplate}>
            {caseDef.furniture.map((item) => (
              <div
                key={item.id}
                style={{
                  gridRow: `${item.row + 1} / span ${item.rowSpan ?? 1}`,
                  gridColumn: `${item.col + 1} / span ${item.colSpan ?? 1}`,
                }}
                className="relative flex items-center justify-center p-[2px]"
              >
                <FurnitureSvg type={item.type} orientation={item.orientation} />
              </div>
            ))}
          </div>

          {/* LAYER 3: Room name labels with live occupancy count */}
          <div className="absolute inset-0 grid pointer-events-none z-10" style={gridTemplate}>
            {caseDef.rooms.map((room) => {
              if (!room.labelCell) return null;
              const [r, c] = room.labelCell;
              const count = roomCounts[room.id] ?? 0;
              const isVictimRm = victimRoomId === room.id;
              return (
                <div
                  key={`label-${room.id}`}
                  style={{ gridRow: r + 1, gridColumn: c + 1 }}
                  className={`flex justify-center px-1 ${
                    room.labelAlign === 'top'
                      ? 'items-start pt-1'
                      : room.labelAlign === 'center'
                        ? 'items-center'
                        : 'items-end pb-1'
                  }`}
                >
                  <span
                    className={`font-display font-bold tracking-tight text-white room-label-stroke whitespace-nowrap leading-none ${
                      maxDim >= 9
                        ? 'text-[8px] sm:text-[10.5px]'
                        : maxDim === 8
                          ? 'text-[9.5px] sm:text-[11.5px]'
                          : maxDim === 7
                            ? 'text-[10.5px] sm:text-[12.5px]'
                            : 'text-[11.5px] sm:text-[14px]'
                    }`}
                  >
                    {room.name}
                    {count > 0 ? ` (${count})` : ''}
                    {phase === 'ACCUSE' && isVictimRm ? ' ★' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          {/* LAYER 4: Interactive cells, X-marks, hover guides, and placed suspect Polaroids */}
          <div className="absolute inset-0 grid z-20 touch-pan-y" style={gridTemplate}>
            {Array.from({ length: rows * cols }, (_, idx) => {
              const r = Math.floor(idx / cols);
              const c = idx % cols;
              const key = `${r},${c}`;
              const meta = boardMeta[r][c];
              const occupant = suspectAtCell.get(key);
              const isMarkedX = xMarks.has(key) && !occupant;
              const isDragOver = dragOverKey === key;
              const isRowColGuide =
                phase === 'PLAYING' &&
                !meta.blocked &&
                hoverCell &&
                (hoverCell.row === r || hoverCell.col === c) &&
                !(hoverCell.row === r && hoverCell.col === c);

              const hasConflict =
                rowConflictSet.has(r) ||
                colConflictSet.has(c) ||
                (occupant ? failedSet.has(occupant.id) : false);

              const isHintTarget = hintCell?.row === r && hintCell?.col === c;
              const isShaking = blockedShakeCell === key;

              const canAccuseThis =
                phase === 'ACCUSE' && occupant && !occupant.isVictim;
              const isRevealedMurderer =
                phase === 'VICTORY' && occupant && occupant.id === murdererId;

              return (
                <div
                  key={`cell-${r}-${c}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Row ${r + 1}, Column ${c + 1}, ${roomMap.get(meta.roomId)?.name ?? ''}${
                    occupant ? `, occupied by ${occupant.name}` : meta.blocked ? ', blocked obstacle' : ''
                  }`}
                  onMouseEnter={() => setHoverCell({ row: r, col: c })}
                  onClick={() => {
                    if (phase === 'ACCUSE' && occupant && !occupant.isVictim) {
                      onAccuseSuspect(occupant.id);
                      return;
                    }
                    if (phase === 'PLAYING') {
                      onCellClick(r, c);
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (phase === 'PLAYING') {
                      onCellRightClick(r, c);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (phase === 'ACCUSE' && occupant && !occupant.isVictim) {
                        onAccuseSuspect(occupant.id);
                      } else if (phase === 'PLAYING') {
                        onCellClick(r, c);
                      }
                    }
                  }}
                  onDragOver={(e) => {
                    if (phase !== 'PLAYING') return;
                    e.preventDefault();
                    if (dragOverKey !== key) setDragOverKey(key);
                  }}
                  onDragLeave={() => {
                    if (dragOverKey === key) setDragOverKey(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverKey(null);
                    if (phase !== 'PLAYING') return;
                    const sId = e.dataTransfer.getData('text/plain');
                    if (sId) {
                      onDropSuspect(sId, r, c);
                    }
                  }}
                  className={`relative flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 transition-colors duration-100 ${
                    isShaking ? 'animate-shake bg-red-500/35' : ''
                  } ${
                    phase === 'PLAYING'
                      ? meta.blocked
                        ? 'cursor-not-allowed'
                        : markMode
                          ? 'cursor-crosshair'
                          : selectedSuspectId || occupant
                            ? 'cursor-pointer'
                            : 'cursor-default'
                      : canAccuseThis
                        ? 'cursor-pointer'
                        : 'cursor-default'
                  }`}
                >
                  {/* Subtle row/col alignment guide on hover */}
                  {isRowColGuide && !isDragOver && !hasConflict && (
                    <div className="absolute inset-0 bg-white/15 pointer-events-none" />
                  )}

                  {/* Active valid hover or drag-over outline (subtle, no green glow) */}
                  {phase === 'PLAYING' &&
                    ((isDragOver && !meta.blocked) ||
                      (!isDragOver &&
                        !markMode &&
                        selectedSuspectId &&
                        hoverCell?.row === r &&
                        hoverCell?.col === c &&
                        !meta.blocked)) && (
                      <div className="absolute inset-[2px] rounded-[4px] border-[2.5px] border-[#1D4480] bg-[#1D4480]/15 pointer-events-none z-10" />
                    )}

                  {/* Drag-over on blocked furniture warning */}
                  {phase === 'PLAYING' && isDragOver && meta.blocked && (
                    <div className="absolute inset-[2px] rounded-[4px] border-[3px] border-red-600 bg-red-500/35 pointer-events-none z-10" />
                  )}

                  {/* Validation conflict highlight */}
                  {hasConflict && phase === 'PLAYING' && (
                    <div className="absolute inset-[2px] rounded-[4px] border-[2.5px] border-red-600 bg-red-500/20 pointer-events-none z-10" />
                  )}

                  {/* Hint spotlight highlight */}
                  {isHintTarget && phase === 'PLAYING' && (
                    <div className="absolute inset-[2px] rounded-[4px] border-[3px] border-amber-400 bg-amber-300/35 pointer-events-none z-10 animate-pop-in" />
                  )}

                  {/* Pencil X-Mark */}
                  {isMarkedX && (
                    <svg
                      viewBox="0 0 40 40"
                      className="w-7 h-7 sm:w-8 sm:h-8 text-[#1C2029]/70 pointer-events-none animate-pop-in"
                      aria-hidden="true"
                    >
                      <path
                        d="M10 10L30 30M30 10L10 30"
                        stroke="currentColor"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}

                  {/* Placed Suspect Polaroid Token */}
                  {occupant && (
                    <div
                      draggable={canDrag && phase === 'PLAYING'}
                      onDragStart={(e) => {
                        if (!canDrag || phase !== 'PLAYING') return;
                        e.dataTransfer.setData('text/plain', occupant.id);
                        e.dataTransfer.effectAllowed = 'move';
                        onDragStartSuspect(occupant.id);
                      }}
                      className={`relative z-20 flex items-center justify-center w-full h-full touch-pan-y animate-pop-in transition-transform duration-150 ${
                        phase === 'PLAYING' && selectedSuspectId === occupant.id
                          ? 'scale-105'
                          : canAccuseThis
                            ? 'hover:scale-105'
                            : ''
                      }`}
                    >
                      <PolaroidToken
                        name={occupant.name}
                        gender={occupant.gender}
                        avatar={occupant.avatar}
                        size={maxDim >= 9 ? 'board-tiny' : maxDim >= 7 ? 'board-compact' : 'board'}
                        isVictim={occupant.isVictim}
                        className={
                          selectedSuspectId === occupant.id && phase === 'PLAYING'
                            ? 'ring-[3px] ring-[#2563EB]'
                            : canAccuseThis
                              ? 'ring-[3px] ring-amber-400 hover:ring-red-500'
                              : isRevealedMurderer
                                ? 'ring-[3px] ring-red-600'
                                : ''
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
