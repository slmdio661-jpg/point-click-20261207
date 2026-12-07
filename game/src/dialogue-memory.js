import { HOTSPOT_REREAD_LINES } from './story-data.js';
import { recountSolvedPuzzles } from './pawnshop-state.js';

const MEMORY_BADGE_TEXT = '她记住了你的举动';

export function rememberPlayerAction(state, flag) {
  if (!state || !state.flags || !flag) return;
  state.flags[flag] = true;
}

export function hasMemoryFlag(state, flag) {
  return Boolean(state && state.flags && state.flags[flag]);
}

function recordMemoryTrigger(state, key) {
  if (!state.flags.memorySeen) {
    state.flags.memorySeen = {};
  }
  if (!state.flags.memorySeen[key]) {
    state.flags.memorySeen[key] = true;
    state.flags.memoryTriggeredCount += 1;
  }
  return MEMORY_BADGE_TEXT;
}

function buildPawnbrokerChoices(state) {
  const { flags } = state;
  const choices = [];

  choices.push({
    id: 'ask_rain_night',
    text: flags.askedRainNight
      ? '再问十二年前霜降夜，师父为何独自收留我'
      : '追问十二年前霜降夜的旧账',
    memoryTag: flags.inspectedWindow ? '雨夜记忆' : '',
  });

  if (flags.inspectedTicket) {
    choices.push({
      id: 'decode_cipher',
      text: flags.decodedCipher
        ? '重申「双鲤归渊」暗语，确认暗库所藏之物'
        : '点破当票暗语「双鲤归渊」',
      memoryTag: flags.foundCarpMark ? '暗纹印证' : '当票记忆',
    });
  } else {
    choices.push({
      id: 'ask_ticket',
      text: '细问柜上那张甲午年旧当票的来历',
      memoryTag: '',
    });
  }

  if (flags.triedDoorEarly) {
    choices.push({
      id: 'ask_door_secret',
      text: '问她为何知晓暗库铜锁与师父的规矩',
      memoryTag: '试锁记忆',
    });
  } else if (flags.foundCarpMark) {
    choices.push({
      id: 'ask_carp_mark',
      text: '追问青白玉佩断口里刻着的「砚」字',
      memoryTag: '玉佩记忆',
    });
  } else {
    choices.push({
      id: 'ask_door_secret',
      text: '打听后房暗库与她的真实来历',
      memoryTag: flags.inspectedShelf ? '缺册线索' : '',
    });
  }

  return choices;
}

export function openPawnbrokerDialogue(state) {
  const { flags } = state;
  state.phase = 'dialogue';
  state.closeup = null;
  state.readCounts.pawnbroker = (state.readCounts.pawnbroker || 0) + 1;

  if (flags.doorUnlocked && !state.ending) {
    state.pawnbrokerPose = 'relieved';
    state.dialogue = {
      speaker: '典当人 · 沈素秋',
      portrait: 'shen',
      text: '「暗库原契与另半玉鲤既已重见天日，小掌柜，今夜你打算如何处置这段旧约？」',
      memoryBadge: recordMemoryTrigger(state, 'vault_opened'),
    };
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
    return state.dialogue;
  }

  let text = '「小掌柜不必拘礼。子时雨声正好，你想先从哪件旧事问起？」';
  let memoryBadge = '';
  state.pawnbrokerPose = 'leaning';

  if (flags.triedDoorEarly && flags.inspectedTicket) {
    text =
      '「你刚才先查了当票旧印，又偷试了后房门的铜锁——老掌柜的脾气，你倒学了七分。」';
    memoryBadge = recordMemoryTrigger(state, 'early_door_and_ticket');
    state.pawnbrokerPose = 'leaning';
  } else if (flags.triedDoorEarly) {
    text =
      '「方才铜锁轻响了一声。小掌柜急着试探后房门，倒真像当年警惕的陈掌柜。」';
    memoryBadge = recordMemoryTrigger(state, 'early_door');
    state.pawnbrokerPose = 'surprised';
  } else if (flags.foundCarpMark && flags.inspectedTicket) {
    text =
      '「你既看过当票暗语，又借放大镜辨出了玉佩里的『砚』字，想必心里已有猜测。」';
    memoryBadge = recordMemoryTrigger(state, 'jade_and_ticket');
    state.pawnbrokerPose = 'leaning';
  } else if (flags.foundCarpMark) {
    text =
      '「方才你举着放大镜凝视断口许久——那枚小小的『砚』字，终于还是让你瞧见了。」';
    memoryBadge = recordMemoryTrigger(state, 'found_carp');
    state.pawnbrokerPose = 'surprised';
  } else if (flags.inspectedTicket) {
    text =
      '「我见你反复摩挲那张甲午年旧当票。票面夹缝里老掌柜留的八字暗语，看清了么？」';
    memoryBadge = recordMemoryTrigger(state, 'inspected_ticket');
  } else if (flags.inspectedShelf) {
    text =
      '「你在博古架前停了许久，是在找甲午年那册账簿？老掌柜从来不肯把它摆在明处。」';
    memoryBadge = recordMemoryTrigger(state, 'inspected_shelf');
  }

  state.dialogue = {
    speaker: '典当人 · 沈素秋',
    portrait: 'shen',
    text,
    memoryBadge,
  };
  state.dialogueChoices = buildPawnbrokerChoices(state);
  return state.dialogue;
}

export function chooseDialogueOption(state, optionIndex) {
  if (!state.dialogueChoices || optionIndex < 0 || optionIndex >= state.dialogueChoices.length) {
    return null;
  }

  const choice = state.dialogueChoices[optionIndex];
  if (choice.isEndingChoice) {
    return { endingId: choice.endingId };
  }

  const { flags } = state;
  state.dialogueTurns += 1;

  let text = '';
  let memoryBadge = '';

  if (choice.id === 'ask_rain_night') {
    rememberPlayerAction(state, 'askedRainNight');
    state.pawnbrokerPose = 'calm';
    if (flags.inspectedWindow) {
      text =
        '「你方才望着月洞窗外听雨。十二年前霜降夜雨势正同今夜，我将襁褓中的你托付给陈掌柜。」';
      memoryBadge = recordMemoryTrigger(state, 'window_rain_memory');
    } else {
      text =
        '「甲午年霜降夜，沈家突遭变故。我连夜将半块双鲤玉佩与旧契寄在听雨行，立下十二年之约。」';
    }
    if (flags.decodedCipher && flags.foundCarpMark) {
      rememberPlayerAction(state, 'knowsBackroomSecret');
      text =
        '「甲午年霜降夜，老掌柜把原契与另一半双鲤封进后房暗库。你腰间铜钥匙，正是为此刻留的。」';
      memoryBadge = recordMemoryTrigger(state, 'rain_unlock_secret');
    }
  } else if (choice.id === 'ask_ticket') {
    rememberPlayerAction(state, 'askedTicket');
    rememberPlayerAction(state, 'inspectedTicket');
    state.pawnbrokerPose = 'leaning';
    text =
      '「这张甲午年当票原是一式两份。你再细看夹缝里的八字暗语，便知我为何子时登门。」';
    memoryBadge = recordMemoryTrigger(state, 'asked_ticket_memory');
  } else if (choice.id === 'decode_cipher') {
    rememberPlayerAction(state, 'askedTicket');
    rememberPlayerAction(state, 'decodedCipher');
    state.pawnbrokerPose = 'surprised';
    if (flags.foundCarpMark) {
      rememberPlayerAction(state, 'knowsBackroomSecret');
      text =
        '「不错！『双鲤归渊』正指合璧两半玉鲤——你既已认出『砚』字，后房暗库里的原契与另半玉鲤就该由你亲启。」';
      memoryBadge = recordMemoryTrigger(state, 'decoded_with_jade');
    } else {
      rememberPlayerAction(state, 'knowsBackroomSecret');
      text =
        '「好眼力！『霜降听雨，双鲤归渊』正是暗库口诀。另一半玉鲤与原契都在后房门内，只是你还得先验清柜上玉佩的暗纹。」';
      memoryBadge = recordMemoryTrigger(state, 'decoded_cipher');
    }
  } else if (choice.id === 'ask_carp_mark') {
    rememberPlayerAction(state, 'askedIdentity');
    rememberPlayerAction(state, 'knowsBackroomSecret');
    state.pawnbrokerPose = 'relieved';
    if (flags.inspectedTicket) {
      rememberPlayerAction(state, 'decodedCipher');
      text =
        '「『砚』字是我亲手请匠人刻下的。你是沈家遗孤，当年老掌柜把原契与另一半玉鲤锁进后房暗库，等你长大亲启。」';
    } else {
      text =
        '「『砚』字是我十二年前刻的。老掌柜将另半双鲤与原契锁在后房暗库里，再对照柜上当票暗语，你便全明白了。」';
    }
    memoryBadge = recordMemoryTrigger(state, 'carp_mark_truth');
  } else if (choice.id === 'ask_door_secret') {
    rememberPlayerAction(state, 'askedIdentity');
    if (flags.triedDoorEarly) {
      state.pawnbrokerPose = 'leaning';
      rememberPlayerAction(state, 'knowsBackroomSecret');
      if (flags.inspectedTicket) {
        rememberPlayerAction(state, 'decodedCipher');
      }
      text =
        '「你偷试后房门铜锁时我就笑了——暗库里锁着甲午年原契与另一半双鲤玉佩。老掌柜立规矩，是怕你未明真相便贸然启锁。」';
      memoryBadge = recordMemoryTrigger(state, 'door_secret_remembered');
    } else if (flags.decodedCipher || flags.foundCarpMark) {
      state.pawnbrokerPose = 'leaning';
      rememberPlayerAction(state, 'knowsBackroomSecret');
      text =
        '「后房暗库封存着十二年前的原契与另一半双鲤玉佩。我与老掌柜约定，待你识破暗语与暗纹，便可取铜钥匙亲启。」';
      memoryBadge = recordMemoryTrigger(state, 'door_secret_earned');
    } else {
      state.pawnbrokerPose = 'calm';
      text =
        '「老掌柜定过规矩：不知暗库所藏，不可轻启后房门。小掌柜不妨先查清柜上当票与玉佩，再来问我。」';
      if (flags.inspectedShelf) {
        memoryBadge = recordMemoryTrigger(state, 'shelf_hint_memory');
      }
    }
  }

  recountSolvedPuzzles(state);

  state.dialogue = {
    speaker: '典当人 · 沈素秋',
    portrait: 'shen',
    text,
    memoryBadge,
  };

  if (flags.knowsBackroomSecret && flags.foundCarpMark && flags.decodedCipher) {
    state.dialogueChoices = [];
    state.phase = 'playing';
  } else {
    state.dialogueChoices = buildPawnbrokerChoices(state);
    state.phase = 'dialogue';
  }

  return { endingId: null };
}

export function getHotspotRereadText(state, hotspotId) {
  const { flags, readCounts } = state;
  const count = readCounts[hotspotId] || 1;

  if (hotspotId === 'ticket') {
    if (flags.doorUnlocked) return HOTSPOT_REREAD_LINES.ticket.afterUnlock;
    if (flags.decodedCipher) return HOTSPOT_REREAD_LINES.ticket.afterCipher;
    return count <= 1 ? HOTSPOT_REREAD_LINES.ticket.initial : HOTSPOT_REREAD_LINES.ticket.reread;
  }

  if (hotspotId === 'jade') {
    if (flags.doorUnlocked) return HOTSPOT_REREAD_LINES.jade.afterUnlock;
    if (flags.decodedCipher) return HOTSPOT_REREAD_LINES.jade.afterCipher;
    return count <= 1 ? HOTSPOT_REREAD_LINES.jade.initial : HOTSPOT_REREAD_LINES.jade.reread;
  }

  if (hotspotId === 'door') {
    if (flags.doorUnlocked) return HOTSPOT_REREAD_LINES.door.unlocked;
    if (flags.knowsBackroomSecret && flags.foundCarpMark) return HOTSPOT_REREAD_LINES.door.readyToUnlock;
    if (flags.triedDoorEarly) return HOTSPOT_REREAD_LINES.door.lockedAfterEarly;
    return HOTSPOT_REREAD_LINES.door.lockedInitial;
  }

  if (hotspotId === 'shelf') {
    if (flags.knowsBackroomSecret) return HOTSPOT_REREAD_LINES.shelf.afterSecret;
    return count <= 1 ? HOTSPOT_REREAD_LINES.shelf.first : HOTSPOT_REREAD_LINES.shelf.second;
  }

  if (hotspotId === 'window') {
    if (state.ending) return HOTSPOT_REREAD_LINES.window.ending;
    return count <= 1 ? HOTSPOT_REREAD_LINES.window.first : HOTSPOT_REREAD_LINES.window.second;
  }

  return '「灯影摇曳，深夜的听雨当铺静得只听见雨声。」';
}
