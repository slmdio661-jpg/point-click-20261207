/**
 * 深夜当铺 · 听雨典当行 — 六大主线解谜引擎、双房间切换与特写闭环
 */

import {
  commitEndingChoice as commitEndingInternal,
  getHotspotRereadLine,
  openFrontHallDialogue,
  openVaultDialogue,
  recordMemoryFlag,
  triggerMemoryBadge,
} from './dialogue-system.js';
import {
  addClue,
  grantInventoryItem,
  hasInventoryItem,
  recountProgress,
  triggerActionFlash,
} from './game-state.js';
import {
  buildContextualHint,
  CLOSEUP_CATALOG,
  ROOM_DEFS,
} from './story-catalog.js';

export const commitEndingChoice = commitEndingInternal;

function setNarration(state, speaker, subtitle, text, memoryBadge = '') {
  state.dialogue = {
    speaker,
    subtitle,
    text,
    memoryBadge,
    portraitMood: state.pawnbrokerPose || 'calm',
  };
  if (state.phase !== 'closeup' && state.phase !== 'ending') {
    state.phase = 'playing';
    state.dialogueChoices = [];
  }
}

function openCloseupPanel(state, kind) {
  const def = CLOSEUP_CATALOG[kind];
  if (!def) return;
  state.closeup = { ...def };
  state.phase = 'closeup';
  state.showClueDrawer = false;
  state.dialogueChoices = [];
}

/**
 * 切换进入房间二（后房 · 听雨暗库）。
 */
export function enterVaultRoom(state, audio) {
  if (!state.flags.doorUnlocked) {
    recordMemoryFlag(state, 'triedDoorEarly');
    setNarration(
      state,
      '林砚',
      '前堂 · 雕花后房门',
      '黄铜挂锁扣得极紧。陈老东家临终交代过：未验明甲午当票暗字与双鲤玉佩真主前，绝不可妄开听雨暗库。',
      triggerMemoryBadge(state, 'triedDoorEarly', '试锁听雨暗库')
    );
    triggerActionFlash(state, '暗库尚未解锁 · 请先查验当票与玉佩并与沈素秋对证', 'info', 2.4);
    audio?.playWoodTap?.();
    return false;
  }

  state.room = 'vault_room';
  state.flags.enteredVault = true;
  state.doorOpenAmount = 1;
  state.doorTargetOpen = 1;
  state.selectedItem = null;
  state.hoveredHotspot = null;
  state.phase = 'playing';
  state.dialogueChoices = [];
  state.player.x = 240;
  state.player.y = 476;
  state.player.targetX = 240;
  state.player.targetY = 476;
  state.player.facing = 1;
  state.player.moving = false;

  setNarration(
    state,
    '旁白',
    `${ROOM_DEFS.vault_room.title} · ${ROOM_DEFS.vault_room.timeLabel}`,
    '推开雕花暗门，一股陈年檀香与松烟墨气迎面扑来。沈素秋已悄然步入暗库，油灯微光映出左侧甲午账柜、中央双鲤檀木匣与右侧照影壁龛。'
  );
  triggerActionFlash(state, '步入新场景：后房 · 听雨暗库', 'gold', 2.6);
  audio?.playDoorCreak?.();
  return true;
}

/**
 * 从后房暗库返回房间一（前堂 · 听雨当铺）。
 */
export function returnToFrontHall(state, audio) {
  state.room = 'front_hall';
  state.selectedItem = null;
  state.hoveredHotspot = null;
  state.phase = 'playing';
  state.dialogueChoices = [];
  state.player.x = 910;
  state.player.y = 474;
  state.player.targetX = 910;
  state.player.targetY = 474;
  state.player.facing = -1;
  state.player.moving = false;

  setNarration(
    state,
    '旁白',
    `${ROOM_DEFS.front_hall.title} · ${ROOM_DEFS.front_hall.timeLabel}`,
    '回到听雨前堂。檐外冷雨未歇，红灯笼映着黑漆柜台与博古架，后房暗库门半掩在右侧灯影里。'
  );
  triggerActionFlash(state, '返回场景：前堂 · 听雨当铺', 'info', 2.0);
  audio?.playDoorCreak?.();
  return true;
}

/**
 * 直接点击交互当前房间的热点（未持道具时）。
 */
export function interactHotspot(state, hotspotId, audio) {
  if (state.phase === 'ending') return false;
  const f = state.flags;
  state.readCounts[hotspotId] = (state.readCounts[hotspotId] || 0) + 1;

  // 若当前选中了道具，则转入道具交互流程
  if (state.selectedItem) {
    return useInventoryItem(state, state.selectedItem, hotspotId, audio);
  }

  switch (hotspotId) {
    // ───────── 房间一：前堂 ─────────
    case 'window': {
      recordMemoryFlag(state, 'inspectedWindow');
      const line = getHotspotRereadLine(state, 'window');
      setNarration(state, '林砚', '前堂 · 月洞雨窗', line);
      audio?.playWoodTap?.();
      return true;
    }

    case 'pawnbroker': {
      openFrontHallDialogue(state, audio);
      return true;
    }

    case 'seal_box': {
      if (!f.collectedCinnabar) {
        f.collectedCinnabar = true;
        grantInventoryItem(state, 'cinnabar');
        setNarration(
          state,
          '林砚',
          '获得道具 · 朱砂印泥',
          '掀开黑漆印盒，里面盛着油润沉香的听雨朱砂。老东家常说，明矾暗字遇听雨朱砂必显形——先收入行囊，去试试柜台上的泛黄当票。'
        );
        triggerActionFlash(state, '获得道具：朱砂印泥（可对泛黄当票使用）', 'cinnabar', 3.0);
        audio?.playCinnabarStamp?.();
      } else {
        setNarration(state, '林砚', '前堂 · 朱砂印盒', getHotspotRereadLine(state, 'seal_box'));
        audio?.playWoodTap?.();
      }
      return true;
    }

    case 'ticket': {
      if (f.cinnabarUsedOnTicket) {
        openCloseupPanel(state, 'ticket');
        setNarration(
          state,
          '林砚',
          '细检 · 甲午泛黄当票',
          '当票背面的朱砂暗语清晰可辨：「霜降听雨，双鲤归渊；铜镜照壁，原契验印。」右侧纸缘的锯齿骑缝口也格外引人注目。'
        );
        audio?.playPaperRustle?.();
      } else {
        setNarration(
          state,
          '林砚',
          '前堂 · 泛黄当票',
          '一张甲午霜降夜的听雨当票，墨迹寥寥，纸背却泛着淡淡明矾涩感。若用「朱砂印泥」轻覆纸背，说不定能显出夹层隐字。'
        );
        audio?.playPaperRustle?.();
      }
      return true;
    }

    case 'jade': {
      // 谜题 2：细察青白双鲤玉佩，发现阴刻「砚」字
      const firstTime = !f.foundJadeMark;
      f.foundJadeMark = true;
      recordMemoryFlag(state, 'foundJadeMark');
      addClue(state, 'jade_engraving');
      recountProgress(state);
      openCloseupPanel(state, 'jade');
      setNarration(
        state,
        '林砚',
        '谜题突破 · 双鲤验纹',
        firstTime
          ? '你取过铜寸镜细照青白双鲤，赫然见锦鲤尾鳍阴刻着一枚极细的「砚」字！断面平滑如利刃中分——这玉佩绝非寻常典当之物。'
          : getHotspotRereadLine(state, 'jade')
      );
      if (firstTime) {
        triggerActionFlash(state, '解谜进度 2/6：识破双鲤玉佩阴刻「砚」字', 'jade', 3.2);
      }
      audio?.playJadeChime?.();
      return true;
    }

    case 'shelf': {
      if (!f.collectedMirror) {
        f.collectedMirror = true;
        recordMemoryFlag(state, 'collectedMirror');
        grantInventoryItem(state, 'mirror');
        setNarration(
          state,
          '林砚',
          '获得道具 · 古铜镜',
          '拨开博古架第三层的青花残瓶，后面暗格斜靠着一面素面古铜镜。镜背錾刻坤位云纹，擦去浮尘后镜面澄澈如秋水——正是「铜镜照壁」所需之物。'
        );
        triggerActionFlash(state, '获得道具：古铜镜（镜背刻有坤位云纹）', 'gold', 3.0);
        audio?.playMirrorResonance?.();
      } else {
        setNarration(state, '林砚', '前堂 · 博古架', getHotspotRereadLine(state, 'shelf'));
        audio?.playWoodTap?.();
      }
      return true;
    }

    case 'door': {
      if (f.doorUnlocked) {
        return enterVaultRoom(state, audio);
      }
      recordMemoryFlag(state, 'triedDoorEarly');
      if (f.knowsVaultSecret) {
        setNarration(
          state,
          '林砚',
          '前堂 · 雕花后房门',
          '甲午旧约的真相既已查明，现在可以选中行囊里的「铜钥匙」，开启这扇听雨暗库门了。'
        );
      } else {
        setNarration(
          state,
          '林砚',
          '前堂 · 雕花后房门',
          '雕花木门被一把厚重黄铜锁扣死。没看透当票暗字与玉佩来历、也未向沈素秋问明原委前，我不能违背老东家的规矩私开暗库。',
          triggerMemoryBadge(state, 'triedDoorEarly', '早先试锁暗库')
        );
      }
      audio?.playWoodTap?.();
      return true;
    }

    // ───────── 房间二：后房暗库 ─────────
    case 'back_to_hall': {
      return returnToFrontHall(state, audio);
    }

    case 'vault_shen': {
      openVaultDialogue(state, audio);
      return true;
    }

    case 'ledger_cabinet': {
      const firstRead = !f.readSecretLedger;
      f.readSecretLedger = true;
      recordMemoryFlag(state, 'readSecretLedger');
      addClue(state, 'secret_ledger');
      recountProgress(state);
      openCloseupPanel(state, 'ledger');
      setNarration(
        state,
        '林砚',
        '暗库秘录 · 甲午秘账',
        firstRead
          ? '从红漆顶格抽出陈老东家的《甲午秘账》：里面详载了以古铜镜照壁启匣之法，末页更以颤笔示警——盐司旧探仍在南码头盯梢！'
          : getHotspotRereadLine(state, 'ledger_cabinet')
      );
      if (firstRead) {
        triggerActionFlash(state, '新线索：甲午秘账（含照影机关与南码头警语）', 'gold', 3.2);
      }
      audio?.playPaperRustle?.();
      return true;
    }

    case 'mirror_stand': {
      if (f.mirrorBeamLit) {
        setNarration(
          state,
          '林砚',
          '暗库 · 照影铜壁龛',
          '素面古铜镜稳稳嵌在铜托里，折出的暖金光束直指石壁浮雕「子时坤位 · 双鲤相向」，也将檀木匣侧的暗槽照得一清二楚。'
        );
        audio?.playMirrorResonance?.();
      } else {
        setNarration(
          state,
          '林砚',
          '暗库 · 照影铜壁龛',
          '壁龛内铜油灯火苗微晃，正对面留着一只空的弧形镜托。若把「古铜镜」放进去，灯影便能折向石壁浮雕与长案木匣。'
        );
        audio?.playWoodTap?.();
      }
      return true;
    }

    case 'sandalwood_box': {
      if (f.deedVerified) {
        openCloseupPanel(state, 'deed');
        setNarration(
          state,
          '林砚',
          '暗库 · 听雨原契',
          '听雨印已朱砂合璧，陈老东家绝笔附笺赫然在目。是时候转向身旁的沈素秋，定下今夜最终归途了。'
        );
        audio?.playPaperRustle?.();
        return true;
      }
      if (f.boxOpened) {
        openCloseupPanel(state, 'vault_box');
        setNarration(
          state,
          '林砚',
          '暗库 · 双鲤檀木匣',
          '檀木匣已启，另一半双鲤玉佩正静静安放其中；底下的《听雨原契》尚缺右半枚朱砂听雨印——选中「朱砂印泥」点击木匣即可补印验真。'
        );
        audio?.playJadeChime?.();
        return true;
      }
      if (f.mirrorBeamLit) {
        setNarration(
          state,
          '林砚',
          '暗库 · 双鲤檀木匣',
          '坤位光路照出了匣侧一道隐蔽的锯齿暗槽！其齿口形状与甲午「泛黄当票」边缘分毫不差——选中「泛黄当票」对榫启匣吧。'
        );
        audio?.playWoodTap?.();
        return true;
      }
      setNarration(
        state,
        '林砚',
        '暗库 · 双鲤檀木匣',
        '这只老山檀木匣严丝合缝，昏暗灯光下根本辨不出机括暗槽在哪。或许得先设法点亮右侧「照影壁龛」的折射光路。'
      );
      audio?.playWoodTap?.();
      return true;
    }

    default:
      return false;
  }
}

/**
 * 使用指定道具作用于当前房间热点，涵盖 6 大解谜的关键步骤与全部合理错配反馈。
 */
export function useInventoryItem(state, itemId, hotspotId, audio) {
  if (state.phase === 'ending') return false;
  if (!hasInventoryItem(state, itemId)) return false;

  const f = state.flags;

  // ── 谜题 1：朱砂印泥 + 泛黄当票 -> 显出十六字暗语 ──
  if (itemId === 'cinnabar' && hotspotId === 'ticket') {
    const firstSolve = !f.cinnabarUsedOnTicket;
    f.cinnabarUsedOnTicket = true;
    recordMemoryFlag(state, 'cinnabarUsedOnTicket');
    addClue(state, 'ticket_cipher');
    recountProgress(state);
    state.selectedItem = null;
    openCloseupPanel(state, 'ticket');
    setNarration(
      state,
      '林砚',
      '谜题突破 · 朱砂显暗字',
      firstSolve
        ? '指腹蘸取朱砂匀抹当票背面，沉香微散间，十六枚明矾隐字蓦地泛红浮现：「霜降听雨，双鲤归渊；铜镜照壁，原契验印。」'
        : '暗字已清晰浮红：「霜降听雨，双鲤归渊；铜镜照壁，原契验印。」'
    );
    if (firstSolve) {
      triggerActionFlash(state, '解谜进度：朱砂显出当票十六字暗语！', 'cinnabar', 3.4);
    }
    audio?.playCinnabarStamp?.();
    return true;
  }

  // ── 谜题 2 替代入口：泛黄当票对照青白玉佩 -> 同步查出「砚」字 ──
  if (itemId === 'ticket' && hotspotId === 'jade') {
    const firstSolve = !f.foundJadeMark;
    f.foundJadeMark = true;
    recordMemoryFlag(state, 'foundJadeMark');
    addClue(state, 'jade_engraving');
    recountProgress(state);
    state.selectedItem = null;
    openCloseupPanel(state, 'jade');
    setNarration(
      state,
      '林砚',
      '谜题突破 · 票玉互证',
      '将甲午当票与半块青白双鲤并置灯下细看，果然在鱼尾折痕里辨出一枚细小的阴刻「砚」字！'
    );
    if (firstSolve) {
      triggerActionFlash(state, '解谜进度：票玉对照识破阴刻「砚」字！', 'jade', 3.2);
    }
    audio?.playJadeChime?.();
    return true;
  }

  // ── 谜题 3：铜钥匙 + 雕花后房门 -> 开启听雨暗库 ──
  if (itemId === 'key' && hotspotId === 'door') {
    if (f.doorUnlocked) {
      state.selectedItem = null;
      return enterVaultRoom(state, audio);
    }
    if (!f.cinnabarUsedOnTicket || !f.foundJadeMark || !f.knowsVaultSecret) {
      recordMemoryFlag(state, 'triedDoorEarly');
      state.selectedItem = null;
      const missingParts = [];
      if (!f.cinnabarUsedOnTicket) missingParts.push('朱砂验看当票暗字');
      if (!f.foundJadeMark) missingParts.push('细查双鲤玉佩刻痕');
      if (!f.knowsVaultSecret) missingParts.push('向沈素秋问明甲午旧约');
      setNarration(
        state,
        '林砚',
        '暗库门规 · 暂不可启',
        `铜匙刚触到挂锁，你便想起陈老东家临终嘱托：尚未完成「${missingParts.join('、')}」前，绝不可冒失推开听雨暗库。`,
        triggerMemoryBadge(state, 'triedDoorEarly', '执匙试锁暗库')
      );
      triggerActionFlash(state, `尚缺前提：${missingParts[0]}`, 'info', 2.8);
      audio?.playWoodTap?.();
      return true;
    }

    f.doorUnlocked = true;
    state.doorTargetOpen = 1;
    state.doorOpenAmount = 1;
    recountProgress(state);
    state.selectedItem = null;
    audio?.playKeyUnlock?.();
    enterVaultRoom(state, audio);
    triggerActionFlash(state, '解谜突破：铜钥匙开启听雨暗库门！', 'gold', 3.4);
    return true;
  }

  // ── 谜题 4：古铜镜 + 照影壁龛 -> 点亮坤位折射光路 ──
  if (itemId === 'mirror' && hotspotId === 'mirror_stand') {
    const firstSolve = !f.mirrorBeamLit;
    f.mirrorBeamLit = true;
    state.beamIntensity = 1;
    addClue(state, 'mirror_alignment');
    recountProgress(state);
    state.selectedItem = null;
    setNarration(
      state,
      '林砚',
      '谜题突破 · 铜镜照壁',
      firstSolve
        ? '素面古铜镜严丝合缝卡入铜托！刹那间油灯暖光折成一道清亮金束，石壁浮现「子时坤位 · 双鲤相向」，光影尾端正落在檀木匣的锯齿暗槽上！'
        : '铜镜折射的坤位金光依旧稳稳照在石壁与檀木匣暗槽上。'
    );
    if (firstSolve) {
      triggerActionFlash(state, '解谜突破：古铜镜点亮照影壁龛坤位光路！', 'gold', 3.5);
    }
    audio?.playMirrorResonance?.();
    return true;
  }

  // ── 谜题 5：泛黄当票 + 双鲤檀木匣 -> 对榫启匣，双鲤重逢 ──
  if (itemId === 'ticket' && hotspotId === 'sandalwood_box') {
    if (!f.mirrorBeamLit) {
      state.selectedItem = null;
      setNarration(
        state,
        '林砚',
        '暗库 · 双鲤檀木匣',
        '暗库灯影晦暗，单凭手摸找不准匣身机括的切口。得先用「古铜镜」安入右侧照影壁龛，照出坤位暗槽才行。'
      );
      triggerActionFlash(state, '需先以古铜镜点亮「照影壁龛」光路', 'info', 2.6);
      audio?.playWoodTap?.();
      return true;
    }
    const firstSolve = !f.boxOpened;
    f.boxOpened = true;
    state.boxOpenAmount = 1;
    addClue(state, 'twin_carp_reunited');
    recountProgress(state);
    state.selectedItem = null;
    openCloseupPanel(state, 'vault_box');
    setNarration(
      state,
      '林砚',
      '谜题突破 · 双鲤启匣',
      firstSolve
        ? '将泛黄当票右侧锯齿口顺着金光探入暗槽，机括轻脆三响——檀木匣盖弹开，另一半青白双鲤玉佩与《听雨原契》赫然重见天日！'
        : '檀木匣已经敞开，匣中双鲤合璧，只待朱砂补印原契。'
    );
    if (firstSolve) {
      triggerActionFlash(state, '解谜突破：当票启开双鲤檀木匣！双鲤合璧！', 'jade', 3.5);
    }
    audio?.playKeyUnlock?.();
    audio?.playJadeChime?.();
    return true;
  }

  // ── 谜题 6：朱砂印泥 + 已开启的双鲤檀木匣 -> 补印《听雨原契》，触发终局抉择 ──
  if (itemId === 'cinnabar' && hotspotId === 'sandalwood_box') {
    if (!f.boxOpened) {
      state.selectedItem = null;
      setNarration(
        state,
        '林砚',
        '暗库 · 双鲤檀木匣',
        '檀木匣尚未开启，朱砂印泥无处落印。请先照亮壁龛光路，并以「泛黄当票」对榫启匣。'
      );
      audio?.playWoodTap?.();
      return true;
    }
    const firstSolve = !f.deedVerified;
    f.deedVerified = true;
    addClue(state, 'deed_postscript');
    recountProgress(state);
    state.selectedItem = null;
    openCloseupPanel(state, 'deed');
    setNarration(
      state,
      '林砚',
      '最终解谜完成 · 原契验印',
      firstSolve
        ? '鲜红听雨朱砂稳稳按落原契骑缝，左右两半「听雨印」刹那合璧！陈老东家亲笔绝笔自夹层显露——关闭特写后，便向沈素秋作出最终抉择吧。'
        : '《听雨原契》已验印毕，与沈素秋对话即可决定今夜结局。'
    );
    if (firstSolve) {
      triggerActionFlash(state, '全部 6 项谜题完成！听雨原契验印毕，请与沈素秋决断终局', 'cinnabar', 4.0);
    }
    audio?.playCinnabarStamp?.();
    audio?.playLanternBell?.();
    return true;
  }

  // ── 礼貌而贴合故事的道具错配说明（杜绝无意义报错） ──
  const mismatchReason = explainItemMismatch(state, itemId, hotspotId);
  state.selectedItem = null;
  setNarration(state, '林砚', '细思未妥', mismatchReason);
  audio?.playWoodTap?.();
  return true;
}

function explainItemMismatch(state, itemId, hotspotId) {
  if (hotspotId === 'pawnbroker' || hotspotId === 'vault_shen') {
    if (itemId === 'ticket') {
      return '沈素秋轻声道：「这张甲午当票原是我交给你的。先用朱砂显字，或在暗库里对准檀木匣暗槽吧。」';
    }
    if (itemId === 'mirror') {
      return '沈素秋望了一眼素面铜镜：「镜背錾着坤位云纹，它该去的地方不是我掌中，而是暗库的照影壁龛。」';
    }
    if (itemId === 'cinnabar') {
      return '沈素秋微微颔首：「好油润的听雨朱砂——留着给当票显字，或是给暗库原契补印用吧。」';
    }
    return '沈素秋看了一眼黄铜旧匙：「钥匙留着开雕花后房门便好，不必交给我。」';
  }

  if (itemId === 'key' && hotspotId === 'sandalwood_box') {
    return '细看之下，双鲤檀木匣压根没有传统铜锁孔，只有一道纸缘般细窄的锯齿暗槽，黄铜钥匙插不进去。';
  }
  if (itemId === 'key' && hotspotId === 'ledger_cabinet') {
    return '甲午账柜顶格并未上锁，直接伸手便可取出陈老东家的秘账。';
  }
  if (itemId === 'cinnabar' && hotspotId === 'jade') {
    return '青白玉佩温润洁净，朱砂涂上去反倒污了籽料纹理；这盒朱砂应当用在宣纸当票或原契骑缝印上。';
  }
  if (itemId === 'mirror' && hotspotId === 'window') {
    return '窗外雨丝密集，黑漆漆一片照不出什么；这面古铜镜显然是配合室内油灯折射暗库浮雕的。';
  }
  if (itemId === 'ticket' && hotspotId === 'door') {
    return '当票只是薄薄一张宣纸，开不了沉重的黄铜挂锁，还是得先查清线索再用铜钥匙。';
  }
  if (itemId === 'mirror' && hotspotId === 'sandalwood_box') {
    return '单拿铜镜对着檀木匣晃，没有固定灯源也照不出暗槽——得先将它嵌入右侧「照影壁龛」的镜托里。';
  }
  if (hotspotId === 'back_to_hall') {
    return '返回前堂只需直接推门即可，不必动用行囊物件。';
  }
  return '端详片刻，这件物件眼下似乎用不到此处，还是换个思路或留意线索提示吧。';
}

/**
 * 关闭当前细检特写；若刚完成原契验印，顺势唤起沈素秋的终局三选一对话。
 */
export function closeCloseup(state, audio) {
  if (state.phase !== 'closeup') return false;
  const closedKind = state.closeup?.kind || null;
  state.closeup = null;
  state.phase = 'playing';
  audio?.playPaperRustle?.();

  if (closedKind === 'deed' && state.flags.deedVerified && state.room === 'vault_room') {
    openVaultDialogue(state, audio);
  }
  return true;
}

/**
 * 触发右上角「提示」按钮，在对话栏与反馈光条呈现当前语境下的下一步引导。
 */
export function triggerHint(state, audio) {
  const hintText = buildContextualHint(state);
  triggerActionFlash(state, `提示 · ${hintText}`, 'info', 4.2);
  if (state.phase === 'playing') {
    state.dialogue = {
      speaker: '听雨心诀 · 提示',
      subtitle: '当前指引',
      text: hintText,
      memoryBadge: '',
      portraitMood: state.pawnbrokerPose || 'calm',
    };
  }
  audio?.playWoodTap?.();
  return hintText;
}
