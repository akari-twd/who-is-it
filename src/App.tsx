import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FolderOpen,
  HelpCircle,
  Lightbulb,
  MousePointer2,
  RotateCcw,
  Settings,
  ShieldAlert,
  Shuffle,
  Undo2,
  X as XIcon,
} from 'lucide-react';
import { CaseDrawer } from './components/CaseDrawer';
import { ClueCard } from './components/ClueCard';
import { GameBoard } from './components/GameBoard';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PoliceBadge } from './components/PoliceBadge';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { TilePickerModal } from './components/TilePickerModal';
import { VictoryModal } from './components/VictoryModal';
import {
  CAMPAIGN_SUMMARIES,
  GenerateOptions,
  generateRandomCase,
  getCampaignCase,
  TOTAL_CAMPAIGN_LEVELS,
} from './game/generator';
import {
  buildBoardIndex,
  computeLogicalHint,
  getGridDims,
  getSuspectLiveStatus,
  HintSuggestion,
  solveCase,
  SuspectLiveStatus,
  validatePlacements,
} from './game/solver';
import { sound } from './game/sound';
import { CaseDef, CaseProgress, CellCoord, GamePhase, Placements } from './game/types';

const STORAGE_PROGRESS_KEY = 'police_chief_progress_v2';
const STORAGE_SOUND_KEY = 'police_chief_sound_v1';
const STORAGE_ASSIST_KEY = 'police_chief_assist_v1';
const STORAGE_COORDS_KEY = 'police_chief_coords_v1';
const STORAGE_LEVEL_KEY = 'police_chief_level_v2';
const MAX_STRIKES = 3;

interface HistorySnapshot {
  placements: Placements;
  xMarks: string[];
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function loadProgress(): Record<string, CaseProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CaseProgress>;
  } catch {
    return {};
  }
}

function loadInitialLevel(): number {
  try {
    const raw = Number(localStorage.getItem(STORAGE_LEVEL_KEY));
    if (Number.isInteger(raw) && raw >= 1 && raw <= TOTAL_CAMPAIGN_LEVELS) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 1;
}

export default function App() {
  const [activeLevel, setActiveLevel] = useState<number | null>(() => loadInitialLevel());
  const [customCase, setCustomCase] = useState<CaseDef | null>(null);
  const [customCounter, setCustomCounter] = useState<number>(101);
  const [progress, setProgress] = useState<Record<string, CaseProgress>>(() => loadProgress());

  const [placements, setPlacements] = useState<Placements>({});
  const [xMarks, setXMarks] = useState<Set<string>>(() => new Set());
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [markMode, setMarkMode] = useState<boolean>(false);

  const [phase, setPhase] = useState<GamePhase>('PLAYING');
  const [strikesLeft, setStrikesLeft] = useState<number>(MAX_STRIKES);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const [rowConflicts, setRowConflicts] = useState<number[]>([]);
  const [colConflicts, setColConflicts] = useState<number[]>([]);
  const [failedSuspectIds, setFailedSuspectIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'error' | 'hint' | 'success'; text: string } | null>(null);
  const [activeHint, setActiveHint] = useState<HintSuggestion | null>(null);
  const [blockedShakeCell, setBlockedShakeCell] = useState<string | null>(null);
  const [murdererId, setMurdererId] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [pickerCell, setPickerCell] = useState<CellCoord | null>(null);
  const [hoveredSuspectId, setHoveredSuspectId] = useState<string | null>(null);
  const [showCoords, setShowCoords] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_COORDS_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [assistMode, setAssistMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ASSIST_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SOUND_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const shakeTimeoutRef = useRef<number | null>(null);

  const activeCase = useMemo<CaseDef>(() => {
    if (customCase) return customCase;
    return getCampaignCase(activeLevel ?? 1);
  }, [customCase, activeLevel]);

  const { rows: boardRows, cols: boardCols } = useMemo(
    () => getGridDims(activeCase),
    [activeCase]
  );

  const victimName = useMemo(
    () => activeCase.suspects.find((s) => s.isVictim)?.name ?? 'the victim',
    [activeCase]
  );

  useEffect(() => {
    if (activeLevel != null) {
      try {
        localStorage.setItem(STORAGE_LEVEL_KEY, String(activeLevel));
      } catch {
        // ignore storage errors
      }
    }
  }, [activeLevel]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ASSIST_KEY, String(assistMode));
    } catch {
      // ignore storage errors
    }
  }, [assistMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COORDS_KEY, String(showCoords));
    } catch {
      // ignore storage errors
    }
  }, [showCoords]);

  useEffect(() => {
    sound.enabled = soundEnabled;
    try {
      localStorage.setItem(STORAGE_SOUND_KEY, String(soundEnabled));
    } catch {
      // ignore storage errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const boardMeta = useMemo(() => buildBoardIndex(activeCase), [activeCase]);

  const uniqueSolution = useMemo(() => {
    const sols = solveCase(activeCase, 1);
    return sols[0] ?? {};
  }, [activeCase]);

  const activeAssistSuspectId = selectedSuspectId ?? hoveredSuspectId;

  const liveStatusBySuspect = useMemo(() => {
    const map: Record<string, SuspectLiveStatus> = {};
    for (const s of activeCase.suspects) {
      map[s.id] = getSuspectLiveStatus(activeCase, boardMeta, s, placements);
    }
    return map;
  }, [activeCase, boardMeta, placements]);

  useEffect(() => {
    if (phase !== 'PLAYING' && phase !== 'ACCUSE') return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, activeCase.id]);

  const clearValidationHighlights = useCallback(() => {
    setRowConflicts([]);
    setColConflicts([]);
    setFailedSuspectIds([]);
  }, []);

  const resetCaseState = useCallback(() => {
    setPlacements({});
    setXMarks(new Set());
    setHistory([]);
    setSelectedSuspectId(null);
    setMarkMode(false);
    setPhase('PLAYING');
    setStrikesLeft(MAX_STRIKES);
    setHintsUsed(0);
    setElapsedSec(0);
    setRowConflicts([]);
    setColConflicts([]);
    setFailedSuspectIds([]);
    setFeedback(null);
    setActiveHint(null);
    setMurdererId(null);
    setHoveredSuspectId(null);
    setPickerCell(null);
    setModalOpen(false);
  }, []);

  const selectLevel = useCallback(
    (levelNumber: number) => {
      const clamped = Math.max(1, Math.min(TOTAL_CAMPAIGN_LEVELS, levelNumber));
      setCustomCase(null);
      setActiveLevel(clamped);
      resetCaseState();
    },
    [resetCaseState]
  );

  const handleGenerateRandom = useCallback(
    (options?: GenerateOptions) => {
      const randomSize = options?.gridSize ?? [5, 6, 7, 8, 9, 10][Math.floor(Math.random() * 6)];
      const generated = generateRandomCase(customCounter, {
        gridSize: randomSize,
        extraCols: options?.extraCols,
        venue: options?.venue ?? 'any',
      });
      setCustomCounter((n) => n + 1);
      setActiveLevel(null);
      setCustomCase(generated);
      resetCaseState();
      sound.place();
    },
    [customCounter, resetCaseState]
  );

  const pushHistory = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-30),
      { placements: { ...placements }, xMarks: Array.from(xMarks) },
    ]);
  }, [placements, xMarks]);

  const triggerBlockedShake = useCallback((row: number, col: number) => {
    sound.blocked();
    const key = `${row},${col}`;
    setBlockedShakeCell(key);
    setFeedback({
      tone: 'error',
      text: 'Blocked spot — no standing on tables, shelves, plants, trees, fountains, or umbrellas.',
    });
    if (shakeTimeoutRef.current) window.clearTimeout(shakeTimeoutRef.current);
    shakeTimeoutRef.current = window.setTimeout(() => {
      setBlockedShakeCell(null);
    }, 320);
  }, []);

  const placeSuspectAt = useCallback(
    (suspectId: string, row: number, col: number) => {
      if (phase !== 'PLAYING') return;
      if (boardMeta[row][col].blocked) {
        triggerBlockedShake(row, col);
        return;
      }

      const prevPos = placements[suspectId];
      if (prevPos && prevPos.row === row && prevPos.col === col) {
        setSelectedSuspectId(null);
        return;
      }

      pushHistory();
      clearValidationHighlights();
      setActiveHint(null);
      setFeedback(null);

      setPlacements((prev) => {
        const next: Placements = { ...prev };
        const existingId = Object.keys(next).find(
          (id) => id !== suspectId && next[id].row === row && next[id].col === col
        );
        if (existingId) {
          if (prev[suspectId]) {
            next[existingId] = prev[suspectId];
          } else {
            delete next[existingId];
          }
        }
        next[suspectId] = { row, col };
        return next;
      });

      setXMarks((prev) => {
        const key = `${row},${col}`;
        if (!prev.has(key)) return prev;
        const copy = new Set(prev);
        copy.delete(key);
        return copy;
      });

      setSelectedSuspectId(null);
      sound.place();
    },
    [phase, boardMeta, placements, pushHistory, clearValidationHighlights, triggerBlockedShake]
  );

  const removeSuspectFromBoard = useCallback(
    (suspectId: string) => {
      if (phase !== 'PLAYING' || !placements[suspectId]) return;
      pushHistory();
      clearValidationHighlights();
      setActiveHint(null);
      setPlacements((prev) => {
        const next = { ...prev };
        delete next[suspectId];
        return next;
      });
      if (selectedSuspectId === suspectId) {
        setSelectedSuspectId(null);
      }
      sound.pickup();
    },
    [phase, placements, pushHistory, clearValidationHighlights, selectedSuspectId]
  );

  const toggleXMark = useCallback(
    (row: number, col: number) => {
      if (phase !== 'PLAYING') return;
      if (boardMeta[row][col].blocked) return;
      const occupied = Object.values(placements).some((p) => p.row === row && p.col === col);
      if (occupied) return;

      pushHistory();
      const key = `${row},${col}`;
      setXMarks((prev) => {
        const next = new Set(prev);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
      sound.markX();
    },
    [phase, boardMeta, placements, pushHistory]
  );

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (phase !== 'PLAYING') return;

      if (markMode) {
        toggleXMark(row, col);
        return;
      }

      const occupantId = Object.keys(placements).find(
        (id) => placements[id].row === row && placements[id].col === col
      );

      if (selectedSuspectId) {
        if (occupantId === selectedSuspectId) {
          removeSuspectFromBoard(selectedSuspectId);
          return;
        }
        placeSuspectAt(selectedSuspectId, row, col);
        return;
      }

      if (boardMeta[row][col].blocked) {
        triggerBlockedShake(row, col);
        return;
      }

      // Open popup showing who can be placed on this tile (or remove current occupant / mark X)
      setPickerCell({ row, col });
      sound.pickup();
    },
    [
      phase,
      markMode,
      toggleXMark,
      placements,
      selectedSuspectId,
      removeSuspectFromBoard,
      placeSuspectAt,
      boardMeta,
      triggerBlockedShake,
    ]
  );

  const handleSelectCard = useCallback(
    (suspectId: string) => {
      if (phase !== 'PLAYING') return;
      setMarkMode(false);
      setSelectedSuspectId((prev) => {
        const next = prev === suspectId ? null : suspectId;
        if (next) sound.pickup();
        return next;
      });
    },
    [phase]
  );

  const handleUndo = useCallback(() => {
    if (phase !== 'PLAYING' || history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setPlacements(last.placements);
    setXMarks(new Set(last.xMarks));
    clearValidationHighlights();
    setActiveHint(null);
    setFeedback(null);
    sound.pickup();
  }, [phase, history, clearValidationHighlights]);

  const handleHint = useCallback(() => {
    if (phase !== 'PLAYING') return;

    if (activeHint) {
      placeSuspectAt(activeHint.suspectId, activeHint.targetCell.row, activeHint.targetCell.col);
      setFeedback({
        tone: 'hint',
        text: `Placed ${activeCase.suspects.find((s) => s.id === activeHint.suspectId)?.name ?? 'suspect'} based on the hint.`,
      });
      return;
    }

    const suggestion = computeLogicalHint(activeCase, placements, uniqueSolution);
    if (!suggestion) return;

    setHintsUsed((h) => h + 1);
    setActiveHint(suggestion);
    setSelectedSuspectId(suggestion.suspectId);
    setMarkMode(false);
    setFeedback({
      tone: 'hint',
      text: `${suggestion.message} (Tap Hint again to place.)`,
    });
    sound.hint();
  }, [phase, activeHint, activeCase, placements, uniqueSolution, placeSuspectAt]);

  const handleCheckCase = useCallback(() => {
    if (phase !== 'PLAYING') return;
    const result = validatePlacements(activeCase, placements);

    if (!result.isComplete) {
      setFeedback({ tone: 'info', text: result.summaryMessage });
      sound.blocked();
      return;
    }

    if (result.isValid && result.murdererId) {
      clearValidationHighlights();
      setActiveHint(null);
      setSelectedSuspectId(null);
      setMurdererId(result.murdererId);
      setPhase('ACCUSE');
      setFeedback({
        tone: 'success',
        text: `Everyone is placed! Who was alone with ${victimName}? Tap the killer!`,
      });
      sound.boardSolved();
      return;
    }

    setRowConflicts(result.rowConflicts);
    setColConflicts(result.colConflicts);
    setFailedSuspectIds(result.failedClueSuspectIds);
    setFeedback({ tone: 'error', text: result.summaryMessage });
    sound.mistake();

    setStrikesLeft((prev) => {
      const next = prev - 1;
      if (next <= 0) {
        setPhase('GAME_OVER');
        setModalOpen(true);
      }
      return Math.max(0, next);
    });
  }, [phase, activeCase, placements, clearValidationHighlights, victimName]);

  const handleAccuse = useCallback(
    (suspectId: string) => {
      if (phase !== 'ACCUSE' || !murdererId) return;

      if (suspectId === murdererId) {
        setPhase('VICTORY');
        setModalOpen(true);
        const mistakesUsed = MAX_STRIKES - strikesLeft;
        const isPerfect = mistakesUsed === 0 && hintsUsed === 0;
        setFeedback({
          tone: 'success',
          text: `Case Closed! ${activeCase.suspects.find((s) => s.id === suspectId)?.name ?? 'The culprit'} was arrested.`,
        });
        setProgress((prev) => {
          const existing = prev[activeCase.id];
          const bestTime =
            existing?.bestTimeSec != null
              ? Math.min(existing.bestTimeSec, elapsedSec)
              : elapsedSec;
          return {
            ...prev,
            [activeCase.id]: {
              solved: true,
              bestTimeSec: bestTime,
              perfectSolve: Boolean(existing?.perfectSolve || isPerfect),
              murdererId,
            },
          };
        });
        sound.victory();
      } else {
        const accusedName = activeCase.suspects.find((s) => s.id === suspectId)?.name ?? 'That suspect';
        setFeedback({
          tone: 'error',
          text: `${accusedName} wasn't alone with ${victimName}. Check who shares ${victimName}'s highlighted area!`,
        });
        sound.mistake();
        setStrikesLeft((prev) => {
          const next = prev - 1;
          if (next <= 0) {
            setPhase('GAME_OVER');
            setModalOpen(true);
          }
          return Math.max(0, next);
        });
      }
    },
    [phase, murdererId, strikesLeft, hintsUsed, activeCase, elapsedSec, victimName]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setSelectedSuspectId(null);
        setPickerCell(null);
        setDrawerOpen(false);
        setModalOpen(false);
        setHelpOpen(false);
        setSettingsOpen(false);
      } else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey || !e.shiftKey)) {
        if (phase === 'PLAYING') {
          e.preventDefault();
          handleUndo();
        }
      } else if (e.key === 'x' || e.key === 'X') {
        if (phase === 'PLAYING') {
          setMarkMode((m) => !m);
          setSelectedSuspectId(null);
        }
      } else if (e.key === 'h' || e.key === 'H') {
        if (phase === 'PLAYING') {
          handleHint();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleUndo, handleHint]);

  const placedCount = Object.keys(placements).length;
  const totalSuspects = activeCase.suspects.length;
  const allPlaced = placedCount === totalSuspects;

  const murdererSuspect = useMemo(
    () => activeCase.suspects.find((s) => s.id === murdererId) ?? null,
    [activeCase, murdererId]
  );

  const victimRoomName = useMemo(() => {
    const victim = activeCase.suspects.find((s) => s.isVictim);
    if (!victim || !placements[victim.id]) return 'room';
    const coord = placements[victim.id];
    const roomId = activeCase.roomGrid[coord.row][coord.col];
    return activeCase.rooms.find((r) => r.id === roomId)?.name ?? 'room';
  }, [activeCase, placements]);

  const hasPrevLevel = activeLevel != null && activeLevel > 1;
  const hasNextLevel = activeLevel != null && activeLevel < TOTAL_CAMPAIGN_LEVELS;
  const solvedTotal = CAMPAIGN_SUMMARIES.filter((c) => progress[c.id]?.solved).length;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#ECEFF3] text-[#1A1D24]">
      {/* Compact Single-Row Header (fits cleanly on 360px phones) */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[#F7F9FC]/95 backdrop-blur-sm border-b-2 border-[#181B20]/12">
        <div className="max-w-[1220px] mx-auto px-2.5 sm:px-6 py-2 flex items-center justify-between gap-2">
          {/* Badge */}
          <div className="flex items-center gap-2 shrink-0">
            <PoliceBadge className="w-9 h-9 sm:w-11 sm:h-11 shrink-0" />
            <span className="hidden md:block font-display text-lg font-extrabold tracking-tight text-[#14233C] whitespace-nowrap">
              Police Chief
            </span>
          </div>

          {/* Timer + 3 Strike Dots */}
          <div className="flex items-center gap-2 px-2.5 sm:px-3.5 py-1 bg-white rounded-[10px] border-[2px] sm:border-[2.5px] border-[#1D222B] tactile-card shrink-0">
            <AlarmClock className="w-5 h-5 sm:w-6 sm:h-6 text-[#C62828] shrink-0 stroke-[2.4]" aria-hidden="true" />
            <div className="flex flex-col items-center leading-none">
              <span
                className="font-mono-num text-[17px] sm:text-[21px] font-bold tracking-tight text-[#1A1D24]"
                aria-label={`Elapsed time ${formatTimer(elapsedSec)}`}
              >
                {formatTimer(elapsedSec)}
              </span>
              <div
                className="flex items-center gap-1.5 mt-0.5 sm:mt-1"
                aria-label={`${strikesLeft} of ${MAX_STRIKES} strikes remaining`}
              >
                {Array.from({ length: MAX_STRIKES }, (_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-colors ${
                      i < strikesLeft ? 'bg-[#C62828]' : 'bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Settings + Levels */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              title="Settings"
              className="w-9 h-9 rounded-[9px] bg-white hover:bg-slate-100 border-2 border-[#232730] flex items-center justify-center text-[#1D222B] transition-colors shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-2.5 sm:px-4 h-9 rounded-[9px] bg-[#3EB649] hover:bg-[#339E3D] active:translate-y-[1px] text-white font-display font-bold text-xs sm:text-sm tracking-wide border-2 border-[#1F5E24] tactile-card flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
            >
              <FolderOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>
                {solvedTotal}/{TOTAL_CAMPAIGN_LEVELS}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Mobile-First Workbench */}
      <main className="flex-1 w-full max-w-[1220px] mx-auto overflow-x-clip touch-pan-y px-2.5 sm:px-6 pt-2.5 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:py-5">
        {/* Mobile Case Title & Nav Strip (clean, compact, ZERO dropdowns) */}
        <div className="lg:hidden flex items-center justify-between gap-2 mb-2 px-0.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-[15px] font-extrabold text-[#181B20] truncate">
                {activeLevel != null ? `Lv ${activeLevel}` : 'Custom'} · {activeCase.location}
              </span>
              {activeCase.isBoss && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold uppercase text-[#9E2424] shrink-0">
                  <ShieldAlert className="w-3 h-3" />
                  Hard
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-slate-500 truncate">
              {boardRows}×{boardCols} · {placedCount}/{totalSuspects} placed · Alone with {victimName}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={!hasPrevLevel}
              onClick={() => hasPrevLevel && selectLevel(activeLevel - 1)}
              aria-label="Previous level"
              className="w-8 h-8 rounded-[8px] bg-white border-2 border-[#232730]/75 flex items-center justify-center disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!hasNextLevel}
              onClick={() => hasNextLevel && selectLevel(activeLevel + 1)}
              aria-label="Next level"
              className="w-8 h-8 rounded-[8px] bg-white border-2 border-[#232730]/75 flex items-center justify-center disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="How to play"
              className="w-8 h-8 rounded-[8px] bg-white border-2 border-[#1D4480]/60 text-[#1D4480] flex items-center justify-center"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Rules Banner */}
        <div className="hidden lg:flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mb-4 text-center">
          <p className="text-[14.5px] font-bold text-[#3C424E]">
            One person per row &amp; column <span aria-hidden="true">·</span> Avoid blocked obstacles <span aria-hidden="true">·</span> Murderer is alone with {victimName}
          </p>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-[#1D4480] hover:text-[#11274E] underline underline-offset-2 whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            How to play
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(440px,540px)_1fr] gap-3.5 sm:gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Interactive Floorplan & Controls */}
          <section aria-label="Floorplan Grid" className="flex flex-col">
            <GameBoard
              caseDef={activeCase}
              placements={placements}
              xMarks={xMarks}
              selectedSuspectId={selectedSuspectId}
              markMode={markMode}
              phase={phase}
              rowConflicts={rowConflicts}
              colConflicts={colConflicts}
              failedSuspectIds={failedSuspectIds}
              hintCell={activeHint?.targetCell ?? null}
              blockedShakeCell={blockedShakeCell}
              murdererId={murdererId}
              assistMode={assistMode}
              activeAssistSuspectId={activeAssistSuspectId}
              showCoords={showCoords}
              onCellClick={handleCellClick}
              onCellRightClick={toggleXMark}
              onDropSuspect={placeSuspectAt}
              onDragStartSuspect={(id) => {
                setMarkMode(false);
                setSelectedSuspectId(id);
              }}
              onAccuseSuspect={handleAccuse}
            />

            {/* Thumb-Friendly Tactical Action Bar */}
            <div className="mt-2.5 sm:mt-4 w-full max-w-[540px] mx-auto pl-4 sm:pl-5 space-y-2">
              {/* Row 1: Place/Mark X toggle + Primary Check button */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center p-0.5 sm:p-1 bg-[#DCE1E8] rounded-[9px] border border-[#232730]/15 shrink-0">
                  <button
                    type="button"
                    disabled={phase !== 'PLAYING'}
                    onClick={() => setMarkMode(false)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-[7px] text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                      !markMode
                        ? 'bg-white text-[#181B20] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    } disabled:opacity-50`}
                  >
                    <MousePointer2 className="w-3.5 h-3.5" />
                    Place
                  </button>
                  <button
                    type="button"
                    disabled={phase !== 'PLAYING'}
                    onClick={() => {
                      setMarkMode(true);
                      setSelectedSuspectId(null);
                    }}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-[7px] text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                      markMode
                        ? 'bg-white text-[#181B20] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    } disabled:opacity-50`}
                  >
                    <XIcon className="w-3.5 h-3.5 stroke-[2.8]" />
                    Mark ×
                  </button>
                </div>

                {phase === 'PLAYING' && (
                  <button
                    type="button"
                    onClick={handleCheckCase}
                    className={`flex-1 sm:flex-none px-3.5 sm:px-4 py-2 rounded-[9px] font-display font-bold text-xs sm:text-sm border-2 tactile-card flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                      allPlaced
                        ? 'bg-[#3EB649] hover:bg-[#339E3D] text-white border-[#1F5E24]'
                        : 'bg-[#1D4480] hover:bg-[#163668] text-white border-[#11274E]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {allPlaced ? 'Check Solution' : `Check (${placedCount}/${totalSuspects})`}
                  </button>
                )}

                {(phase === 'VICTORY' || phase === 'GAME_OVER') && (
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-[9px] bg-[#1D4480] hover:bg-[#163668] text-white font-display font-bold text-xs sm:text-sm border-2 border-[#11274E] tactile-card transition-colors whitespace-nowrap"
                  >
                    View Summary
                  </button>
                )}
              </div>

              {/* Row 2: 4 Equal Utility Buttons */}
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  disabled={phase !== 'PLAYING'}
                  onClick={() => setAssistMode((v) => !v)}
                  className={`py-2 px-1 rounded-[9px] border-2 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap disabled:opacity-40 ${
                    assistMode
                      ? 'bg-[#EAF8EC] border-[#248A3D] text-[#175B28]'
                      : 'bg-white border-[#232730]/80 text-[#181B20] hover:bg-slate-50'
                  }`}
                >
                  {assistMode ? <Eye className="w-3.5 h-3.5 shrink-0" /> : <EyeOff className="w-3.5 h-3.5 shrink-0" />}
                  <span>Assist</span>
                </button>
                <button
                  type="button"
                  disabled={phase !== 'PLAYING' || history.length === 0}
                  onClick={handleUndo}
                  className="py-2 px-1 rounded-[9px] bg-white hover:bg-slate-50 border-2 border-[#232730]/80 text-[11px] sm:text-xs font-bold text-[#181B20] flex items-center justify-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap"
                >
                  <Undo2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  disabled={phase !== 'PLAYING'}
                  onClick={handleHint}
                  className="py-2 px-1 rounded-[9px] bg-white hover:bg-amber-50 border-2 border-[#232730]/80 text-[11px] sm:text-xs font-bold text-[#181B20] flex items-center justify-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{activeHint ? 'Place' : 'Hint'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetCaseState}
                  className="py-2 px-1 rounded-[9px] bg-white hover:bg-slate-50 border-2 border-[#232730]/80 text-[11px] sm:text-xs font-bold text-[#181B20] flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Case Info (desktop) + Suspect Clue Cards */}
          <section aria-label="Suspect Clues" className="flex flex-col">
            {/* Desktop Case Title & Navigation */}
            <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-300/80">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#181B20] truncate">
                    {activeLevel != null ? `Level ${activeLevel}` : `Custom Case`}: {activeCase.title}
                  </h1>
                  {activeCase.isBoss && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-[#9E2424] shrink-0">
                      <ShieldAlert className="w-4 h-4" />
                      Hard Boss
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 mt-0.5">
                  {activeCase.location && (
                    <>
                      <span className="font-bold text-[#1D4480]">{activeCase.location}</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>{activeCase.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeCase.suspects.length} people ({boardRows}×{boardCols})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {placedCount}/{totalSuspects} placed
                  </span>
                  {progress[activeCase.id]?.solved && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#1E7A38]">Closed</span>
                    </>
                  )}
                </div>
                {activeCase.scenario && (
                  <p className="text-[13px] text-slate-600 mt-1.5 leading-snug max-w-xl">
                    {activeCase.scenario}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!hasPrevLevel}
                  onClick={() => hasPrevLevel && selectLevel(activeLevel - 1)}
                  aria-label="Previous level"
                  className="w-9 h-9 rounded-[9px] bg-white hover:bg-slate-50 border-2 border-[#232730]/75 flex items-center justify-center text-[#181B20] disabled:opacity-35 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!hasNextLevel}
                  onClick={() => hasNextLevel && selectLevel(activeLevel + 1)}
                  aria-label="Next level"
                  className="w-9 h-9 rounded-[9px] bg-white hover:bg-slate-50 border-2 border-[#232730]/75 flex items-center justify-center text-[#181B20] disabled:opacity-35 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateRandom()}
                  title="Generate a random mystery in a different place"
                  className="px-3 h-9 rounded-[9px] bg-white hover:bg-slate-50 border-2 border-[#232730]/75 text-xs font-bold text-[#181B20] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#1D4480]" />
                  Random
                </button>
              </div>
            </div>

            {/* Dynamic Deduction / Accusation Banner */}
            {feedback && (
              <div
                role="status"
                className={`mb-2.5 sm:mb-3.5 px-3 py-2 sm:py-2.5 rounded-[10px] border-2 text-[12.5px] sm:text-[13.5px] font-semibold flex items-center justify-between gap-2 animate-pop-in ${
                  feedback.tone === 'error'
                    ? 'bg-[#FDECEC] border-[#C62828] text-[#8E1B1B]'
                    : feedback.tone === 'success'
                      ? 'bg-[#EAF8EC] border-[#248A3D] text-[#175B28]'
                      : feedback.tone === 'hint'
                        ? 'bg-[#FEF7E0] border-[#C98A1A] text-[#7A5109]'
                        : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                <span>{feedback.text}</span>
                {phase === 'PLAYING' && (
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    aria-label="Dismiss message"
                    className="shrink-0 opacity-60 hover:opacity-100"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Helper prompt when a suspect is selected */}
            {phase === 'PLAYING' && selectedSuspectId && !feedback && (
              <div className="mb-2.5 px-3 py-1.5 rounded-[9px] bg-white border border-slate-300 text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>
                  Placing{' '}
                  <strong className="text-[#1D4480]">
                    {activeCase.suspects.find((s) => s.id === selectedSuspectId)?.name}
                  </strong>{' '}
                  — tap any open square.
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSuspectId(null)}
                  className="text-slate-500 hover:text-slate-900 font-bold ml-2 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Compact 2-Column Suspect Polaroid Clue Cards Grid on Phones & Desktop */}
            <div className="grid grid-cols-1 min-[390px]:grid-cols-2 gap-2 sm:gap-3">
              {activeCase.suspects.map((suspect) => (
                <ClueCard
                  key={suspect.id}
                  suspect={suspect}
                  isPlaced={Boolean(placements[suspect.id])}
                  isSelected={selectedSuspectId === suspect.id}
                  isError={failedSuspectIds.includes(suspect.id)}
                  isHinted={activeHint?.suspectId === suspect.id}
                  phase={phase}
                  assistMode={assistMode}
                  liveStatus={liveStatusBySuspect[suspect.id]}
                  onSelect={handleSelectCard}
                  onHoverStart={(id) => setHoveredSuspectId(id)}
                  onHoverEnd={() => setHoveredSuspectId(null)}
                  onDragStart={(id) => {
                    setMarkMode(false);
                    setSelectedSuspectId(id);
                  }}
                  onRemoveFromBoard={removeSuspectFromBoard}
                  onAccuse={handleAccuse}
                />
              ))}
            </div>

            {/* Quiet tip */}
            <p className="mt-3 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
              Tip: Start with any card showing <strong>1 spot left</strong>. Tap a card then tap a square on the grid, or use <strong>Mark ×</strong> to cross out spots.
            </p>
          </section>
        </div>
      </main>

      {/* Case Files Drawer (100 Levels + Custom, Zero Dropdowns) */}
      <CaseDrawer
        open={drawerOpen}
        activeLevel={activeLevel}
        activeCaseId={activeCase.id}
        progress={progress}
        onSelectLevel={selectLevel}
        onGenerateRandom={handleGenerateRandom}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Visual How to Play Guide */}
      <HowToPlayModal open={helpOpen} victimName={victimName} onClose={() => setHelpOpen(false)} />

      {/* Victory / Game Over Modal */}
      <VictoryModal
        open={modalOpen}
        type={phase === 'GAME_OVER' ? 'GAME_OVER' : 'VICTORY'}
        caseDef={activeCase}
        murderer={murdererSuspect}
        victimName={victimName}
        victimRoomName={victimRoomName}
        elapsedSec={elapsedSec}
        mistakesUsed={MAX_STRIKES - strikesLeft}
        hintsUsed={hintsUsed}
        hasNextCase={hasNextLevel}
        onNextCase={() => {
          if (hasNextLevel) selectLevel(activeLevel + 1);
        }}
        onReplay={resetCaseState}
        onRandomCase={() => handleGenerateRandom()}
        onClose={() => setModalOpen(false)}
      />

      {/* Tap-Tile Suspect Picker Popup */}
      <TilePickerModal
        open={Boolean(pickerCell)}
        cell={pickerCell}
        caseDef={activeCase}
        boardMeta={boardMeta}
        placements={placements}
        isMarkedX={pickerCell ? xMarks.has(`${pickerCell.row},${pickerCell.col}`) : false}
        onPlaceSuspect={placeSuspectAt}
        onRemoveSuspect={removeSuspectFromBoard}
        onToggleX={toggleXMark}
        onClose={() => setPickerCell(null)}
      />

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        soundEnabled={soundEnabled}
        assistMode={assistMode}
        showCoords={showCoords}
        solvedCount={solvedTotal}
        totalLevels={TOTAL_CAMPAIGN_LEVELS}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        onToggleAssist={() => setAssistMode((v) => !v)}
        onToggleCoords={() => setShowCoords((v) => !v)}
        onOpenHelp={() => setHelpOpen(true)}
        onResetBoard={resetCaseState}
        onResetAllProgress={() => {
          setProgress({});
          try {
            localStorage.removeItem(STORAGE_PROGRESS_KEY);
          } catch {
            // ignore storage errors
          }
          setFeedback({ tone: 'info', text: 'Saved progress cleared.' });
        }}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Offline PWA Notice */}
      <OfflineIndicator />
    </div>
  );
}
