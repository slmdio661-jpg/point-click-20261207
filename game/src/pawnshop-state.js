import { INITIAL_INVENTORY, OPENING_DIALOGUE } from './story-data.js';

export function createSeededRng(seed = 1) {
  let t = (Math.floor(Number(seed)) || 1) >>> 0;
  return function nextRandom() {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function formatDuration(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function recountSolvedPuzzles(state) {
  let count = 0;
  if (state.flags.decodedCipher) count += 1;
  if (state.flags.foundCarpMark) count += 1;
  if (state.flags.doorUnlocked) count += 1;
  state.puzzlesSolved = count;
  return count;
}

export function createInitialState(seed = 1, shotMode = null) {
  const numericSeed = Number.isFinite(Number(seed)) && Number(seed) > 0 ? Math.floor(Number(seed)) : 1;
  const state = {
    seed: numericSeed,
    shotMode: shotMode || null,
    time: 0,
    elapsedSec: 0,
    phase: 'playing',
    flags: {
      inspectedTicket: false,
      inspectedJade: false,
      foundCarpMark: false,
      askedTicket: false,
      askedRainNight: false,
      askedIdentity: false,
      triedDoorEarly: false,
      inspectedShelf: false,
      inspectedWindow: false,
      decodedCipher: false,
      knowsBackroomSecret: false,
      doorUnlocked: false,
      memoryTriggeredCount: 0,
      memorySeen: {},
    },
    dialogueTurns: 0,
    puzzlesSolved: 0,
    readCounts: {
      ticket: 0,
      jade: 0,
      door: 0,
      pawnbroker: 0,
      shelf: 0,
      window: 0,
    },
    selectedItem: null,
    inventory: INITIAL_INVENTORY.map((item) => ({ ...item })),
    player: {
      x: 475,
      y: 470,
      targetX: 475,
      targetY: 470,
      facing: -1,
      walkPhase: 0,
      walking: false,
      onArrive: null,
    },
    pawnbrokerPose: 'calm',
    hoveredHotspot: null,
    hoveredChoice: -1,
    hoveredItem: null,
    hoveredControl: null,
    cursor: {
      x: 640,
      y: 360,
      label: '',
      actionHint: '',
    },
    ripples: [],
    dialogue: {
      speaker: '典当人 · 沈素秋',
      portrait: 'shen',
      text: OPENING_DIALOGUE,
      memoryBadge: '',
    },
    dialogueChoices: [],
    closeup: null,
    doorOpenAmount: 0,
    doorTargetOpen: 0,
    unlockFlash: 0,
    ending: null,
    audioEnabled: true,
    focusedHotspotIndex: -1,
  };
  return state;
}
