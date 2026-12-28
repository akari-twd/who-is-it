import { CharacterPreset, SUSPECT_POOL, VICTIM_PRESET } from './cases';
import { buildBoardIndex, checkUnaryPredicate, solveCase } from './solver';
import {
  BLOCKING_FURNITURE,
  CaseDef,
  CaseDifficulty,
  CellCoord,
  CluePredicate,
  FloorStyle,
  FurnitureItem,
  FurnitureType,
  Placements,
  RoomDef,
  SuspectDef,
  TextPart,
} from './types';

export type VenueKey =
  | 'any'
  | 'pool'
  | 'garden'
  | 'beach'
  | 'rooftop'
  | 'cruise'
  | 'hotel'
  | 'hospital'
  | 'museum'
  | 'campus'
  | 'cafe'
  | 'theater'
  | 'villa';

export interface VenueOption {
  key: VenueKey;
  label: string;
}

export const VENUE_OPTIONS: VenueOption[] = [
  { key: 'any', label: 'Any Place (Rotating)' },
  { key: 'pool', label: 'Swimming Pool Club' },
  { key: 'garden', label: 'Botanical Garden' },
  { key: 'beach', label: 'Tropical Beach Resort' },
  { key: 'rooftop', label: 'Skyline Rooftop Lounge' },
  { key: 'cruise', label: 'Ocean Cruise Ship' },
  { key: 'hotel', label: 'Grand Luxury Hotel' },
  { key: 'hospital', label: 'City Medical Center' },
  { key: 'museum', label: 'Modern Art Museum' },
  { key: 'campus', label: 'University Quadrangle' },
  { key: 'cafe', label: 'Garden Bistro & Mall' },
  { key: 'theater', label: 'Grand Theater & Studio' },
  { key: 'villa', label: 'Cliffside Estate' },
];

export interface GenerateOptions {
  gridSize?: number;
  extraCols?: number;
  venue?: VenueKey;
}

interface RoomTemplate {
  id: string;
  name: string;
  floor: FloorStyle;
  walkable: FurnitureType[];
  blocking: FurnitureType[];
}

interface VenueConfig {
  key: Exclude<VenueKey, 'any'>;
  location: string;
  bossLocation: string;
  titles: string[];
  bossTitles: string[];
  scenarios: string[];
  rooms: RoomTemplate[];
  hasRug?: boolean;
}

const VENUES: VenueConfig[] = [
  {
    key: 'pool',
    location: 'Azure Pool Club',
    bossLocation: 'Royal Infinity Pool',
    titles: ['Deep End Secret', 'Splash Zone Alibi', 'Sun Deck Betrayal', 'Cabana Whisper', 'Night Swim Mystery'],
    bossTitles: ['Final Lap at Azure', 'Midnight Poolside Trap'],
    scenarios: [
      'A scream echoed across the lit swimming pool right before the deck lights flickered.',
      '{victim} never finished a twilight swim—a glass shattered beside the loungers.',
    ],
    rooms: [
      { id: 'pool', name: 'Pool Deck', floor: 'pool', walkable: ['lounger'], blocking: ['umbrella', 'plant'] },
      { id: 'patio', name: 'Cabana', floor: 'terracotta', walkable: ['chair', 'bench'], blocking: ['table', 'umbrella'] },
      { id: 'bar', name: 'Sun Bar', floor: 'deck', walkable: ['chair', 'lounger'], blocking: ['table', 'plant'] },
      { id: 'lawn', name: 'Side Lawn', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'spa', name: 'Spa Court', floor: 'marble', walkable: ['lounger', 'chair'], blocking: ['fountain', 'plant'] },
    ],
  },
  {
    key: 'garden',
    location: 'Botanical Garden',
    bossLocation: 'Imperial Conservatory',
    titles: ['Glasshouse Shadow', 'Fountain Bench Clue', 'Rose Path Incident', 'Hedge Maze Silence', 'Orchid Pavilion'],
    bossTitles: ['Night of the Poison Lily', 'Sunken Garden Lockdown'],
    scenarios: [
      'Among the blooming trees and stone fountains, someone slipped past the garden gate.',
      'A torn petal trailed across the lawn where {victim} was last spotted walking.',
    ],
    rooms: [
      { id: 'meadow', name: 'Rose Lawn', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'court', name: 'Fountain', floor: 'stone', walkable: ['bench', 'chair'], blocking: ['fountain', 'plant'] },
      { id: 'terrace', name: 'Terrace', floor: 'terracotta', walkable: ['chair', 'lounger'], blocking: ['umbrella', 'table'] },
      { id: 'grove', name: 'Oak Grove', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'plant'] },
      { id: 'pavilion', name: 'Pavilion', floor: 'marble', walkable: ['chair'], blocking: ['table', 'plant'] },
    ],
  },
  {
    key: 'beach',
    location: 'Coral Beach Resort',
    bossLocation: 'Sunset Island Villa',
    titles: ['Low Tide Witness', 'Shoreline Drift', 'Parasol Alibi', 'Lagoon Footprints', 'Amber Sand Case'],
    bossTitles: ['Storm Over Coral Bay', 'Last Sunset at the Cove'],
    scenarios: [
      'Footprints in the warm sand vanished near the lagoon loungers before anyone raised the alarm.',
      'Under bright striped umbrellas, the resort guests gave conflicting stories about sunset.',
    ],
    rooms: [
      { id: 'shore', name: 'Sand Beach', floor: 'sand', walkable: ['lounger'], blocking: ['umbrella', 'tree'] },
      { id: 'lagoon', name: 'Lagoon Pool', floor: 'pool', walkable: ['lounger'], blocking: ['umbrella', 'plant'] },
      { id: 'pier', name: 'Boardwalk', floor: 'deck', walkable: ['bench', 'chair'], blocking: ['table', 'plant'] },
      { id: 'veranda', name: 'Veranda', floor: 'terracotta', walkable: ['chair', 'lounger'], blocking: ['table', 'umbrella'] },
      { id: 'palms', name: 'Palm Yard', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
    ],
  },
  {
    key: 'rooftop',
    location: 'Skyline Rooftop',
    bossLocation: 'Apex Penthouse Roof',
    titles: ['Neon Horizon', 'Penthouse Edge', 'High-Rise Silence', 'Glass Rail Clue', 'Midnight Skyline'],
    bossTitles: ['Blackout on Floor 50', 'Rooftop Gala Breakdown'],
    scenarios: [
      'City lights buzzed fifty floors below when the rooftop music abruptly cut out.',
      'Only the invited VIPs could reach the plunge pool and terrace decks above the city.',
    ],
    rooms: [
      { id: 'plunge', name: 'Sky Pool', floor: 'pool', walkable: ['lounger'], blocking: ['umbrella', 'plant'] },
      { id: 'deck', name: 'Sky Deck', floor: 'deck', walkable: ['chair', 'lounger'], blocking: ['table', 'plant'] },
      { id: 'lounge', name: 'Lounge', floor: 'marble', walkable: ['chair'], blocking: ['table', 'bookshelf'] },
      { id: 'green', name: 'Roof Garden', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'patio', name: 'Bar Terrace', floor: 'concrete', walkable: ['chair', 'bench'], blocking: ['table', 'umbrella'] },
    ],
  },
  {
    key: 'cruise',
    location: 'Ocean Cruise Ship',
    bossLocation: 'Royal Star Yacht',
    titles: ['Cabin 14 Clue', 'Open Sea Alibi', 'Lido Deck Storm', 'Starboard Secret', 'Anchor Drop Mystery'],
    bossTitles: ['Mutiny on the Lido Deck', 'Zero Signal at Sea'],
    scenarios: [
      'Far from shore, the ship horn sounded twice—{victim} was found before midnight watch.',
      'Salt spray soaked the teak promenade as passengers locked in their positions.',
    ],
    rooms: [
      { id: 'lido', name: 'Lido Pool', floor: 'pool', walkable: ['lounger'], blocking: ['umbrella', 'plant'] },
      { id: 'deck', name: 'Sun Deck', floor: 'deck', walkable: ['lounger', 'chair'], blocking: ['umbrella', 'table'] },
      { id: 'cabin', name: 'Suite', floor: 'carpet-crimson', walkable: ['bed', 'chair'], blocking: ['table', 'bookshelf'] },
      { id: 'dining', name: 'Deck Hall', floor: 'marble', walkable: ['chair'], blocking: ['table', 'plant'] },
      { id: 'bridge', name: 'Promenade', floor: 'wood-cool', walkable: ['bench', 'chair'], blocking: ['table', 'plant'] },
    ],
  },
  {
    key: 'hotel',
    location: 'Grand Luxury Hotel',
    bossLocation: 'Monarch Palace Hotel',
    titles: ['Velvet Keycard', 'Suite 804 Silence', 'Check-In Alibi', 'Lobby Chandelier', 'Concierge Ledger'],
    bossTitles: ['Penthouse Key Conspiracy', 'Grand Hotel Lockdown'],
    scenarios: [
      'The marble lobby went hushed when security sealed every floor for inspection.',
      'Every guest insists they never left their suite or reading alcove after dinner.',
    ],
    hasRug: true,
    rooms: [
      { id: 'lobby', name: 'Lobby', floor: 'marble', walkable: ['chair', 'bench'], blocking: ['fountain', 'plant'] },
      { id: 'suite', name: 'Master Suite', floor: 'carpet-crimson', walkable: ['bed', 'chair'], blocking: ['table', 'bookshelf'] },
      { id: 'salon', name: 'Tea Salon', floor: 'wood-warm', walkable: ['chair'], blocking: ['table', 'plant'] },
      { id: 'kitchen', name: 'Bistro', floor: 'tile-kitchen', walkable: ['chair'], blocking: ['table', 'plant'] },
      { id: 'courtyard', name: 'Court', floor: 'terracotta', walkable: ['bench', 'lounger'], blocking: ['umbrella', 'tree'] },
    ],
  },
  {
    key: 'hospital',
    location: 'City Medical Center',
    bossLocation: 'Saint Claire Research',
    titles: ['Ward 4B Chart', 'Night Shift Code', 'Silent Corridor', 'Missing Vial', 'Recovery Wing'],
    bossTitles: ['Code Black in Wing A', 'Director\'s Final Round'],
    scenarios: [
      'The alarm light flashed across the clinic corridor while rain pounded the healing garden.',
      'Badge logs place every staff member and visitor in the exact same wing at 11 PM.',
    ],
    rooms: [
      { id: 'ward', name: 'Ward A', floor: 'clinic', walkable: ['bed', 'chair'], blocking: ['table', 'plant'] },
      { id: 'lab', name: 'Lab Room', floor: 'marble', walkable: ['chair'], blocking: ['table', 'bookshelf'] },
      { id: 'waiting', name: 'Lounge', floor: 'sage', walkable: ['chair', 'bench'], blocking: ['table', 'plant'] },
      { id: 'office', name: 'Office', floor: 'wood-cool', walkable: ['chair'], blocking: ['bookshelf', 'table'] },
      { id: 'garden', name: 'Healing Yard', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
    ],
  },
  {
    key: 'museum',
    location: 'Modern Art Museum',
    bossLocation: 'Heritage Grand Gallery',
    titles: ['Sculpture Shadow', 'Curator\'s Note', 'Atrium Echo', 'Vanished Frame', 'Gallery Midnight'],
    bossTitles: ['Heist in the West Wing', 'Velvet Rope Murder'],
    scenarios: [
      'Motion sensors tripped in the sculpture atrium during the private donor preview.',
      'Behind crisp marble walls and courtyard benches, someone crossed the velvet line.',
    ],
    rooms: [
      { id: 'atrium', name: 'Atrium', floor: 'marble', walkable: ['bench'], blocking: ['fountain', 'plant'] },
      { id: 'west', name: 'West Hall', floor: 'concrete', walkable: ['bench', 'chair'], blocking: ['table', 'plant'] },
      { id: 'archive', name: 'Archive', floor: 'walnut', walkable: ['chair'], blocking: ['bookshelf', 'table'] },
      { id: 'plaza', name: 'Stone Plaza', floor: 'stone', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'gallery', name: 'East Room', floor: 'parquet', walkable: ['chair', 'bench'], blocking: ['bookshelf', 'plant'] },
    ],
  },
  {
    key: 'campus',
    location: 'University Quad',
    bossLocation: 'Chancellor\'s Hall',
    titles: ['Exam Week Secret', 'Clocktower Bell', 'Library Stack', 'Courtyard Notes', 'Midnight Thesis'],
    bossTitles: ['Dean\'s Study Shutdown', 'Midnight Bell at the Quad'],
    scenarios: [
      'Beneath the courtyard oaks, students and faculty froze when the bell rang out of tune.',
      'Fresh notebooks sat abandoned on the walnut tables across the quiet campus quad.',
    ],
    rooms: [
      { id: 'quad', name: 'Main Quad', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'library', name: 'Library', floor: 'walnut', walkable: ['chair'], blocking: ['bookshelf', 'table'] },
      { id: 'steps', name: 'Stone Walk', floor: 'stone', walkable: ['bench', 'chair'], blocking: ['tree', 'plant'] },
      { id: 'commons', name: 'Commons', floor: 'deck', walkable: ['chair', 'bench'], blocking: ['table', 'umbrella'] },
      { id: 'study', name: 'Study Hall', floor: 'wood-warm', walkable: ['chair'], blocking: ['bookshelf', 'table'] },
    ],
  },
  {
    key: 'cafe',
    location: 'Garden Bistro & Mall',
    bossLocation: 'Veranda Grand Plaza',
    titles: ['Espresso Witness', 'Patio Umbrella', 'Corner Booth', 'Bakery Backdoor', 'Twilight Order'],
    bossTitles: ['Closing Time at the Plaza', 'Double Shot Deception'],
    scenarios: [
      'Warm patio umbrellas sheltered the bistro tables when a shriek echoed from the courtyard.',
      'Receipt timestamps confirm everyone remained inside the café or garden mall at 9 PM.',
    ],
    rooms: [
      { id: 'patio', name: 'Patio Cafe', floor: 'terracotta', walkable: ['chair', 'bench'], blocking: ['umbrella', 'table'] },
      { id: 'kitchen', name: 'Kitchen', floor: 'tile-kitchen', walkable: ['chair'], blocking: ['table', 'plant'] },
      { id: 'park', name: 'Mini Park', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'lounge', name: 'Mall Hall', floor: 'parquet', walkable: ['chair', 'bench'], blocking: ['plant', 'table'] },
      { id: 'court', name: 'Food Court', floor: 'marble', walkable: ['chair'], blocking: ['table', 'umbrella'] },
    ],
  },
  {
    key: 'theater',
    location: 'Grand Theater',
    bossLocation: 'Royal Opera House',
    titles: ['Curtain Call', 'Spotlight Cue', 'Stage Left Clue', 'Backstage Pass', 'Balcony Whisper'],
    bossTitles: ['Final Act at the Opera', 'Blackout Before Encore'],
    scenarios: [
      'When the crimson curtains parted for encore, {victim} never took a final bow.',
      'Stagehands sealed every rehearsal room and dressing lounge within seconds.',
    ],
    hasRug: true,
    rooms: [
      { id: 'stage', name: 'Main Stage', floor: 'carpet-crimson', walkable: ['chair', 'bench'], blocking: ['table', 'plant'] },
      { id: 'back', name: 'Backstage', floor: 'concrete', walkable: ['chair'], blocking: ['table', 'bookshelf'] },
      { id: 'dress', name: 'Green Room', floor: 'wood-cool', walkable: ['chair', 'bed'], blocking: ['table', 'plant'] },
      { id: 'foyer', name: 'Foyer', floor: 'marble', walkable: ['bench', 'chair'], blocking: ['fountain', 'plant'] },
      { id: 'studio', name: 'Script Room', floor: 'walnut', walkable: ['chair'], blocking: ['bookshelf', 'table'] },
    ],
  },
  {
    key: 'villa',
    location: 'Cliffside Estate',
    bossLocation: 'Golden Crest Mansion',
    titles: ['Driveway Lights', 'Estate Poolside', 'Gatehouse Lock', 'Garden Wall', 'Sunset Manor'],
    bossTitles: ['Estate Will Reading', 'Lockdown at Golden Crest'],
    scenarios: [
      'The iron gates locked automatically after an alarm rang between the pool and garage.',
      'Cars sat parked beside the lawn while guests stayed scattered across the cliffside grounds.',
    ],
    hasRug: true,
    rooms: [
      { id: 'pool', name: 'Estate Pool', floor: 'pool', walkable: ['lounger'], blocking: ['umbrella', 'plant'] },
      { id: 'garage', name: 'Garage', floor: 'concrete', walkable: ['car'], blocking: ['table', 'bookshelf'] },
      { id: 'lawn', name: 'Front Lawn', floor: 'grass', walkable: ['bench'], blocking: ['tree', 'fountain'] },
      { id: 'living', name: 'Living Hall', floor: 'wood-warm', walkable: ['chair'], blocking: ['table', 'bookshelf'] },
      { id: 'bedroom', name: 'Guest Room', floor: 'sage', walkable: ['bed', 'chair'], blocking: ['table', 'plant'] },
    ],
  },
];

const FURNITURE_WORD: Record<FurnitureType, string> = {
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

const ARTICLE = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/** Fast deterministic seeded PRNG */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

/** 100-level progression: 5 -> 10 people, mixed square & rectangular boards (6×7, 6×8, etc.), Hard Boss every 10th */
export function getCampaignLevelMeta(levelNumber: number): {
  gridSize: number;
  gridCols: number;
  isBoss: boolean;
  difficulty: CaseDifficulty;
  venue: VenueConfig;
} {
  const isBoss = levelNumber % 10 === 0;
  let gridSize: number;
  if (levelNumber <= 15) gridSize = isBoss ? 6 : 5;
  else if (levelNumber <= 35) gridSize = isBoss ? 7 : 6;
  else if (levelNumber <= 55) gridSize = isBoss ? 8 : 7;
  else if (levelNumber <= 75) gridSize = isBoss ? 9 : 8;
  else if (levelNumber <= 90) gridSize = isBoss ? 10 : 9;
  else gridSize = 10;

  // Rotate rectangular column bonuses so boards aren't always square (e.g., 5×6, 6×7, 6×8, 7×8, 7×9, 8×10)
  const extraPattern = levelNumber % 3;
  const maxExtra = Math.min(2, Math.max(0, 10 - gridSize));
  let extraCols = 0;
  if (isBoss) {
    extraCols = Math.min(maxExtra, gridSize <= 7 ? 2 : 1);
  } else if (extraPattern === 2) {
    extraCols = Math.min(maxExtra, 1);
  } else if (extraPattern === 0) {
    extraCols = maxExtra;
  }
  const gridCols = gridSize + extraCols;

  let difficulty: CaseDifficulty;
  if (isBoss) difficulty = 'Hard';
  else if (levelNumber <= 10) difficulty = 'Easy';
  else if (levelNumber <= 30) difficulty = 'Classic';
  else if (levelNumber <= 55) difficulty = 'Detective';
  else if (levelNumber <= 80) difficulty = 'Inspector';
  else difficulty = 'Master';

  // Rotate venues so consecutive cases NEVER repeat the same look/place
  const venue = VENUES[(levelNumber - 1) % VENUES.length];

  return { gridSize, gridCols, isBoss, difficulty, venue };
}

/** Generates varied room partitions (4 rooms on smaller boards, 4–5 rooms on wider/larger boards) */
function buildRoomGrid(
  rows: number,
  cols: number,
  venue: VenueConfig,
  rand: () => number
): { rooms: RoomDef[]; roomGrid: string[][] } {
  const useFiveRooms = (rows >= 7 || cols >= 8) && rand() > 0.3;
  const chosenTemplates = shuffle(venue.rooms, rand).slice(0, useFiveRooms ? 5 : 4);
  const roomGrid: string[][] = Array.from({ length: rows }, () =>
    new Array<string>(cols).fill(chosenTemplates[0].id)
  );

  const splitRow = Math.max(
    2,
    Math.min(rows - 2, Math.floor(rows / 2) + (rand() > 0.65 ? (rand() > 0.5 ? 1 : -1) : 0))
  );
  const splitColTop = Math.max(
    2,
    Math.min(cols - 2, Math.floor(cols / 2) + (rand() > 0.65 ? (rand() > 0.5 ? 1 : -1) : 0))
  );
  const splitColBot = Math.max(
    2,
    Math.min(cols - 2, Math.floor(cols / 2) + (rand() > 0.65 ? (rand() > 0.5 ? 1 : -1) : 0))
  );

  if (!useFiveRooms) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r < splitRow ? (c < splitColTop ? 0 : 1) : c < splitColBot ? 2 : 3;
        roomGrid[r][c] = chosenTemplates[idx].id;
      }
    }
  } else {
    const bandMode = rand() > 0.5;
    const c1 = Math.max(2, Math.floor(cols / 3));
    const c2 = Math.min(cols - 2, Math.floor((2 * cols) / 3));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let idx: number;
        if (bandMode) {
          if (r < splitRow) idx = c < splitColTop ? 0 : 1;
          else if (c < c1) idx = 2;
          else if (c < c2) idx = 3;
          else idx = 4;
        } else {
          if (r < splitRow) {
            if (c < c1) idx = 0;
            else if (c < c2) idx = 1;
            else idx = 2;
          } else {
            idx = c < splitColBot ? 3 : 4;
          }
        }
        roomGrid[r][c] = chosenTemplates[idx].id;
      }
    }
  }

  // Assign clean label cells inside each room
  const rooms: RoomDef[] = chosenTemplates.map((tpl) => {
    const cells: [number, number][] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (roomGrid[r][c] === tpl.id) cells.push([r, c]);
      }
    }
    const minR = Math.min(...cells.map((x) => x[0]));
    const maxR = Math.max(...cells.map((x) => x[0]));
    const avgRow = (minR + maxR) / 2;
    const placeTop = avgRow >= rows / 2;
    const edgeCells = cells.filter((x) => x[0] === (placeTop ? maxR : minR));
    const labelCell = edgeCells[Math.floor(edgeCells.length / 2)] ?? cells[0];
    return {
      id: tpl.id,
      name: tpl.name,
      floor: tpl.floor,
      labelCell,
      labelAlign: placeTop ? 'bottom' : 'top',
    };
  });

  return { rooms, roomGrid };
}

/** Places a valid solution (1 suspect per row, unique columns) with victim sharing a room with exactly 1 killer */
function generateValidPositions(
  rows: number,
  cols: number,
  roomGrid: string[][],
  blockedSet: Set<string>,
  rand: () => number
): { positions: CellCoord[]; victimIdx: number; killerIdx: number } | null {
  for (let attempt = 0; attempt < 35; attempt++) {
    const colPool = shuffle(Array.from({ length: cols }, (_, i) => i), rand);
    const positions: CellCoord[] = [];
    let ok = true;
    for (let r = 0; r < rows; r++) {
      const c = colPool[r];
      if (blockedSet.has(`${r},${c}`)) {
        ok = false;
        break;
      }
      positions.push({ row: r, col: c });
    }
    if (!ok) continue;

    const byRoom: Record<string, number[]> = {};
    positions.forEach((pos, idx) => {
      const rId = roomGrid[pos.row][pos.col];
      (byRoom[rId] ??= []).push(idx);
    });

    const pairs = Object.values(byRoom).filter((arr) => arr.length === 2);
    if (pairs.length > 0) {
      const pair = shuffle(pick(pairs, rand), rand);
      return { positions, victimIdx: pair[0], killerIdx: pair[1] };
    }
  }
  return null;
}

/** Adds indoor/outdoor props safely across rectangular rows x cols */
function populateFurniture(
  rows: number,
  cols: number,
  venue: VenueConfig,
  rooms: RoomDef[],
  roomGrid: string[][],
  rand: () => number
): { furniture: FurnitureItem[]; rugCells: [number, number][]; blockedSet: Set<string> } {
  const furniture: FurnitureItem[] = [];
  const occupied = new Set<string>();
  const blockedSet = new Set<string>();
  const tplMap = new Map(venue.rooms.map((r) => [r.id, r]));

  let itemId = 1;
  const blockPerRow = new Array<number>(rows).fill(0);
  const blockPerCol = new Array<number>(cols).fill(0);
  const maxBlockLine = Math.max(1, Math.floor(rows / 3));

  for (const room of rooms) {
    const tpl = tplMap.get(room.id);
    if (!tpl) continue;
    const roomCells: CellCoord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (roomGrid[r][c] === room.id) roomCells.push({ row: r, col: c });
      }
    }
    const shuffledCells = shuffle(roomCells, rand);

    const desiredBlocking = Math.max(rows, cols) >= 8 ? (roomCells.length >= 10 ? 2 : 1) : 1;
    let placedBlock = 0;
    for (const cell of shuffledCells) {
      if (placedBlock >= desiredBlocking) break;
      const key = `${cell.row},${cell.col}`;
      if (occupied.has(key)) continue;
      if (blockPerRow[cell.row] >= maxBlockLine || blockPerCol[cell.col] >= maxBlockLine) continue;
      const type = pick(tpl.blocking, rand);
      furniture.push({
        id: `f-${itemId++}`,
        type,
        row: cell.row,
        col: cell.col,
      });
      occupied.add(key);
      blockedSet.add(key);
      blockPerRow[cell.row]++;
      blockPerCol[cell.col]++;
      placedBlock++;
    }

    const desiredWalkable = roomCells.length >= 9 ? 2 : 1;
    let placedWalk = 0;
    for (const cell of shuffledCells) {
      if (placedWalk >= desiredWalkable) break;
      const key = `${cell.row},${cell.col}`;
      if (occupied.has(key)) continue;
      const type = tpl.walkable[placedWalk % tpl.walkable.length];
      if ((type === 'bed' || type === 'car') && cell.col + 1 < cols) {
        const rightKey = `${cell.row},${cell.col + 1}`;
        if (!occupied.has(rightKey) && roomGrid[cell.row][cell.col + 1] === room.id) {
          furniture.push({
            id: `f-${itemId++}`,
            type,
            row: cell.row,
            col: cell.col,
            colSpan: 2,
            orientation: 'h',
          });
          occupied.add(key);
          occupied.add(rightKey);
          placedWalk++;
          continue;
        }
      }
      furniture.push({
        id: `f-${itemId++}`,
        type: type === 'bed' || type === 'car' ? 'chair' : type,
        row: cell.row,
        col: cell.col,
      });
      occupied.add(key);
      placedWalk++;
    }
  }

  const rugCells: [number, number][] = [];
  if (venue.hasRug) {
    const firstIndoor = rooms.find(
      (rm) => rm.floor === 'wood-warm' || rm.floor === 'carpet-crimson' || rm.floor === 'marble'
    );
    if (firstIndoor) {
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          if (
            roomGrid[r][c] === firstIndoor.id &&
            roomGrid[r][c + 1] === firstIndoor.id &&
            !blockedSet.has(`${r},${c}`) &&
            !blockedSet.has(`${r},${c + 1}`)
          ) {
            rugCells.push([r, c], [r, c + 1]);
            break;
          }
        }
        if (rugCells.length > 0) break;
      }
    }
  }

  return { furniture, rugCells, blockedSet };
}

function formatPredicateClause(
  pred: CluePredicate,
  roomsById: Map<string, RoomDef>,
  namesById: Map<string, string>
): TextPart[] {
  switch (pred.kind) {
    case 'on_furniture': {
      const word = FURNITURE_WORD[pred.furniture];
      return [{ text: `on ${ARTICLE(word)} ` }, { text: word, highlight: true }];
    }
    case 'in_room': {
      const rm = roomsById.get(pred.roomId)?.name ?? pred.roomId;
      return [{ text: 'in ' }, { text: rm, highlight: true }];
    }
    case 'not_in_room': {
      const rm = roomsById.get(pred.roomId)?.name ?? pred.roomId;
      return [{ text: 'not in ' }, { text: rm, highlight: true }];
    }
    case 'next_to_furniture': {
      const word = FURNITURE_WORD[pred.furniture];
      return [{ text: `next to ${ARTICLE(word)} ` }, { text: word, highlight: true }];
    }
    case 'not_next_to_furniture': {
      const word = FURNITURE_WORD[pred.furniture];
      return [{ text: `away from any ` }, { text: word, highlight: true }];
    }
    case 'relative_to': {
      const target = namesById.get(pred.targetId) ?? pred.targetId;
      const word =
        pred.dir === 'right' ? 'right of' : pred.dir === 'left' ? 'left of' : pred.dir === 'above' ? 'above' : 'below';
      return [{ text: `${word} ` }, { text: target, highlight: true }];
    }
    case 'next_to_person': {
      const target = namesById.get(pred.targetId) ?? pred.targetId;
      return [{ text: 'beside ' }, { text: target, highlight: true }];
    }
    case 'same_room_as': {
      const target = namesById.get(pred.targetId) ?? pred.targetId;
      return [{ text: 'with ' }, { text: target, highlight: true }];
    }
    case 'alone_in_room':
      return [{ text: 'alone in the room', highlight: true }];
    case 'victim':
      return [{ text: 'Victim · alone with the killer' }];
    default:
      return [];
  }
}

function buildClueParts(
  preds: CluePredicate[],
  isVictim: boolean,
  roomsById: Map<string, RoomDef>,
  namesById: Map<string, string>
): TextPart[] {
  const real = preds.filter((p) => p.kind !== 'victim');
  if (isVictim) {
    if (real.length === 0) return [{ text: 'Victim — alone with the killer.' }];
    const parts: TextPart[] = [{ text: 'Victim · ' }];
    real.forEach((p, idx) => {
      if (idx > 0) parts.push({ text: ' and ' });
      parts.push(...formatPredicateClause(p, roomsById, namesById));
    });
    parts.push({ text: '.' });
    return parts;
  }
  if (real.length === 0) return [{ text: 'Match remaining row & column.' }];
  const parts: TextPart[] = [{ text: 'Was ' }];
  real.forEach((p, idx) => {
    if (idx > 0) parts.push({ text: ' and ' });
    parts.push(...formatPredicateClause(p, roomsById, namesById));
  });
  parts.push({ text: '.' });
  return parts;
}

function predKey(p: CluePredicate): string {
  switch (p.kind) {
    case 'on_furniture':
    case 'not_on_furniture':
    case 'next_to_furniture':
    case 'not_next_to_furniture':
      return `${p.kind}:${p.furniture}`;
    case 'in_room':
    case 'not_in_room':
      return `${p.kind}:${p.roomId}`;
    case 'relative_to':
      return `${p.kind}:${p.targetId}:${p.dir}`;
    case 'next_to_person':
    case 'same_room_as':
      return `${p.kind}:${p.targetId}`;
    default:
      return p.kind;
  }
}

function buildTruePredicatesForSuspect(
  suspectIdx: number,
  positions: CellCoord[],
  suspectsMeta: CharacterPreset[],
  caseStub: CaseDef,
  board: ReturnType<typeof buildBoardIndex>,
  roomCounts: Record<string, number>,
  rand: () => number
): { unaryStrong: CluePredicate[]; unaryMedium: CluePredicate[]; relational: CluePredicate[] } {
  const rows = caseStub.gridSize;
  const cols = caseStub.gridCols ?? caseStub.gridSize;
  const me = positions[suspectIdx];
  const cell = board[me.row][me.col];
  const unaryStrong: CluePredicate[] = [];
  const unaryMedium: CluePredicate[] = [];
  const relational: CluePredicate[] = [];

  const walkableCounts: Partial<Record<FurnitureType, number>> = {};
  const adjCounts: Partial<Record<FurnitureType, number>> = {};
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].blocked) continue;
      for (const ft of board[r][c].furniture) {
        if (!BLOCKING_FURNITURE.has(ft)) walkableCounts[ft] = (walkableCounts[ft] ?? 0) + 1;
      }
      const seenAdj = new Set<FurnitureType>();
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          for (const ft of board[nr][nc].furniture) seenAdj.add(ft);
        }
      }
      seenAdj.forEach((ft) => {
        adjCounts[ft] = (adjCounts[ft] ?? 0) + 1;
      });
    }
  }

  for (const ft of cell.furniture) {
    if (!BLOCKING_FURNITURE.has(ft)) {
      const p: CluePredicate = { kind: 'on_furniture', furniture: ft };
      if ((walkableCounts[ft] ?? 99) <= Math.max(3, Math.floor(cols / 2))) unaryStrong.push(p);
      else unaryMedium.push(p);
    }
  }

  const adjFurn = new Set<FurnitureType>();
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = me.row + dr;
    const nc = me.col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      for (const ft of board[nr][nc].furniture) adjFurn.add(ft);
    }
  }
  adjFurn.forEach((ft) => {
    const p: CluePredicate = { kind: 'next_to_furniture', furniture: ft };
    if ((adjCounts[ft] ?? 99) <= Math.max(5, cols)) unaryStrong.push(p);
    else unaryMedium.push(p);
  });

  unaryMedium.push({ kind: 'in_room', roomId: cell.roomId });

  if (roomCounts[cell.roomId] === 1) {
    relational.push({ kind: 'alone_in_room' });
  }

  const otherIndices = shuffle(
    Array.from({ length: rows }, (_, i) => i).filter((i) => i !== suspectIdx),
    rand
  );

  for (const oIdx of otherIndices) {
    const other = positions[oIdx];
    const targetId = suspectsMeta[oIdx].id;
    const dist = Math.abs(me.row - other.row) + Math.abs(me.col - other.col);
    if (dist === 1) {
      relational.unshift({ kind: 'next_to_person', targetId });
    }
    const dRow = me.row - other.row;
    const dCol = me.col - other.col;
    if (Math.abs(dCol) >= Math.abs(dRow)) {
      if (dCol > 0) relational.push({ kind: 'relative_to', targetId, dir: 'right' });
      else if (dCol < 0) relational.push({ kind: 'relative_to', targetId, dir: 'left' });
    } else {
      if (dRow > 0) relational.push({ kind: 'relative_to', targetId, dir: 'below' });
      else if (dRow < 0) relational.push({ kind: 'relative_to', targetId, dir: 'above' });
    }
  }

  // Also add not_in_room options for variety on Hard/Boss levels
  const otherRooms = caseStub.rooms.filter((rm) => rm.id !== cell.roomId);
  if (otherRooms.length > 0) {
    unaryMedium.push({ kind: 'not_in_room', roomId: pick(otherRooms, rand).id });
  }

  return {
    unaryStrong: shuffle(unaryStrong, rand),
    unaryMedium: shuffle(unaryMedium, rand),
    relational,
  };
}

function generateCaseWithSeed(
  caseNumber: number,
  seed: number,
  gridSize: number,
  gridCols: number,
  venue: VenueConfig,
  difficulty: CaseDifficulty,
  isBoss: boolean,
  isGenerated: boolean
): CaseDef {
  const maxOuter = gridSize >= 9 || gridCols >= 10 ? 220 : 80;
  for (let outerAttempt = 0; outerAttempt < maxOuter; outerAttempt++) {
    const rand = mulberry32(seed + outerAttempt * 7919);
    const { rooms, roomGrid } = buildRoomGrid(gridSize, gridCols, venue, rand);
    const { furniture, rugCells, blockedSet } = populateFurniture(
      gridSize,
      gridCols,
      venue,
      rooms,
      roomGrid,
      rand
    );
    const placementData = generateValidPositions(gridSize, gridCols, roomGrid, blockedSet, rand);
    if (!placementData) continue;

    const { positions, victimIdx } = placementData;

    // Rotate victim AND killer across the entire 23-character cast (never always the same person)
    const allChars: CharacterPreset[] = [...SUSPECT_POOL, VICTIM_PRESET];
    const cast: CharacterPreset[] = shuffle(allChars, rand).slice(0, gridSize);
    const victimName = cast[victimIdx].name;

    const roomsById = new Map(rooms.map((r) => [r.id, r]));
    const namesById = new Map(cast.map((c) => [c.id, c.name]));

    const title = isBoss ? pick(venue.bossTitles, rand) : pick(venue.titles, rand);
    const location = isBoss ? venue.bossLocation : venue.location;
    const rawScenario = pick(venue.scenarios, rand).replace(/\{victim\}/g, victimName);
    const scenario = isBoss ? `Boss Case · ${rawScenario}` : rawScenario;

    const caseDef: CaseDef = {
      id: isGenerated ? `gen-${caseNumber}-${seed}` : `level-${String(caseNumber).padStart(3, '0')}`,
      number: caseNumber,
      title,
      location,
      scenario,
      difficulty,
      isBoss,
      gridSize,
      gridCols: gridCols !== gridSize ? gridCols : undefined,
      rooms,
      roomGrid,
      furniture,
      rugCells: rugCells.length > 0 ? rugCells : undefined,
      suspects: [],
      isGenerated,
    };

    const board = buildBoardIndex(caseDef);
    const roomCounts: Record<string, number> = {};
    positions.forEach((pos) => {
      const rId = roomGrid[pos.row][pos.col];
      roomCounts[rId] = (roomCounts[rId] ?? 0) + 1;
    });

    // Build candidate true clues for each suspect
    const pools = cast.map((_, i) =>
      buildTruePredicatesForSuspect(i, positions, cast, caseDef, board, roomCounts, rand)
    );

    const chosenPreds: CluePredicate[][] = cast.map((_, i) => {
      const list: CluePredicate[] = i === victimIdx ? [{ kind: 'victim' }] : [];
      const p = pools[i];
      // Anchor with 1 crisp unary clue so players always have a clean starting foothold
      if (p.unaryStrong.length > 0) list.push(p.unaryStrong[0]);
      else {
        const inRm = p.unaryMedium.find((x) => x.kind === 'in_room');
        if (inRm) list.push(inRm);
        else if (p.unaryMedium.length > 0) list.push(p.unaryMedium[0]);
      }
      // On Boss / Hard levels add a second relational clue right away for juicy deduction
      if (isBoss && i !== victimIdx && p.relational.length > 0) {
        list.push(p.relational[0]);
      }
      return list;
    });

    // Precompute fallback unary specificity check so MRV always stays fast even on 10×10
    const refreshSuspects = () => {
      caseDef.suspects = cast.map((c, i) => ({
        id: c.id,
        name: c.name,
        gender: c.gender,
        isVictim: i === victimIdx,
        cardColor: c.cardColor,
        avatar: c.avatar,
        predicates: chosenPreds[i],
        clueParts: buildClueParts(chosenPreds[i], i === victimIdx, roomsById, namesById),
      }));
    };

    const countUnaryMatches = (preds: CluePredicate[]): number => {
      let count = 0;
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridCols; c++) {
          if (board[r][c].blocked) continue;
          let ok = true;
          for (const pr of preds) {
            if (!checkUnaryPredicate(board, { row: r, col: c }, pr)) {
              ok = false;
              break;
            }
          }
          if (ok) count++;
        }
      }
      return count;
    };

    const maxPreds = gridSize >= 9 || gridCols >= 10 ? 4 : gridCols >= 8 ? 4 : 3;

    // Fast pre-tightening pass for larger / wider boards so solveCase stays instant
    if (gridSize >= 6 || gridCols >= 7) {
      for (let i = 0; i < gridSize; i++) {
        const maxCands = gridCols >= 10 ? 3 : gridCols >= 8 ? 4 : 6;
        const maxPreUnary = gridCols >= 9 ? 3 : 2;
        const usedKeys = new Set(chosenPreds[i].map(predKey));
        const extraUnary = [
          ...pools[i].unaryStrong,
          ...pools[i].unaryMedium.filter((x) => x.kind === 'in_room' || x.kind === 'on_furniture' || x.kind === 'next_to_furniture'),
        ];
        for (const cand of extraUnary) {
          if (countUnaryMatches(chosenPreds[i]) <= maxCands) break;
          if (usedKeys.has(predKey(cand))) continue;
          if (chosenPreds[i].filter((x) => x.kind !== 'victim').length >= maxPreUnary) break;
          chosenPreds[i].push(cand);
          usedKeys.add(predKey(cand));
        }
      }
    }

    let unique = false;
    const maxRefine = gridSize * 6;
    for (let step = 0; step < maxRefine; step++) {
      refreshSuspects();
      const sols = solveCase(caseDef, 2, gridCols >= 10 ? 40000 : 50000);
      if (sols.length === 1) {
        unique = true;
        break;
      }
      if (sols.length === 0) break;

      // Pick the first suspect whose placement differs between sol[0] and sol[1]
      const diffIdx = cast.findIndex((c) => {
        const a = sols[0][c.id];
        const b = sols[1][c.id];
        return !a || !b || a.row !== b.row || a.col !== b.col;
      });
      if (diffIdx === -1) break;

      // Choose a new true predicate that separates sol[0] and sol[1]
      const usedKeys = new Set(chosenPreds[diffIdx].map(predKey));
      const allExtra: CluePredicate[] = [
        ...pools[diffIdx].unaryStrong,
        ...pools[diffIdx].unaryMedium.filter((x) => x.kind !== 'not_in_room'),
        ...pools[diffIdx].relational,
        ...pools[diffIdx].unaryMedium.filter((x) => x.kind === 'not_in_room'),
      ].filter((x) => !usedKeys.has(predKey(x)));

      if (allExtra.length === 0) break;

      const targetPos = positions[diffIdx];
      const badSol: Placements =
        sols[0][cast[diffIdx].id].row === targetPos.row &&
        sols[0][cast[diffIdx].id].col === targetPos.col
          ? sols[1]
          : sols[0];
      const badCell = badSol[cast[diffIdx].id];

      let bestPred: CluePredicate | null = null;
      for (const pred of allExtra) {
        if (
          pred.kind === 'in_room' ||
          pred.kind === 'on_furniture' ||
          pred.kind === 'next_to_furniture' ||
          pred.kind === 'not_in_room'
        ) {
          if (!checkUnaryPredicate(board, badCell, pred)) {
            bestPred = pred;
            break;
          }
        } else if (pred.kind === 'relative_to') {
          const other = badSol[pred.targetId];
          if (other) {
            const holds =
              (pred.dir === 'right' && badCell.col > other.col) ||
              (pred.dir === 'left' && badCell.col < other.col) ||
              (pred.dir === 'above' && badCell.row < other.row) ||
              (pred.dir === 'below' && badCell.row > other.row);
            if (!holds) {
              bestPred = pred;
              break;
            }
          }
        } else if (pred.kind === 'next_to_person') {
          const other = badSol[pred.targetId];
          if (other && Math.abs(badCell.row - other.row) + Math.abs(badCell.col - other.col) !== 1) {
            bestPred = pred;
            break;
          }
        } else if (pred.kind === 'alone_in_room') {
          const badRoom = roomGrid[badCell.row][badCell.col];
          const count = Object.values(badSol).filter((pos) => roomGrid[pos.row][pos.col] === badRoom).length;
          if (count !== 1) {
            bestPred = pred;
            break;
          }
        }
      }

      if (!bestPred) bestPred = allExtra[0];
      if (chosenPreds[diffIdx].filter((x) => x.kind !== 'victim').length >= maxPreds) {
        const weakestIdx = chosenPreds[diffIdx].findIndex((x) => x.kind === 'not_in_room');
        if (weakestIdx !== -1) chosenPreds[diffIdx].splice(weakestIdx, 1);
        else {
          // Try pinning a different suspect that disagrees in the same swap
          const altIdx = cast.findIndex((c, idx) => {
            if (idx === diffIdx) return false;
            const a = sols[0][c.id];
            const b = sols[1][c.id];
            const canAdd = chosenPreds[idx].filter((x) => x.kind !== 'victim').length < maxPreds;
            return canAdd && (!a || !b || a.row !== b.row || a.col !== b.col);
          });
          if (altIdx === -1) break;
          const altUsed = new Set(chosenPreds[altIdx].map(predKey));
          const altCand = [
            ...pools[altIdx].unaryStrong,
            ...pools[altIdx].unaryMedium.filter((x) => x.kind !== 'not_in_room'),
            ...pools[altIdx].relational,
          ].find((x) => !altUsed.has(predKey(x)));
          if (!altCand) break;
          chosenPreds[altIdx].push(altCand);
          continue;
        }
      }
      chosenPreds[diffIdx].push(bestPred);
    }

    if (unique) {
      refreshSuspects();
      return caseDef;
    }
  }

  // Ultra-reliable fallback
  const fallbackRand = mulberry32(seed + 99991);
  const { rooms, roomGrid } = buildRoomGrid(gridSize, gridCols, venue, fallbackRand);
  const { furniture, rugCells, blockedSet } = populateFurniture(
    gridSize,
    gridCols,
    venue,
    rooms,
    roomGrid,
    fallbackRand
  );
  const fallbackPlacement = generateValidPositions(gridSize, gridCols, roomGrid, blockedSet, fallbackRand) ?? {
    positions: Array.from({ length: gridSize }, (_, i) => ({ row: i, col: i })),
    victimIdx: 0,
    killerIdx: 1,
  };
  const { positions, victimIdx } = fallbackPlacement;
  const allChars: CharacterPreset[] = [...SUSPECT_POOL, VICTIM_PRESET];
  const cast: CharacterPreset[] = shuffle(allChars, fallbackRand).slice(0, gridSize);
  const victimName = cast[victimIdx].name;
  const roomsById = new Map(rooms.map((r) => [r.id, r]));
  const namesById = new Map(cast.map((c) => [c.id, c.name]));
  const rawFallbackScenario = venue.scenarios[0].replace(/\{victim\}/g, victimName);

  const fallbackCase: CaseDef = {
    id: isGenerated ? `gen-${caseNumber}-${seed}` : `level-${String(caseNumber).padStart(3, '0')}`,
    number: caseNumber,
    title: isBoss ? venue.bossTitles[0] : venue.titles[0],
    location: isBoss ? venue.bossLocation : venue.location,
    scenario: isBoss ? `Boss Case · ${rawFallbackScenario}` : rawFallbackScenario,
    difficulty,
    isBoss,
    gridSize,
    gridCols: gridCols !== gridSize ? gridCols : undefined,
    rooms,
    roomGrid,
    furniture,
    rugCells: rugCells.length > 0 ? rugCells : undefined,
    isGenerated,
    suspects: cast.map((c, i) => {
      const me = positions[i];
      const preds: CluePredicate[] = i === victimIdx ? [{ kind: 'victim' }] : [];
      preds.push({ kind: 'in_room', roomId: roomGrid[me.row][me.col] });
      const prev = i > 0 ? positions[i - 1] : positions[1];
      const targetId = i > 0 ? cast[i - 1].id : cast[1].id;
      preds.push({
        kind: 'relative_to',
        targetId,
        dir: me.col > prev.col ? 'right' : 'left',
      });
      return {
        id: c.id,
        name: c.name,
        gender: c.gender,
        isVictim: i === victimIdx,
        cardColor: c.cardColor,
        avatar: c.avatar,
        predicates: preds,
        clueParts: buildClueParts(preds, i === victimIdx, roomsById, namesById),
      };
    }),
  };
  return fallbackCase;
}

export const TOTAL_CAMPAIGN_LEVELS = 100;

const campaignCache = new Map<number, CaseDef>();

/** Lazy, cached, deterministic Level 1–100 generator */
export function getCampaignCase(levelNumber: number): CaseDef {
  const clamped = Math.max(1, Math.min(TOTAL_CAMPAIGN_LEVELS, Math.floor(levelNumber)));
  const cached = campaignCache.get(clamped);
  if (cached) return cached;

  const { gridSize, gridCols, isBoss, difficulty, venue } = getCampaignLevelMeta(clamped);
  const seed = Math.imul(clamped, 2654435761) ^ 0x9e3779b9;
  const generated = generateCaseWithSeed(
    clamped,
    seed >>> 0,
    gridSize,
    gridCols,
    venue,
    difficulty,
    isBoss,
    false
  );
  campaignCache.set(clamped, generated);
  return generated;
}

export interface CampaignLevelSummary {
  level: number;
  id: string;
  location: string;
  gridSize: number;
  gridCols: number;
  difficulty: CaseDifficulty;
  isBoss: boolean;
}

/** Lightweight metadata for all 100 levels (instant render in CaseDrawer without solving all 100) */
export const CAMPAIGN_SUMMARIES: CampaignLevelSummary[] = Array.from(
  { length: TOTAL_CAMPAIGN_LEVELS },
  (_, idx) => {
    const level = idx + 1;
    const { gridSize, gridCols, isBoss, difficulty, venue } = getCampaignLevelMeta(level);
    return {
      level,
      id: `level-${String(level).padStart(3, '0')}`,
      location: isBoss ? venue.bossLocation : venue.location,
      gridSize,
      gridCols,
      difficulty,
      isBoss,
    };
  }
);

/** Generates a custom mystery (supports 5–10 people, square or rectangular e.g. 6×7, 6×8, and all 12 venues) */
export function generateRandomCase(caseNumber: number, options?: GenerateOptions): CaseDef {
  const gridSize = Math.max(5, Math.min(10, options?.gridSize ?? 6));
  const extraCols =
    options?.extraCols !== undefined
      ? Math.max(0, Math.min(2, options.extraCols))
      : [0, 1, 2][Math.floor(Math.random() * 3)];
  const gridCols = Math.min(10, gridSize + extraCols);
  const venue =
    options?.venue && options.venue !== 'any'
      ? VENUES.find((v) => v.key === options.venue) ?? VENUES[0]
      : VENUES[Math.floor(Math.random() * VENUES.length)];
  const difficulty: CaseDifficulty =
    gridSize >= 9 || gridCols >= 10 ? 'Hard' : gridSize >= 7 || gridCols >= 8 ? 'Detective' : 'Classic';
  const seed = (Date.now() ^ Math.imul(caseNumber, 2246822519)) >>> 0;
  return generateCaseWithSeed(caseNumber, seed, gridSize, gridCols, venue, difficulty, gridSize === 10, true);
}
