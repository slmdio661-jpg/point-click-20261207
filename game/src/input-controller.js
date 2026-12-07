/**
 * 深夜当铺 · 听雨典当行 — 鼠标/键盘输入控制器、热点命中检测与即时步行交互
 */

import { handleDialogueSelection } from './dialogue-system.js';
import { getCurrentRoomHotspots } from './game-state.js';
import { getHudLayout } from './hud-renderer.js';
import {
  closeCloseup,
  enterVaultRoom,
  interactHotspot,
  returnToFrontHall,
  triggerHint,
} from './puzzle-engine.js';

function pointInRect(px, py, rect) {
  if (!rect) return false;
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function normalizeButtons(layout) {
  if (!layout || !layout.topButtons) return [];
  if (Array.isArray(layout.topButtons)) return layout.topButtons;
  return Object.entries(layout.topButtons).map(([id, rect]) => ({ id, ...rect }));
}

function getButtonLabel(id, state) {
  switch (id) {
    case 'hint':
      return '查看当前提示';
    case 'roomToggle':
      if (!state.flags.doorUnlocked) return '暗库尚未解锁';
      return state.room === 'front_hall' ? '前往 · 听雨暗库' : '返回 · 听雨前堂';
    case 'clues':
      return state.showClueDrawer ? '收起线索录' : '翻阅线索录';
    case 'replay':
      return '重新开始今夜';
    default:
      return '';
  }
}

/**
 * 在画布指定位置生成手绘点击水波纹。
 */
export function spawnClickRipple(state, x, y) {
  state.ripples.push({ x, y, age: 0, maxAge: 0.48 });
  if (state.ripples.length > 8) {
    state.ripples.shift();
  }
}

/**
 * 平滑步行并立即执行交互回调，避免拖沓等待，保持清脆节奏。
 */
export function walkAndAct(state, walkX, walkY, callback) {
  if (typeof walkX === 'number' && typeof walkY === 'number') {
    const dx = walkX - state.player.x;
    if (Math.abs(dx) > 2) {
      state.player.facing = dx >= 0 ? 1 : -1;
    }
    state.player.targetX = walkX;
    state.player.targetY = walkY;
    state.player.moving = Math.hypot(walkX - state.player.x, walkY - state.player.y) > 4;
  }
  if (typeof callback === 'function') {
    callback();
  }
}

/**
 * 将鼠标/触摸视口坐标换算到 1280×720 逻辑画布坐标。
 */
export function clientToCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / Math.max(1, rect.width);
  const scaleY = canvas.height / Math.max(1, rect.height);
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

/**
 * 命中检测并更新悬停态与自定义游标提示语。
 */
export function updateHoverState(state, x, y) {
  state.cursor.x = x;
  state.cursor.y = y;
  state.cursor.inside = true;

  const layout = getHudLayout(state) || {};
  state.hoveredButton = null;
  state.hoveredItem = null;
  state.hoveredChoice = -1;
  state.hoveredHotspot = null;

  // 1. 顶部 HUD 按钮
  const topButtons = normalizeButtons(layout);
  for (const btn of topButtons) {
    if (pointInRect(x, y, btn)) {
      state.hoveredButton = btn.id;
      state.cursor.mode = 'inspect';
      state.cursor.label = getButtonLabel(btn.id, state);
      return;
    }
  }

  // 2. 结局重玩按钮
  if (state.phase === 'ending') {
    if (pointInRect(x, y, layout.endingReplay)) {
      state.hoveredButton = 'replay';
      state.cursor.mode = 'inspect';
      state.cursor.label = '再入雨夜 · 体验其余结局';
      return;
    }
    state.cursor.mode = 'default';
    state.cursor.label = '';
    return;
  }

  // 3. 特写关闭按钮
  if (state.phase === 'closeup') {
    if (pointInRect(x, y, layout.closeupClose) || (layout.closeupPanel && !pointInRect(x, y, layout.closeupPanel))) {
      state.hoveredButton = 'closeupClose';
      state.cursor.mode = 'inspect';
      state.cursor.label = '收起细检';
      return;
    }
    state.cursor.mode = 'default';
    state.cursor.label = '细检中 · 点击外部或「收起」返回';
    return;
  }

  // 4. 线索抽屉打开时
  if (state.showClueDrawer) {
    if (pointInRect(x, y, layout.clueDrawerClose) || (layout.clueDrawer && !pointInRect(x, y, layout.clueDrawer))) {
      state.cursor.mode = 'inspect';
      state.cursor.label = '收起线索录';
      return;
    }
    state.cursor.mode = 'default';
    state.cursor.label = '听雨线索录';
    return;
  }

  // 5. 对话选项卡片
  if (state.phase === 'dialogue' && Array.isArray(layout.choiceCards)) {
    for (let i = 0; i < layout.choiceCards.length; i++) {
      const card = layout.choiceCards[i];
      if (pointInRect(x, y, card)) {
        state.hoveredChoice = i;
        state.cursor.mode = 'talk';
        state.cursor.label = '回应沈素秋';
        return;
      }
    }
    state.cursor.mode = 'talk';
    state.cursor.label = '请选择回应';
    return;
  }

  // 6. 底部 4 格道具栏
  if (Array.isArray(layout.inventorySlots)) {
    for (let i = 0; i < layout.inventorySlots.length; i++) {
      const slotRect = layout.inventorySlots[i];
      const item = state.inventory[i];
      if (item && pointInRect(x, y, slotRect)) {
        state.hoveredItem = item.id;
        if (!item.owned) {
          state.cursor.mode = 'default';
          state.cursor.label = `尚未寻得 · ${item.name}`;
        } else if (state.selectedItem === item.id) {
          state.cursor.mode = 'use';
          state.cursor.label = `取消选中 · ${item.name}`;
        } else {
          state.cursor.mode = 'use';
          state.cursor.label = `选用 · ${item.name}`;
        }
        return;
      }
    }
  }

  // 7. 当前房间场景热点
  const hotspots = getCurrentRoomHotspots(state);
  const selectedObj = state.selectedItem
    ? state.inventory.find((it) => it.id === state.selectedItem)
    : null;

  for (const hs of hotspots) {
    if (pointInRect(x, y, hs)) {
      state.hoveredHotspot = hs.id;
      if (selectedObj) {
        state.cursor.mode = 'use';
        state.cursor.label = `使用「${selectedObj.name}」于 · ${hs.tag}`;
      } else if (hs.id === 'pawnbroker' || hs.id === 'vault_shen') {
        state.cursor.mode = 'talk';
        state.cursor.label = '与沈素秋深谈';
      } else if (hs.id === 'door') {
        state.cursor.mode = 'door';
        state.cursor.label = state.flags.doorUnlocked ? '走入 · 听雨暗库' : '查看 · 听雨暗库门';
      } else if (hs.id === 'back_to_hall') {
        state.cursor.mode = 'door';
        state.cursor.label = '返回 · 听雨前堂';
      } else {
        state.cursor.mode = 'inspect';
        state.cursor.label = `查看 · ${hs.tag}`;
      }
      return;
    }
  }

  state.cursor.mode = selectedObj ? 'use' : 'default';
  state.cursor.label = selectedObj ? `已执「${selectedObj.name}」 · 点击目标使用或右键取消` : '';
}

/**
 * 绑定画布指针与全局键盘事件，返回解绑清理函数。
 */
export function bindInputController({ canvas, getState, audio, onRestart }) {
  canvas.classList.add('custom-cursor');

  function toggleRoom(state) {
    if (!state.flags.doorUnlocked) {
      interactHotspot(state, 'door', audio);
      return;
    }
    if (state.room === 'front_hall') {
      enterVaultRoom(state, audio);
    } else {
      returnToFrontHall(state, audio);
    }
  }

  function handlePrimaryClick(x, y) {
    const state = getState();
    updateHoverState(state, x, y);
    spawnClickRipple(state, x, y);

    const layout = getHudLayout(state) || {};
    const topButtons = normalizeButtons(layout);

    // 顶部栏按钮优先响应
    for (const btn of topButtons) {
      if (pointInRect(x, y, btn)) {
        if (btn.id === 'hint') {
          triggerHint(state, audio);
        } else if (btn.id === 'roomToggle') {
          toggleRoom(state);
        } else if (btn.id === 'clues') {
          state.showClueDrawer = !state.showClueDrawer;
          audio?.playPaperRustle?.();
        } else if (btn.id === 'replay') {
          onRestart();
        }
        return;
      }
    }

    // 结局界面
    if (state.phase === 'ending') {
      if (pointInRect(x, y, layout.endingReplay)) {
        onRestart();
      }
      return;
    }

    // 特写界面
    if (state.phase === 'closeup') {
      if (pointInRect(x, y, layout.closeupClose) || (layout.closeupPanel && !pointInRect(x, y, layout.closeupPanel))) {
        closeCloseup(state, audio);
      }
      return;
    }

    // 线索抽屉
    if (state.showClueDrawer) {
      if (pointInRect(x, y, layout.clueDrawerClose) || (layout.clueDrawer && !pointInRect(x, y, layout.clueDrawer))) {
        state.showClueDrawer = false;
        audio?.playPaperRustle?.();
      }
      return;
    }

    // 对话分支选择
    if (state.phase === 'dialogue') {
      if (Array.isArray(layout.choiceCards)) {
        for (let i = 0; i < layout.choiceCards.length; i++) {
          if (pointInRect(x, y, layout.choiceCards[i])) {
            handleDialogueSelection(state, i, audio);
            return;
          }
        }
      }
      return;
    }

    // 道具栏点选
    if (Array.isArray(layout.inventorySlots)) {
      for (let i = 0; i < layout.inventorySlots.length; i++) {
        const item = state.inventory[i];
        if (item && pointInRect(x, y, layout.inventorySlots[i])) {
          if (!item.owned) {
            audio?.playWoodTap?.();
            return;
          }
          state.selectedItem = state.selectedItem === item.id ? null : item.id;
          audio?.playWoodTap?.();
          updateHoverState(state, x, y);
          return;
        }
      }
    }

    // 当前房间场景热点
    const hotspots = getCurrentRoomHotspots(state);
    for (const hs of hotspots) {
      if (pointInRect(x, y, hs)) {
        walkAndAct(state, hs.walkX, hs.walkY, () => {
          interactHotspot(state, hs.id, audio);
        });
        updateHoverState(state, x, y);
        return;
      }
    }

    // 点击空地取消选中道具并缓步微移（仅在场景区域内）
    if (y >= 46 && y <= 542) {
      if (state.selectedItem) {
        state.selectedItem = null;
        audio?.playWoodTap?.();
      } else {
        const clampedX = Math.max(190, Math.min(1040, x));
        const floorY = state.room === 'vault_room' ? 476 : 474;
        walkAndAct(state, clampedX, floorY, null);
      }
    }
  }

  function onPointerMove(ev) {
    const state = getState();
    const pt = clientToCanvas(canvas, ev.clientX, ev.clientY);
    updateHoverState(state, pt.x, pt.y);
  }

  function onPointerLeave() {
    const state = getState();
    state.cursor.inside = false;
  }

  function onPointerDown(ev) {
    if (ev.button === 2) {
      const state = getState();
      if (state.selectedItem) {
        state.selectedItem = null;
        audio?.playWoodTap?.();
      }
      return;
    }
    if (ev.button !== 0) return;
    const pt = clientToCanvas(canvas, ev.clientX, ev.clientY);
    handlePrimaryClick(pt.x, pt.y);
  }

  function onContextMenu(ev) {
    ev.preventDefault();
  }

  function cycleHotspot(state, step) {
    const hotspots = getCurrentRoomHotspots(state);
    if (!hotspots.length) return;
    const nextIdx = (state.focusedHotspotIndex + step + hotspots.length) % hotspots.length;
    state.focusedHotspotIndex = nextIdx;
    const target = hotspots[nextIdx];
    updateHoverState(state, target.anchorX, target.anchorY);
    audio?.playWoodTap?.();
  }

  function onKeyDown(ev) {
    const state = getState();
    const key = ev.key;

    if (key === 'Escape') {
      if (state.phase === 'closeup') {
        closeCloseup(state, audio);
      } else if (state.showClueDrawer) {
        state.showClueDrawer = false;
        audio?.playPaperRustle?.();
      } else if (state.phase === 'dialogue' && !state.flags.deedVerified) {
        state.phase = 'playing';
        state.dialogueChoices = [];
        audio?.playWoodTap?.();
      } else if (state.selectedItem) {
        state.selectedItem = null;
        audio?.playWoodTap?.();
      }
      return;
    }

    if (state.phase === 'ending') {
      if (key === 'Enter' || key === ' ') {
        ev.preventDefault();
        onRestart();
      }
      return;
    }

    if (key >= '1' && key <= '4') {
      const idx = Number(key) - 1;
      if (state.phase === 'dialogue') {
        if (idx < state.dialogueChoices.length) {
          handleDialogueSelection(state, idx, audio);
        }
        return;
      }
      if (state.phase === 'playing') {
        const item = state.inventory[idx];
        if (item && item.owned) {
          state.selectedItem = state.selectedItem === item.id ? null : item.id;
          audio?.playWoodTap?.();
        }
      }
      return;
    }

    if (key === 'Tab' || key === 'e' || key === 'E' || key === 'r' || key === 'R') {
      if (state.phase === 'playing') {
        ev.preventDefault();
        cycleHotspot(state, ev.shiftKey ? -1 : 1);
      }
      return;
    }

    if (key === 'q' || key === 'Q' || key === 'w' || key === 'W') {
      if (state.phase === 'playing') {
        ev.preventDefault();
        cycleHotspot(state, -1);
      }
      return;
    }

    if (key === 'm' || key === 'M') {
      if (state.phase === 'playing' && state.flags.doorUnlocked) {
        toggleRoom(state);
      }
      return;
    }

    if (key === 'h' || key === 'H') {
      triggerHint(state, audio);
      return;
    }

    if (key === ' ' || key === 'Enter') {
      ev.preventDefault();
      if (state.phase === 'closeup') {
        closeCloseup(state, audio);
        return;
      }
      if (state.phase === 'dialogue') {
        const targetIdx = state.hoveredChoice >= 0 ? state.hoveredChoice : 0;
        handleDialogueSelection(state, targetIdx, audio);
        return;
      }
      if (state.phase === 'playing' && state.hoveredHotspot) {
        const hs = getCurrentRoomHotspots(state).find((h) => h.id === state.hoveredHotspot);
        if (hs) {
          spawnClickRipple(state, hs.anchorX, hs.anchorY);
          walkAndAct(state, hs.walkX, hs.walkY, () => {
            interactHotspot(state, hs.id, audio);
          });
        }
      }
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);

  return function unbindInputController() {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onKeyDown);
  };
}
