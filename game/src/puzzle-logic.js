import { CLOSEUP_CARDS, ENDING_CATALOG, getStoryHint } from './story-data.js';
import { formatDuration, recountSolvedPuzzles } from './pawnshop-state.js';
import {
  getHotspotRereadText,
  openPawnbrokerDialogue,
  rememberPlayerAction,
} from './dialogue-memory.js';

function cloneCloseup(kind) {
  const tpl = CLOSEUP_CARDS[kind];
  if (!tpl) return null;
  return {
    kind: tpl.kind,
    title: tpl.title,
    subtitle: tpl.subtitle,
    highlightMark: tpl.highlightMark,
    lines: [...tpl.lines],
  };
}

function presentFinalEndingChoices(state) {
  state.phase = 'dialogue';
  state.dialogueChoices = [
    {
      id: 'ending_return_jade',
      text: '归还双鲤（物归原主）—— 令双鲤合璧，将旧契与玉佩归还沈素秋',
      memoryTag: '结局抉择',
      isEndingChoice: true,
      endingId: 'return_jade',
    },
    {
      id: 'ending_seal_pact',
      text: '封存旧约（续守当铺）—— 依师父遗训封存旧契，暂留半玉守诺',
      memoryTag: '结局抉择',
      isEndingChoice: true,
      endingId: 'seal_pact',
    },
  ];
}

export function closeInspectionOverlay(state) {
  state.closeup = null;
  if (state.ending) {
    state.phase = 'ending';
  } else if (state.dialogueChoices.length > 0) {
    state.phase = 'dialogue';
  } else {
    state.phase = 'playing';
  }
}

export function interactWithHotspot(state, hotspotId, audio) {
  if (!state || !hotspotId) return;
  if (state.ending && hotspotId !== 'window' && hotspotId !== 'jade' && hotspotId !== 'door') {
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: '「今夜的旧约已定，雨歇天明。若想重温另一番抉择，可点上方『再玩一次』。」',
      memoryBadge: '',
    };
    return;
  }

  state.dialogueChoices = [];
  state.readCounts[hotspotId] = (state.readCounts[hotspotId] || 0) + 1;

  if (hotspotId === 'pawnbroker') {
    if (audio) audio.playLanternBell();
    openPawnbrokerDialogue(state);
    return;
  }

  if (hotspotId === 'ticket') {
    rememberPlayerAction(state, 'inspectedTicket');
    if (audio) audio.playPaperRustle();
    state.closeup = cloneCloseup('ticket');
    state.phase = 'inspect';
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: getHotspotRereadText(state, 'ticket'),
      memoryBadge: '',
    };
    recountSolvedPuzzles(state);
    return;
  }

  if (hotspotId === 'jade') {
    rememberPlayerAction(state, 'inspectedJade');
    rememberPlayerAction(state, 'foundCarpMark');
    if (audio) audio.playJadeChime();
    state.closeup = cloneCloseup('jade');
    state.phase = 'inspect';
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: getHotspotRereadText(state, 'jade'),
      memoryBadge: '',
    };
    recountSolvedPuzzles(state);
    return;
  }

  if (hotspotId === 'door') {
    if (audio) audio.playWoodTap();
    if (state.flags.doorUnlocked) {
      if (!state.ending) {
        state.closeup = cloneCloseup('vault');
        presentFinalEndingChoices(state);
        state.dialogue = {
          speaker: '年轻鉴定师 · 林砚',
          portrait: 'lin',
          text: '「暗库原契与另一半双鲤玉佩就在眼前。我该如何回应十二年前的旧约？」',
          memoryBadge: '',
        };
      } else {
        state.dialogue = {
          speaker: '年轻鉴定师 · 林砚',
          portrait: 'lin',
          text: getHotspotRereadText(state, 'door'),
          memoryBadge: '',
        };
      }
      return;
    }

    state.closeup = null;
    state.phase = 'playing';
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: getHotspotRereadText(state, 'door'),
      memoryBadge: '',
    };
    return;
  }

  if (hotspotId === 'shelf') {
    rememberPlayerAction(state, 'inspectedShelf');
    if (audio) audio.playWoodTap();
    state.closeup = null;
    state.phase = 'playing';
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: getHotspotRereadText(state, 'shelf'),
      memoryBadge: '',
    };
    return;
  }

  if (hotspotId === 'window') {
    rememberPlayerAction(state, 'inspectedWindow');
    if (audio) audio.playLanternBell();
    state.closeup = null;
    state.phase = state.ending ? 'ending' : 'playing';
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: getHotspotRereadText(state, 'window'),
      memoryBadge: '',
    };
  }
}

export function useItemOnHotspot(state, itemId, hotspotId, audio) {
  if (!state || !itemId || !hotspotId) return;

  if (itemId === 'key' && hotspotId === 'door') {
    if (state.flags.doorUnlocked) {
      state.selectedItem = null;
      interactWithHotspot(state, 'door', audio);
      return;
    }

    if (!state.flags.knowsBackroomSecret) {
      rememberPlayerAction(state, 'triedDoorEarly');
      state.selectedItem = null;
      state.closeup = null;
      state.phase = 'playing';
      if (audio) audio.playWoodTap();
      state.dialogue = {
        speaker: '年轻鉴定师 · 林砚',
        portrait: 'lin',
        text: '「师父定过规矩：不知暗库所藏为何，绝不可擅开后房门。先从当票与来客口中查清来龙去脉。」',
        memoryBadge: '',
      };
      return;
    }

    if (!state.flags.foundCarpMark) {
      state.selectedItem = null;
      state.closeup = null;
      state.phase = 'playing';
      if (audio) audio.playWoodTap();
      state.dialogue = {
        speaker: '年轻鉴定师 · 林砚',
        portrait: 'lin',
        text: '「暗库之秘已明，但我还未借放大镜验清柜上『青白玉佩』的断口暗纹，先细察玉佩再开锁。」',
        memoryBadge: '',
      };
      return;
    }

    // Unlock the carved backroom door!
    rememberPlayerAction(state, 'doorUnlocked');
    rememberPlayerAction(state, 'decodedCipher');
    state.doorTargetOpen = 1;
    state.doorOpenAmount = Math.max(state.doorOpenAmount, 0.35);
    state.unlockFlash = 1;
    state.selectedItem = null;
    for (const item of state.inventory) {
      if (item.id === 'key') item.used = true;
    }
    recountSolvedPuzzles(state);
    if (audio) audio.playKeyUnlock();

    state.pawnbrokerPose = 'relieved';
    state.closeup = cloneCloseup('vault');
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      text: '「咔哒——铜锁应声而开！暗库旧簿里，果然记着『双鲤归渊』的另一半下落。」',
      memoryBadge: '',
    };
    presentFinalEndingChoices(state);
    return;
  }

  if (itemId === 'ticket' && hotspotId === 'pawnbroker') {
    rememberPlayerAction(state, 'inspectedTicket');
    rememberPlayerAction(state, 'askedTicket');
    state.selectedItem = null;
    if (audio) audio.playPaperRustle();
    if (state.flags.foundCarpMark) {
      rememberPlayerAction(state, 'decodedCipher');
      rememberPlayerAction(state, 'knowsBackroomSecret');
      recountSolvedPuzzles(state);
      state.pawnbrokerPose = 'surprised';
      state.phase = 'playing';
      state.dialogueChoices = [];
      state.dialogue = {
        speaker: '典当人 · 沈素秋',
        portrait: 'shen',
        text: '「你递来旧当票，又早瞧见玉佩里的『砚』字——双鲤归渊，后房暗库里的原契与另半玉鲤，用铜钥匙去取吧。」',
        memoryBadge: '她记住了你的举动',
      };
      if (!state.flags.memorySeen.ticket_shown_with_jade) {
        state.flags.memorySeen.ticket_shown_with_jade = true;
        state.flags.memoryTriggeredCount += 1;
      }
      state.dialogueTurns += 1;
    } else {
      openPawnbrokerDialogue(state);
    }
    return;
  }

  if (itemId === 'ticket' && (hotspotId === 'ticket' || hotspotId === 'jade')) {
    rememberPlayerAction(state, 'inspectedTicket');
    state.selectedItem = null;
    if (audio) audio.playPaperRustle();
    if (hotspotId === 'jade') {
      rememberPlayerAction(state, 'inspectedJade');
      rememberPlayerAction(state, 'foundCarpMark');
      recountSolvedPuzzles(state);
      state.closeup = cloneCloseup('jade');
      state.phase = 'inspect';
      state.dialogue = {
        speaker: '年轻鉴定师 · 林砚',
        portrait: 'lin',
        text: '「以甲午年当票对照青白玉佩：暗语『双鲤归渊』与断口『砚』字正相呼应！」',
        memoryBadge: '',
      };
    } else {
      interactWithHotspot(state, 'ticket', audio);
    }
    return;
  }

  if (itemId === 'key' && hotspotId === 'pawnbroker') {
    state.selectedItem = null;
    if (audio) audio.playLanternBell();
    state.dialogue = {
      speaker: '典当人 · 沈素秋',
      portrait: 'shen',
      text: '「暗库铜钥匙是老掌柜传你的信物，不必交给我——它只认右侧那扇雕花后房门。」',
      memoryBadge: '',
    };
    return;
  }

  // Thoughtful story-based response for any other combination (no brute-force nonsense)
  state.selectedItem = null;
  if (audio) audio.playWoodTap();
  state.dialogue = {
    speaker: '年轻鉴定师 · 林砚',
    portrait: 'lin',
    text:
      itemId === 'key'
        ? '「这枚铜钥匙只配后房暗库的旧锁，用在此处并不相干。」'
        : '「甲午年旧当票应当拿去细看暗语、比对玉佩，或向沈素秋当面求证。」',
    memoryBadge: '',
  };
}

export function selectEndingChoice(state, endingId, audio) {
  const chosen = ENDING_CATALOG[endingId] || ENDING_CATALOG.return_jade;
  state.dialogueTurns += 1;
  state.closeup = null;
  state.dialogueChoices = [];
  state.selectedItem = null;
  state.phase = 'ending';
  state.pawnbrokerPose = 'relieved';
  state.doorTargetOpen = 1;
  state.doorOpenAmount = 1;

  for (const item of state.inventory) {
    if (item.id === 'ticket') item.used = true;
  }
  recountSolvedPuzzles(state);

  const displaySeconds = Math.max(12, Math.floor(state.elapsedSec || 0));
  state.ending = {
    id: chosen.id,
    title: chosen.title,
    subtitle: chosen.subtitle,
    summary: chosen.summary,
    durationText: formatDuration(displaySeconds),
    turns: Math.max(1, state.dialogueTurns),
    puzzlesText: `${state.puzzlesSolved}/3`,
  };

  state.dialogue = {
    speaker: chosen.speaker,
    portrait: chosen.portrait,
    text: chosen.dialogue,
    memoryBadge: '',
  };

  if (audio) audio.playJadeChime();
  return state.ending;
}

export function showContextualHint(state, audio) {
  if (audio) audio.playLanternBell();
  state.dialogue = {
    speaker: '年轻鉴定师 · 林砚',
    portrait: 'lin',
    text: getStoryHint(state.flags),
    memoryBadge: '',
  };
}
