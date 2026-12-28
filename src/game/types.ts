export type Gender = 'F' | 'M';

export type FloorStyle =
  | 'wood-warm'
  | 'tile-kitchen'
  | 'concrete'
  | 'wood-cool'
  | 'parquet'
  | 'sage'
  | 'stone'
  | 'walnut'
  | 'marble'
  | 'deck'
  | 'carpet-crimson'
  | 'clinic'
  | 'pool'
  | 'grass'
  | 'sand'
  | 'terracotta';

export type FurnitureType =
  | 'bed'
  | 'bookshelf'
  | 'plant'
  | 'chair'
  | 'table'
  | 'car'
  | 'rug'
  | 'lounger'
  | 'tree'
  | 'fountain'
  | 'umbrella'
  | 'bench';

/** Furniture you CANNOT stand on */
export const BLOCKING_FURNITURE: ReadonlySet<FurnitureType> = new Set([
  'table',
  'bookshelf',
  'plant',
  'tree',
  'fountain',
  'umbrella',
]);

export interface RoomDef {
  id: string;
  name: string;
  floor: FloorStyle;
  labelCell?: [number, number];
  labelAlign?: 'center' | 'bottom' | 'top';
}

export interface FurnitureItem {
  id: string;
  type: FurnitureType;
  row: number;
  col: number;
  rowSpan?: number;
  colSpan?: number;
  orientation?: 'h' | 'v';
}

export type CluePredicate =
  | { kind: 'on_furniture'; furniture: FurnitureType }
  | { kind: 'in_room'; roomId: string }
  | { kind: 'not_in_room'; roomId: string }
  | { kind: 'next_to_furniture'; furniture: FurnitureType }
  | { kind: 'not_next_to_furniture'; furniture: FurnitureType }
  | { kind: 'relative_to'; targetId: string; dir: 'left' | 'right' | 'above' | 'below' }
  | { kind: 'next_to_person'; targetId: string }
  | { kind: 'same_room_as'; targetId: string }
  | { kind: 'alone_in_room' }
  | { kind: 'not_on_furniture'; furniture: FurnitureType }
  | { kind: 'victim' };

export interface TextPart {
  text: string;
  highlight?: boolean;
}

export interface AvatarAppearance {
  skin: string;
  hair: string;
  hairStyle:
    | 'afro'
    | 'pixie'
    | 'braids'
    | 'slick'
    | 'undercut'
    | 'hijab'
    | 'messy'
    | 'bob-bangs'
    | 'topknot'
    | 'cap'
    | 'beanie'
    | 'curly-fade'
    | 'twin-buns'
    | 'silver-fox';
  shirt: string;
  accent: string;
  bg: string;
  beard?: boolean;
  mustache?: boolean;
  glasses?: boolean;
  shades?: boolean;
  earrings?: boolean;
  blush?: boolean;
}

export interface SuspectDef {
  id: string;
  name: string;
  gender: Gender;
  isVictim?: boolean;
  cardColor: string;
  avatar: AvatarAppearance;
  predicates: CluePredicate[];
  clueParts: TextPart[];
}

export type CaseDifficulty = 'Easy' | 'Classic' | 'Detective' | 'Inspector' | 'Hard' | 'Master';

export interface CaseDef {
  id: string;
  number: number;
  title: string;
  location?: string;
  scenario?: string;
  difficulty: CaseDifficulty;
  isBoss?: boolean;
  gridSize: number;
  gridCols?: number;
  rooms: RoomDef[];
  roomGrid: string[][];
  furniture: FurnitureItem[];
  rugCells?: [number, number][];
  suspects: SuspectDef[];
  isGenerated?: boolean;
}

export interface CellCoord {
  row: number;
  col: number;
}

export type Placements = Record<string, CellCoord>;

export interface CaseProgress {
  solved: boolean;
  bestTimeSec: number | null;
  perfectSolve: boolean;
  murdererId?: string;
}

export type GamePhase = 'PLAYING' | 'ACCUSE' | 'VICTORY' | 'GAME_OVER';
