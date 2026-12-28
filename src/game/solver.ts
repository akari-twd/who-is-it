import {
  BLOCKING_FURNITURE,
  CaseDef,
  CellCoord,
  CluePredicate,
  FurnitureType,
  Placements,
  SuspectDef,
} from './types';

export interface CellMeta {
  row: number;
  col: number;
  roomId: string;
  furniture: FurnitureType[];
  blocked: boolean;
}

export function getGridDims(caseDef: CaseDef): { rows: number; cols: number } {
  return {
    rows: caseDef.gridSize,
    cols: caseDef.gridCols ?? caseDef.gridSize,
  };
}

export function buildBoardIndex(caseDef: CaseDef): CellMeta[][] {
  const { rows, cols } = getGridDims(caseDef);
  const grid: CellMeta[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      roomId: caseDef.roomGrid[r][c],
      furniture: [],
      blocked: false,
    }))
  );

  if (caseDef.rugCells) {
    for (const [r, c] of caseDef.rugCells) {
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        if (!grid[r][c].furniture.includes('rug')) {
          grid[r][c].furniture.push('rug');
        }
      }
    }
  }

  for (const item of caseDef.furniture) {
    const rSpan = item.rowSpan ?? 1;
    const cSpan = item.colSpan ?? 1;
    for (let dr = 0; dr < rSpan; dr++) {
      for (let dc = 0; dc < cSpan; dc++) {
        const r = item.row + dr;
        const c = item.col + dc;
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          if (!grid[r][c].furniture.includes(item.type)) {
            grid[r][c].furniture.push(item.type);
          }
          if (BLOCKING_FURNITURE.has(item.type)) {
            grid[r][c].blocked = true;
          }
        }
      }
    }
  }

  return grid;
}

export function isAdjacentToFurniture(
  board: CellMeta[][],
  row: number,
  col: number,
  furniture: FurnitureType
): boolean {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of dirs) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      if (board[nr][nc].furniture.includes(furniture)) {
        return true;
      }
    }
  }
  return false;
}

export function checkUnaryPredicate(
  board: CellMeta[][],
  cell: CellCoord,
  pred: CluePredicate
): boolean {
  const meta = board[cell.row][cell.col];
  switch (pred.kind) {
    case 'on_furniture':
      return meta.furniture.includes(pred.furniture);
    case 'not_on_furniture':
      return !meta.furniture.includes(pred.furniture);
    case 'in_room':
      return meta.roomId === pred.roomId;
    case 'not_in_room':
      return meta.roomId !== pred.roomId;
    case 'next_to_furniture':
      return isAdjacentToFurniture(board, cell.row, cell.col, pred.furniture);
    case 'not_next_to_furniture':
      return !isAdjacentToFurniture(board, cell.row, cell.col, pred.furniture);
    default:
      return true;
  }
}

export function checkRelationalPredicate(
  board: CellMeta[][],
  suspectId: string,
  placements: Placements,
  pred: CluePredicate,
  totalSuspects: number
): boolean {
  const me = placements[suspectId];
  if (!me) return true;

  switch (pred.kind) {
    case 'relative_to': {
      const target = placements[pred.targetId];
      if (!target) return true;
      if (pred.dir === 'right') return me.col > target.col;
      if (pred.dir === 'left') return me.col < target.col;
      if (pred.dir === 'above') return me.row < target.row;
      if (pred.dir === 'below') return me.row > target.row;
      return true;
    }
    case 'next_to_person': {
      const target = placements[pred.targetId];
      if (!target) return true;
      const dist = Math.abs(me.row - target.row) + Math.abs(me.col - target.col);
      return dist === 1;
    }
    case 'same_room_as': {
      const target = placements[pred.targetId];
      if (!target) return true;
      return board[me.row][me.col].roomId === board[target.row][target.col].roomId;
    }
    case 'alone_in_room': {
      const myRoom = board[me.row][me.col].roomId;
      let count = 0;
      for (const coord of Object.values(placements)) {
        if (board[coord.row][coord.col].roomId === myRoom) {
          count++;
        }
      }
      return count === 1;
    }
    case 'victim': {
      const placedCount = Object.keys(placements).length;
      const myRoom = board[me.row][me.col].roomId;
      let count = 0;
      for (const coord of Object.values(placements)) {
        if (board[coord.row][coord.col].roomId === myRoom) {
          count++;
        }
      }
      if (placedCount < totalSuspects) {
        return count <= 2;
      }
      return count === 2;
    }
    default:
      return true;
  }
}

export function solveCase(
  caseDef: CaseDef,
  maxSolutions = 2,
  maxNodes = Infinity
): Placements[] {
  const board = buildBoardIndex(caseDef);
  const { rows, cols } = getGridDims(caseDef);
  const suspects = caseDef.suspects;

  // Precompute valid unary candidate cells for each suspect
  const candidatesBySuspect: Map<string, CellCoord[]> = new Map();
  for (const s of suspects) {
    const cells: CellCoord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].blocked) continue;
        let ok = true;
        for (const p of s.predicates) {
          if (!checkUnaryPredicate(board, { row: r, col: c }, p)) {
            ok = false;
            break;
          }
        }
        if (ok) cells.push({ row: r, col: c });
      }
    }
    candidatesBySuspect.set(s.id, cells);
  }

  // Sort suspects by fewest candidates (MRV heuristic) for ultra-fast solving
  const ordered = [...suspects].sort(
    (a, b) =>
      (candidatesBySuspect.get(a.id)?.length ?? 0) -
      (candidatesBySuspect.get(b.id)?.length ?? 0)
  );

  const usedRow = new Array<boolean>(rows).fill(false);
  const usedCol = new Array<boolean>(cols).fill(false);
  const current: Placements = {};
  const solutions: Placements[] = [];
  let nodes = 0;
  let aborted = false;

  function checkPartialConsistency(): boolean {
    const placedIds = Object.keys(current);
    for (const id of placedIds) {
      const s = suspects.find((x) => x.id === id)!;
      for (const pred of s.predicates) {
        if (
          pred.kind === 'relative_to' ||
          pred.kind === 'next_to_person' ||
          pred.kind === 'same_room_as' ||
          pred.kind === 'alone_in_room' ||
          pred.kind === 'victim'
        ) {
          if (!checkRelationalPredicate(board, id, current, pred, suspects.length)) {
            return false;
          }
        }
      }
    }
    return true;
  }

  function backtrack(idx: number) {
    if (aborted || solutions.length >= maxSolutions) return;
    nodes++;
    if (nodes > maxNodes) {
      aborted = true;
      return;
    }
    if (idx === ordered.length) {
      if (checkPartialConsistency()) {
        solutions.push({ ...current });
      }
      return;
    }

    const s = ordered[idx];
    const cands = candidatesBySuspect.get(s.id) ?? [];
    for (const cell of cands) {
      if (usedRow[cell.row] || usedCol[cell.col]) continue;
      usedRow[cell.row] = true;
      usedCol[cell.col] = true;
      current[s.id] = cell;

      if (checkPartialConsistency()) {
        backtrack(idx + 1);
      }

      delete current[s.id];
      usedRow[cell.row] = false;
      usedCol[cell.col] = false;
      if (aborted || solutions.length >= maxSolutions) return;
    }
  }

  backtrack(0);
  return solutions;
}

export function getMurdererFromPlacements(
  caseDef: CaseDef,
  placements: Placements
): string | null {
  const victim = caseDef.suspects.find((s) => s.isVictim);
  if (!victim || !placements[victim.id]) return null;
  const vCoord = placements[victim.id];
  const vRoom = caseDef.roomGrid[vCoord.row][vCoord.col];
  const companions: string[] = [];
  for (const s of caseDef.suspects) {
    if (s.id === victim.id) continue;
    const coord = placements[s.id];
    if (coord && caseDef.roomGrid[coord.row][coord.col] === vRoom) {
      companions.push(s.id);
    }
  }
  return companions.length === 1 ? companions[0] : null;
}

export interface ValidationResult {
  isComplete: boolean;
  isValid: boolean;
  rowConflicts: number[];
  colConflicts: number[];
  blockedSuspectIds: string[];
  failedClueSuspectIds: string[];
  murdererId: string | null;
  summaryMessage: string;
}

export function validatePlacements(
  caseDef: CaseDef,
  placements: Placements
): ValidationResult {
  const board = buildBoardIndex(caseDef);
  const placedCount = Object.keys(placements).length;
  const isComplete = placedCount === caseDef.suspects.length;

  const rowCounts: Record<number, string[]> = {};
  const colCounts: Record<number, string[]> = {};
  const blockedSuspectIds: string[] = [];

  for (const [id, coord] of Object.entries(placements)) {
    (rowCounts[coord.row] ??= []).push(id);
    (colCounts[coord.col] ??= []).push(id);
    if (board[coord.row][coord.col].blocked) {
      blockedSuspectIds.push(id);
    }
  }

  const rowConflicts = Object.entries(rowCounts)
    .filter(([, ids]) => ids.length > 1)
    .map(([r]) => Number(r));

  const colConflicts = Object.entries(colCounts)
    .filter(([, ids]) => ids.length > 1)
    .map(([c]) => Number(c));

  const failedClueSuspectIds: string[] = [];
  for (const s of caseDef.suspects) {
    const coord = placements[s.id];
    if (!coord) continue;
    let ok = true;
    for (const p of s.predicates) {
      if (!checkUnaryPredicate(board, coord, p)) {
        ok = false;
        break;
      }
      if (isComplete && !checkRelationalPredicate(board, s.id, placements, p, caseDef.suspects.length)) {
        ok = false;
        break;
      }
    }
    if (!ok) failedClueSuspectIds.push(s.id);
  }

  const isValid =
    isComplete &&
    rowConflicts.length === 0 &&
    colConflicts.length === 0 &&
    blockedSuspectIds.length === 0 &&
    failedClueSuspectIds.length === 0;

  const murdererId = isValid ? getMurdererFromPlacements(caseDef, placements) : null;

  let summaryMessage = '';
  if (!isComplete) {
    const remaining = caseDef.suspects.length - placedCount;
    summaryMessage = `Place ${remaining} more ${remaining === 1 ? 'person' : 'people'} on the floorplan before checking.`;
  } else if (rowConflicts.length > 0 || colConflicts.length > 0) {
    summaryMessage = 'Rule broken: only one person is allowed per row and column.';
  } else if (blockedSuspectIds.length > 0) {
    summaryMessage = 'Rule broken: nobody can stand on tables, shelves, plants, trees, fountains, or umbrellas.';
  } else if (failedClueSuspectIds.length > 0) {
    const names = failedClueSuspectIds
      .map((id) => caseDef.suspects.find((s) => s.id === id)?.name)
      .filter(Boolean);
    summaryMessage = `Clue mismatch for ${names.join(', ')}. Double-check their clues!`;
  } else {
    summaryMessage = 'Every suspect is in place! Now identify the murderer.';
  }

  return {
    isComplete,
    isValid,
    rowConflicts,
    colConflicts,
    blockedSuspectIds,
    failedClueSuspectIds,
    murdererId,
    summaryMessage,
  };
}

export interface HintSuggestion {
  type: 'fix_wrong' | 'deduce_next';
  suspectId: string;
  targetCell: CellCoord;
  message: string;
}

const FURNITURE_LABEL: Record<FurnitureType, string> = {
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

/**
 * Returns every unblocked cell that satisfies a suspect's clue right now
 * given the other suspects already placed on the board.
 */
export function getValidCellsForSuspect(
  caseDef: CaseDef,
  board: CellMeta[][],
  suspect: SuspectDef,
  placements: Placements
): CellCoord[] {
  const { rows, cols } = getGridDims(caseDef);
  const takenRows = new Set<number>();
  const takenCols = new Set<number>();

  for (const [id, coord] of Object.entries(placements)) {
    if (id === suspect.id) continue;
    takenRows.add(coord.row);
    takenCols.add(coord.col);
  }

  const othersPlaced: Placements = {};
  for (const [id, coord] of Object.entries(placements)) {
    if (id !== suspect.id) othersPlaced[id] = coord;
  }

  const results: CellCoord[] = [];
  for (let r = 0; r < rows; r++) {
    if (takenRows.has(r)) continue;
    for (let c = 0; c < cols; c++) {
      if (takenCols.has(c) || board[r][c].blocked) continue;
      const cell: CellCoord = { row: r, col: c };

      // Check unary clue conditions (furniture, room, adjacency)
      let ok = true;
      for (const p of suspect.predicates) {
        if (!checkUnaryPredicate(board, cell, p)) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;

      // Check live relational conditions against already-placed suspects
      const hypothetical: Placements = { ...othersPlaced, [suspect.id]: cell };
      for (const p of suspect.predicates) {
        if (
          p.kind === 'relative_to' ||
          p.kind === 'next_to_person' ||
          p.kind === 'same_room_as' ||
          p.kind === 'alone_in_room' ||
          p.kind === 'victim'
        ) {
          if (!checkRelationalPredicate(board, suspect.id, hypothetical, p, caseDef.suspects.length)) {
            ok = false;
            break;
          }
        }
      }
      if (!ok) continue;

      // Also check that placing this suspect here doesn't directly violate another placed suspect's relational clue
      for (const other of caseDef.suspects) {
        if (other.id === suspect.id || !othersPlaced[other.id]) continue;
        for (const p of other.predicates) {
          if (
            p.kind === 'relative_to' ||
            p.kind === 'next_to_person' ||
            p.kind === 'same_room_as' ||
            p.kind === 'alone_in_room' ||
            p.kind === 'victim'
          ) {
            if (!checkRelationalPredicate(board, other.id, hypothetical, p, caseDef.suspects.length)) {
              ok = false;
              break;
            }
          }
        }
        if (!ok) break;
      }

      if (ok) results.push(cell);
    }
  }

  return results;
}

export interface SuspectLiveStatus {
  state: 'unplaced' | 'ok' | 'issue';
  reason?: string;
  possibleCount: number;
}

export function getSuspectLiveStatus(
  caseDef: CaseDef,
  board: CellMeta[][],
  suspect: SuspectDef,
  placements: Placements
): SuspectLiveStatus {
  const placed = placements[suspect.id];
  const validCells = getValidCellsForSuspect(caseDef, board, suspect, placements);

  if (!placed) {
    return {
      state: 'unplaced',
      possibleCount: validCells.length,
    };
  }

  // Row / column conflict check
  for (const other of caseDef.suspects) {
    if (other.id === suspect.id) continue;
    const oCoord = placements[other.id];
    if (!oCoord) continue;
    if (oCoord.row === placed.row) {
      return { state: 'issue', reason: `Same row as ${other.name}`, possibleCount: validCells.length };
    }
    if (oCoord.col === placed.col) {
      return { state: 'issue', reason: `Same column as ${other.name}`, possibleCount: validCells.length };
    }
  }

  // Blocked check
  if (board[placed.row][placed.col].blocked) {
    return { state: 'issue', reason: 'Blocked furniture', possibleCount: validCells.length };
  }

  const getRoomName = (roomId: string) =>
    caseDef.rooms.find((r) => r.id === roomId)?.name ?? roomId;
  const getPersonName = (id: string) =>
    caseDef.suspects.find((s) => s.id === id)?.name ?? id;

  // Unary predicate explanation
  for (const p of suspect.predicates) {
    if (!checkUnaryPredicate(board, placed, p)) {
      if (p.kind === 'on_furniture') {
        return { state: 'issue', reason: `Needs the ${FURNITURE_LABEL[p.furniture]}`, possibleCount: validCells.length };
      }
      if (p.kind === 'in_room') {
        return { state: 'issue', reason: `Must be in ${getRoomName(p.roomId)}`, possibleCount: validCells.length };
      }
      if (p.kind === 'not_in_room') {
        return { state: 'issue', reason: `Cannot be in ${getRoomName(p.roomId)}`, possibleCount: validCells.length };
      }
      if (p.kind === 'next_to_furniture') {
        return { state: 'issue', reason: `Must be next to a ${FURNITURE_LABEL[p.furniture]}`, possibleCount: validCells.length };
      }
      return { state: 'issue', reason: 'Clue does not match spot', possibleCount: validCells.length };
    }
  }

  // Relational predicate explanation
  const total = caseDef.suspects.length;
  const allPlaced = Object.keys(placements).length === total;
  for (const p of suspect.predicates) {
    if (p.kind === 'relative_to' && !checkRelationalPredicate(board, suspect.id, placements, p, total)) {
      const targetName = getPersonName(p.targetId);
      const dirWord =
        p.dir === 'right' ? 'right of' : p.dir === 'left' ? 'left of' : p.dir === 'above' ? 'above' : 'below';
      return { state: 'issue', reason: `Must be ${dirWord} ${targetName}`, possibleCount: validCells.length };
    }
    if (p.kind === 'alone_in_room' && !checkRelationalPredicate(board, suspect.id, placements, p, total)) {
      return { state: 'issue', reason: 'Must be alone in the room', possibleCount: validCells.length };
    }
    if (p.kind === 'victim') {
      const myRoom = board[placed.row][placed.col].roomId;
      const roomCount = Object.values(placements).filter(
        (coord) => board[coord.row][coord.col].roomId === myRoom
      ).length;
      if (roomCount > 2) {
        return { state: 'issue', reason: 'Too many people in room', possibleCount: validCells.length };
      }
      if (allPlaced && roomCount !== 2) {
        return { state: 'issue', reason: 'Must share room with 1 killer', possibleCount: validCells.length };
      }
    }
  }

  return { state: 'ok', possibleCount: validCells.length };
}

function describeFirstClueReason(caseDef: CaseDef, suspect: SuspectDef): string {
  const parts: string[] = [];
  for (const p of suspect.predicates) {
    if (p.kind === 'on_furniture') parts.push(`on a ${FURNITURE_LABEL[p.furniture]}`);
    else if (p.kind === 'in_room') {
      const rm = caseDef.rooms.find((r) => r.id === p.roomId)?.name ?? p.roomId;
      parts.push(`in the ${rm}`);
    } else if (p.kind === 'next_to_furniture') parts.push(`next to a ${FURNITURE_LABEL[p.furniture]}`);
    else if (p.kind === 'alone_in_room') parts.push('alone in a room');
    else if (p.kind === 'relative_to') {
      const target = caseDef.suspects.find((s) => s.id === p.targetId)?.name ?? p.targetId;
      parts.push(`${p.dir} ${target}`);
    } else if (p.kind === 'victim') {
      parts.push('sharing a room with only 1 suspect');
    }
  }
  return parts.length > 0 ? parts.join(', ') : 'matching the clue';
}

export function computeLogicalHint(
  caseDef: CaseDef,
  placements: Placements,
  solution: Placements
): HintSuggestion | null {
  const board = buildBoardIndex(caseDef);

  // 1. Check if any currently placed suspect is in the wrong square
  for (const s of caseDef.suspects) {
    const placed = placements[s.id];
    const sol = solution[s.id];
    if (placed && sol && (placed.row !== sol.row || placed.col !== sol.col)) {
      const live = getSuspectLiveStatus(caseDef, board, s, placements);
      const why = live.reason
        ? `(${live.reason})`
        : 'because that row, column, or room blocks someone else\'s clue';
      return {
        type: 'fix_wrong',
        suspectId: s.id,
        targetCell: sol,
        message: `Move ${s.name} ${why}. Correct spot is row ${sol.row + 1}, col ${sol.col + 1}.`,
      };
    }
  }

  // 2. Find the unplaced suspect with the fewest live valid squares
  let bestSuspect: SuspectDef | null = null;
  let bestCount = Infinity;

  for (const s of caseDef.suspects) {
    if (placements[s.id]) continue;
    const count = getValidCellsForSuspect(caseDef, board, s, placements).length;
    if (count < bestCount) {
      bestCount = count;
      bestSuspect = s;
    }
  }

  if (!bestSuspect) return null;
  const sol = solution[bestSuspect.id];
  const room = caseDef.rooms.find((rm) => rm.id === caseDef.roomGrid[sol.row][sol.col]);
  const reason = describeFirstClueReason(caseDef, bestSuspect);
  const countPhrase =
    bestCount === 1
      ? 'only 1 open square left'
      : `only ${bestCount} open squares match`;

  return {
    type: 'deduce_next',
    suspectId: bestSuspect.id,
    targetCell: sol,
    message: `Start with ${bestSuspect.name}: ${countPhrase} (${reason}). Try ${room?.name ?? 'the room'}, row ${sol.row + 1}, col ${sol.col + 1}.`,
  };
}
