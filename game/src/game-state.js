/**
 * 深夜当铺 · 听雨典当行 — 确定性状态容器、种子伪随机与进度核算
 */

import { CLUE_CATALOG, HOTSPOTS_BY_ROOM, ITEM_CATALOG } from './story-catalog.js';

/**
 * 确定性 Mulberry32 伪随机数生成器（默认 seed=1），确保雨丝、尘埃与截图帧 100% 可复现。
 */
export function createSeededRng(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 构建整局游戏的初始状态对象，字段严格对齐场景绘制与 HUD 渲染契约。
 */
export function createInitialGameState(seed = 1) {
  const numericSeed = Number.isFinite(Number(seed)) && Number(seed) > 0 ? Math.floor(Number(seed)) : 1;

  const inventory = ITEM_CATALOG.map((item) => ({
    id: item.id,
    name: item.name,
    shortTag: item.shortTag,
    description: item.description,
    owned: Boolean(item.initiallyOwned),
  }));

  return {
    seed: numericSeed,
    room: 'front_hall',
    phase: 'playing', // 'playing' | 'dialogue' | 'closeup' | 'ending'
    time: 0,
    elapsedSec: 0,
    dialogueTurns: 0,
    puzzlesSolved: 0,
    totalPuzzles: 6,
    cluesFound: 0,
    totalClues: CLUE_CATALOG.length,
    flags: {
      // 六大核心解谜进度
      cinnabarUsedOnTicket: false, // 谜题1：朱砂显字
      foundJadeMark: false, // 谜题2：玉佩验「砚」
      doorUnlocked: false, // 谜题3：铜匙启暗库
      mirrorBeamLit: false, // 谜题4：铜镜照壁龛
      boxOpened: false, // 谜题5：当票启檀木匣
      deedVerified: false, // 谜题6：朱砂验原契

      // 关键收集与叙事节点
      collectedCinnabar: false,
      collectedMirror: false,
      knowsVaultSecret: false,
      readSecretLedger: false,
      enteredVault: false,
      confrontedLedgerWarning: false,

      // NPC 记忆系统标志（6+ 显性反馈）
      triedDoorEarly: false,
      inspectedWindow: false,
      earlyStance: null, // 'trust' | 'guard' | 'measure' | null
      memoryTriggeredCount: 0,
      triggeredMemories: {},
    },
    clues: [],
    readCounts: {},
    inventory,
    selectedItem: null,
    hoveredHotspot: null,
    hoveredItem: null,
    hoveredChoice: -1,
    hoveredButton: null,
    focusedHotspotIndex: -1,
    cursor: {
      x: 640,
      y: 360,
      inside: false,
      mode: 'default', // 'default' | 'inspect' | 'talk' | 'use' | 'door'
      label: '',
    },
    player: {
      x: 520,
      y: 474,
      targetX: 520,
      targetY: 474,
      facing: -1,
      walkCycle: 0,
      moving: false,
    },
    pawnbrokerPose: 'calm', // 'calm' | 'alert' | 'moved' | 'revealing'
    doorOpenAmount: 0,
    doorTargetOpen: 0,
    beamIntensity: 0,
    boxOpenAmount: 0,
    actionFlash: null, // { text, tone, timer, duration }
    ripples: [], // { x, y, age, maxAge }
    dialogue: {
      speaker: '旁白',
      subtitle: '子时 · 听雨典当行',
      text: '子夜冷雨叩打瓦檐。黑衣女子沈素秋推门而入，将半枚青白双鲤玉佩与一张甲午泛黄当票轻轻推到柜台红灯之下。',
      memoryBadge: '',
      portraitMood: 'calm',
    },
    dialogueChoices: [],
    closeup: null,
    ending: null,
    shotMode: null,
    showClueDrawer: false,
  };
}

/**
 * 重新核算当前已解谜题数（满分 6）与已发现线索数（满分 7）。
 */
export function recountProgress(state) {
  const f = state.flags;
  const solvedChecks = [
    f.cinnabarUsedOnTicket,
    f.foundJadeMark,
    f.doorUnlocked,
    f.mirrorBeamLit,
    f.boxOpened,
    f.deedVerified,
  ];
  state.puzzlesSolved = solvedChecks.filter(Boolean).length;
  state.cluesFound = state.clues.length;
  return {
    puzzlesSolved: state.puzzlesSolved,
    cluesFound: state.cluesFound,
  };
}

/**
 * 收录一条线索（幂等，不重复追加），并同步刷新进度计数。
 */
export function addClue(state, clueId) {
  const exists = state.clues.some((c) => c.id === clueId);
  if (exists) return false;
  const catalogEntry = CLUE_CATALOG.find((c) => c.id === clueId);
  if (!catalogEntry) return false;
  state.clues.push({ ...catalogEntry });
  recountProgress(state);
  return true;
}

/**
 * 标记某项道具已获得。
 */
export function grantInventoryItem(state, itemId) {
  const slot = state.inventory.find((item) => item.id === itemId);
  if (!slot || slot.owned) return false;
  slot.owned = true;
  return true;
}

/**
 * 检查是否持有指定道具。
 */
export function hasInventoryItem(state, itemId) {
  const slot = state.inventory.find((item) => item.id === itemId);
  return Boolean(slot && slot.owned);
}

/**
 * 触发顶部即时反馈光条，让每次解谜或发现都有清晰视觉回馈。
 */
export function triggerActionFlash(state, text, tone = 'gold', duration = 2.8) {
  state.actionFlash = {
    text,
    tone, // 'gold' | 'jade' | 'cinnabar' | 'info'
    timer: 0,
    duration,
  };
}

/**
 * 格式化游玩耗时（MM:SS）。
 */
export function formatElapsedTime(sec) {
  const clamped = Math.max(0, Math.floor(Number(sec) || 0));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * 获取当前房间对应的全部交互热点。
 */
export function getCurrentRoomHotspots(state) {
  return HOTSPOTS_BY_ROOM[state.room] || HOTSPOTS_BY_ROOM.front_hall;
}
