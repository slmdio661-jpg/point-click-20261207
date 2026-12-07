/**
 * 深夜当铺 · 听雨典当行 — 双房间分支对话系统与 NPC 记忆反馈引擎
 * 含 6 处主线对话分支点与 6+ 项沈素秋可见记忆回应。
 */

import {
  addClue,
  recountProgress,
  triggerActionFlash,
} from './game-state.js';
import {
  ENDING_CATALOG,
  REREAD_TEXTS,
} from './story-catalog.js';

const MEMORY_LABELS = {
  triedDoorEarly: '试锁暗库',
  cinnabarUsedOnTicket: '朱砂显字',
  collectedMirror: '取下古铜镜',
  foundJadeMark: '识破「砚」字',
  inspectedWindow: '雨窗留神',
  readSecretLedger: '阅览甲午秘账',
  earlyStance: '初见立心',
};

/**
 * 记录一条可被沈素秋记住的玩家行为标志。
 */
export function recordMemoryFlag(state, flag) {
  if (!state || !state.flags) return false;
  if (flag in state.flags && typeof state.flags[flag] === 'boolean') {
    const wasSet = state.flags[flag];
    state.flags[flag] = true;
    return !wasSet;
  }
  return false;
}

/**
 * 触发并拼装可见的 NPC 记忆徽标，同步累计 memoryTriggeredCount。
 */
export function triggerMemoryBadge(state, memoryKey, detailLabel = '') {
  const triggered = state.flags.triggeredMemories || (state.flags.triggeredMemories = {});
  if (!triggered[memoryKey]) {
    triggered[memoryKey] = true;
    state.flags.memoryTriggeredCount = (state.flags.memoryTriggeredCount || 0) + 1;
  }
  const label = detailLabel || MEMORY_LABELS[memoryKey] || memoryKey;
  return `她记住了你的举动 · ${label}`;
}

/**
 * 根据当前记忆标志组合，生成沈素秋在前堂的动态记忆评语与徽标。
 */
function composeFrontHallMemoryReaction(state) {
  const f = state.flags;
  const activeTags = [];
  if (f.triedDoorEarly) activeTags.push('试锁');
  if (f.cinnabarUsedOnTicket) activeTags.push('朱砂印痕');
  if (f.foundJadeMark) activeTags.push('玉尾「砚」字');
  if (f.collectedMirror) activeTags.push('素面铜镜');
  if (f.inspectedWindow) activeTags.push('雨窗警觉');

  if (f.triedDoorEarly && f.cinnabarUsedOnTicket) {
    return {
      pose: 'alert',
      badge: triggerMemoryBadge(state, 'combo_door_cinnabar', '试锁＋朱砂印痕'),
      line: '「你方才先去试了后房铜锁，指尖又沾着新朱砂……不愧是陈老东家一手带出的当铺传人，既守规矩，也肯追根究底。」',
    };
  }
  if (f.cinnabarUsedOnTicket && f.foundJadeMark) {
    return {
      pose: 'moved',
      badge: triggerMemoryBadge(state, 'combo_cipher_jade', '朱砂暗字＋双鲤「砚」字'),
      line: '「你既用朱砂显出了当票里的十六字，又看清了双鲤鱼尾的『砚』字……看来十年不见，你已长成能独当一面的人了。」',
    };
  }
  if (f.collectedMirror) {
    return {
      pose: 'revealing',
      badge: triggerMemoryBadge(state, 'collectedMirror', '博古架古铜镜'),
      line: '「你连博古架暗格里的素面铜镜都寻出来了？当年老东家曾说，唯有心细如发之人，才会在进暗库前先备照影镜。」',
    };
  }
  if (f.triedDoorEarly) {
    return {
      pose: 'alert',
      badge: triggerMemoryBadge(state, 'triedDoorEarly', '早先试锁暗库'),
      line: '「方才听见后房挂锁轻响，你已试过暗库门了吧？老东家立的规矩没错——没看懂当票与玉佩前，那扇门确实不该贸然推开。」',
    };
  }
  if (f.inspectedWindow) {
    return {
      pose: 'alert',
      badge: triggerMemoryBadge(state, 'inspectedWindow', '月洞雨窗望巷'),
      line: '「我见你方才频频望向月洞雨窗……你也听见巷口雨靴踩水的动静了？今夜未必只有我一个不速之客，我们得抓紧些。」',
    };
  }
  if (f.cinnabarUsedOnTicket) {
    return {
      pose: 'revealing',
      badge: triggerMemoryBadge(state, 'cinnabarUsedOnTicket', '朱砂显出当票暗字'),
      line: '「你手指间泛着听雨朱砂的沉香，当票背面的明矾隐字已经现形了吧？再瞧瞧那半块青白双鲤，答案就在眼前。」',
    };
  }
  if (f.foundJadeMark) {
    return {
      pose: 'moved',
      badge: triggerMemoryBadge(state, 'foundJadeMark', '细察玉佩「砚」字'),
      line: '「你盯着鱼尾那道『砚』字看了许久……林砚，这并非巧合。你怀里从小戴着的旧玉绳，是不是也编着一样的双结？」',
    };
  }

  return {
    pose: 'calm',
    badge: activeTags.length ? `她记住了你的举动 · ${activeTags.join('＋')}` : '',
    line: '「掌柜的，子时叩门实属唐突。十年前甲午霜降，听雨当铺收过半块青白双鲤玉佩——今夜，我是来赎旧约的。」',
  };
}

/**
 * 房间一（前堂）沈素秋对话入口：涵盖分支1（雨夜探询）、分支2（初见立心）与分支3（揭破甲午旧约）。
 */
export function openFrontHallDialogue(state, audio) {
  const f = state.flags;
  state.phase = 'dialogue';
  state.showClueDrawer = false;
  state.selectedItem = null;
  state.dialogueTurns += 1;

  const reaction = composeFrontHallMemoryReaction(state);
  state.pawnbrokerPose = reaction.pose;

  // 分支点 2：已查验当票或玉佩之一，尚未表态初见立场时，触发立场抉择
  if ((f.cinnabarUsedOnTicket || f.foundJadeMark) && !f.earlyStance && !f.knowsVaultSecret) {
    state.dialogue = {
      speaker: '沈素秋',
      subtitle: '前堂 · 初见立心',
      text: `${reaction.line}\n「林砚，在说出甲午霜降夜的全部实情之前，我想先问你一句：面对我这个冒雨闯入的陌生来客，你心里是几分信，几分防？」`,
      memoryBadge: reaction.badge,
      portraitMood: reaction.pose,
    };
    state.dialogueChoices = [
      {
        id: 'stance_trust',
        label: '「玉佩与旧票俱在，你若与林家有渊源，我愿先信你三分。」',
        tag: '立场 · 坦诚相待',
      },
      {
        id: 'stance_guard',
        label: '「雨夜风声紧，我守着老东家基业，未验明原契前绝不轻信。」',
        tag: '立场 · 谨守戒心',
      },
      {
        id: 'stance_measure',
        label: '「不凭空信，也不妄断——待我看完当票、玉佩与暗库账册再定。」',
        tag: '立场 · 凭据定夺',
      },
    ];
    audio?.playWoodTap?.();
    return;
  }

  // 构建常规与主线突破选项（分支点 1 与 分支点 3）
  const choices = [];

  if (f.cinnabarUsedOnTicket && f.foundJadeMark && !f.knowsVaultSecret) {
    choices.push({
      id: 'front_breakthrough',
      label: '亮出朱砂暗字与玉尾「砚」字：「你到底是谁？后房暗库里锁着什么？」',
      tag: '关键质询 · 揭开甲午秘密',
    });
  }

  if (!f.knowsVaultSecret) {
    choices.push({
      id: 'front_ask_ticket',
      label: '「甲午年的死当早过赎期，这张泛黄当票为何偏要在今夜拿出来？」',
      tag: '追问当票',
    });
    choices.push({
      id: 'front_ask_jade',
      label: '「这半块青白双鲤断面平直如刀削，另一半如今落在何处？」',
      tag: '追问玉佩',
    });
    choices.push({
      id: 'front_ask_door',
      label: '「你方才一直瞥向右侧雕花门，听雨暗库里藏着你要找的东西？」',
      tag: '探问暗库',
    });
  } else {
    choices.push({
      id: 'front_after_secret_vault',
      label: '「姨母，暗库里还需什么物件？博古架与铜钥匙都够了吗？」',
      tag: '筹备入库',
    });
    choices.push({
      id: 'front_after_secret_rain',
      label: '「十年过去了，当年追查林家的那些人，今夜可还在城中？」',
      tag: '打探旧案',
    });
  }

  choices.push({
    id: 'close_dialogue',
    label: '「我先回柜台再查验一番。」',
    tag: '暂别',
  });

  state.dialogue = {
    speaker: '沈素秋',
    subtitle: f.knowsVaultSecret ? '前堂 · 姨母沈素秋' : '前堂 · 深夜典当客',
    text: reaction.line,
    memoryBadge: reaction.badge,
    portraitMood: reaction.pose,
  };
  state.dialogueChoices = choices.slice(0, 4);
  audio?.playWoodTap?.();
}

/**
 * 房间二（后房暗库）沈素秋对话入口：涵盖分支4（秘账追兵质询）、分支5（双鲤重逢）与分支6（三结局终极抉择）。
 */
export function openVaultDialogue(state, audio) {
  const f = state.flags;
  state.phase = 'dialogue';
  state.showClueDrawer = false;
  state.selectedItem = null;
  state.dialogueTurns += 1;

  // 分支点 6：六大谜题全部完成（原契验印完毕），触发三结局终极抉择！
  if (f.deedVerified) {
    state.pawnbrokerPose = 'moved';
    const stanceNote =
      f.earlyStance === 'guard'
        ? '你从初见便谨守戒心，如今连秘账追兵之患也一并查明；'
        : f.earlyStance === 'trust'
          ? '你从初见便肯给我留三分温情，却也未忘细察老东家的秘账警语；'
          : '你一路凭据步步推演，终于让十年旧契在今夜水落石出；';
    const badge = triggerMemoryBadge(
      state,
      'final_reckoning',
      f.earlyStance ? `初见立心＋秘账警语＋原契验印` : '双鲤合璧＋原契验印'
    );
    const ledgerHint = f.readSecretLedger
      ? '（已阅《甲午秘账》追兵警语）'
      : '（暗库旧风波未平）';

    state.dialogue = {
      speaker: '沈素秋',
      subtitle: '听雨暗库 · 终局抉择',
      text: `「${stanceNote}听雨印既已合璧，老东家留给你的绝笔我也看清了。林砚，天亮之前，你是随我带着双鲤归乡，还是另有打算？」`,
      memoryBadge: badge,
      portraitMood: 'moved',
    };
    state.dialogueChoices = [
      {
        id: 'ending_return_jade',
        label: '【物归原主】合璧双鲤与原契尽数归还，熄灯随姨母趁晓雨归乡',
        tag: '结局一 · 双鲤归渊',
      },
      {
        id: 'ending_bitter_parting',
        label: `【半契留痕】焚毁秘账涉名页，分鲤留守引开旧探，护姨母先渡南码头 ${ledgerHint}`,
        tag: '结局二 · 孤灯分鲤',
      },
      {
        id: 'ending_seal_pact',
        label: '【续守当铺】原契背书续守听雨灯火，双鲤入匣，邀姨母同留暗库',
        tag: '结局三 · 听雨守契',
      },
    ];
    audio?.playLanternBell?.();
    return;
  }

  // 分支点 5：铜镜照壁与檀木匣已启，尚待朱砂验印
  if (f.boxOpened) {
    state.pawnbrokerPose = 'moved';
    const badge = triggerMemoryBadge(state, 'vault_box_reunited', '照影启匣 · 双鲤重逢');
    state.dialogue = {
      speaker: '沈素秋',
      subtitle: '听雨暗库 · 双鲤重逢',
      text: '「十年了……另一半青白双鲤竟然真的安然躺在这檀木匣中。只可惜《听雨原契》上的骑缝听雨印尚缺右半，须得用前堂那盒朱砂印泥补全，旧约才算真正落定。」',
      memoryBadge: badge,
      portraitMood: 'moved',
    };
    state.dialogueChoices = [
      {
        id: 'vault_ask_seal',
        label: '「用朱砂补全听雨印之后，这桩甲午旧案便再无隐情了吗？」',
        tag: '追问原契',
      },
      {
        id: 'close_dialogue',
        label: '「我这就取朱砂印泥为原契验印。」',
        tag: '继续查验',
      },
    ];
    audio?.playJadeChime?.();
    return;
  }

  // 分支点 4：读过《甲午秘账》后质询追兵警语，显性回应初见立场
  if (f.readSecretLedger && !f.confrontedLedgerWarning) {
    state.pawnbrokerPose = 'alert';
    const badge = triggerMemoryBadge(state, 'readSecretLedger', '甲午秘账 · 南码头警语');
    const stanceReply =
      f.earlyStance === 'guard'
        ? '你方才在前堂便对我存着几分戒备，如今翻出秘账末页，怕是更觉我此来凶险吧？'
        : f.earlyStance === 'trust'
          ? '你方才在前堂那样坦诚待我，我本不忍把追兵的凶险牵连到你头上……'
          : '你一向只信白纸黑字的凭据，老东家果然把最要紧的警语写进了秘账。';

    state.dialogue = {
      speaker: '沈素秋',
      subtitle: '听雨暗库 · 秘账对质',
      text: `「你翻到了陈老东家的《甲午秘账》……${stanceReply}不错，盐司旧探半月前又出现在南码头，我今夜冒雨潜入，正是怕这半块玉佩落入贼手。」`,
      memoryBadge: badge,
      portraitMood: 'alert',
    };
    state.dialogueChoices = [
      {
        id: 'vault_confront_pursuers',
        label: '「既是旧探未散，我们更该先解开照影壁龛与檀木匣，看清原契写着什么。」',
        tag: '定策破局',
      },
      {
        id: 'vault_ask_mirror_clue',
        label: '「秘账说必先以铜镜入壁龛照影，那面素面铜镜就在前堂博古架吗？」',
        tag: '核对线索',
      },
    ];
    audio?.playWoodTap?.();
    return;
  }

  // 常规暗库对话
  state.pawnbrokerPose = f.mirrorBeamLit ? 'revealing' : 'calm';
  const badge = f.mirrorBeamLit
    ? triggerMemoryBadge(state, 'vault_mirror_lit', '铜镜照壁 · 坤位光路')
    : f.readSecretLedger
      ? triggerMemoryBadge(state, 'readSecretLedger', '阅览甲午秘账')
      : '';

  const text = f.mirrorBeamLit
    ? '「坤位光路正打在双鲤浮雕之上！你看檀木匣口那道细窄锯齿缝，是不是与甲午泛黄当票的骑缝缺口如出一辙？」'
    : '「这听雨暗库十年未改分毫。左侧甲午账柜里应存着老东家的秘录，右侧照影壁龛则缺一面能折射油灯的铜镜。」';

  state.dialogue = {
    speaker: '沈素秋',
    subtitle: '听雨暗库 · 姨母沈素秋',
    text,
    memoryBadge: badge,
    portraitMood: state.pawnbrokerPose,
  };
  state.dialogueChoices = [
    {
      id: 'vault_ask_mirror_clue',
      label: '「照影壁龛与双鲤檀木匣之间，究竟藏着怎样的机关？」',
      tag: '商议机关',
    },
    {
      id: 'close_dialogue',
      label: '「明白了，我继续在暗库里查验。」',
      tag: '继续探索',
    },
  ];
  audio?.playWoodTap?.();
}

/**
 * 正式进入指定结局并记录结算数据。
 */
export function commitEndingChoice(state, endingId, audio) {
  const endingDef = ENDING_CATALOG[endingId] || ENDING_CATALOG.return_jade;
  recountProgress(state);
  state.phase = 'ending';
  state.closeup = null;
  state.showClueDrawer = false;
  state.selectedItem = null;
  state.dialogueChoices = [];
  state.ending = {
    ...endingDef,
    stats: {
      puzzlesSolved: state.puzzlesSolved,
      totalPuzzles: state.totalPuzzles,
      cluesFound: state.cluesFound,
      totalClues: state.totalClues,
      dialogueTurns: state.dialogueTurns,
      elapsedSec: Math.floor(state.elapsedSec),
      memoryTriggeredCount: state.flags.memoryTriggeredCount || 0,
      earlyStance: state.flags.earlyStance || 'measure',
    },
  };
  state.dialogue = {
    speaker: '终幕',
    subtitle: endingDef.banner,
    text: endingDef.paragraphs[endingDef.paragraphs.length - 1],
    memoryBadge: endingDef.badge,
    portraitMood: 'moved',
  };
  triggerActionFlash(state, `${endingDef.banner} · ${endingDef.title}`, 'gold', 4.0);
  audio?.playLanternBell?.();
  return state.ending;
}

/**
 * 处理玩家点击或按键选择对话分支。
 */
export function handleDialogueSelection(state, optionIndex, audio) {
  if (state.phase !== 'dialogue') return false;
  const choice = state.dialogueChoices[optionIndex];
  if (!choice) return false;

  const f = state.flags;
  state.dialogueTurns += 1;
  state.hoveredChoice = -1;

  switch (choice.id) {
    case 'stance_trust':
      f.earlyStance = 'trust';
      state.pawnbrokerPose = 'moved';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 记下你的坦诚',
        text: '「听你肯先信我三分，这十年的冷雨仿佛都暖了些。我不会辜负这份信任——待你看清当票暗字与玉尾刻痕，我便把甲午夜的一切和盘托出。」',
        memoryBadge: triggerMemoryBadge(state, 'earlyStance', '初见立心 · 坦诚相待'),
        portraitMood: 'moved',
      };
      state.dialogueChoices = buildPostStanceChoices(state);
      audio?.playJadeChime?.();
      return true;

    case 'stance_guard':
      f.earlyStance = 'guard';
      state.pawnbrokerPose = 'alert';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 记下你的戒心',
        text: '「说得极是。乱世雨夜，守铺之人本就该步步设防。你尽管按规矩查验当票与玉佩——若连你也信不过自己掌中的证据，我又怎敢把后半截托付给你？」',
        memoryBadge: triggerMemoryBadge(state, 'earlyStance', '初见立心 · 谨守戒心'),
        portraitMood: 'alert',
      };
      state.dialogueChoices = buildPostStanceChoices(state);
      audio?.playWoodTap?.();
      return true;

    case 'stance_measure':
      f.earlyStance = 'measure';
      state.pawnbrokerPose = 'calm';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 记下你的沉稳',
        text: '「不妄信、不妄断，果真有陈老东家当年审契的气度。那就凭实物说话吧——当票里的暗字与玉佩上的刻痕，自会替我作证。」',
        memoryBadge: triggerMemoryBadge(state, 'earlyStance', '初见立心 · 凭据定夺'),
        portraitMood: 'calm',
      };
      state.dialogueChoices = buildPostStanceChoices(state);
      audio?.playWoodTap?.();
      return true;

    case 'front_breakthrough':
      f.knowsVaultSecret = true;
      addClue(state, 'vault_secret');
      state.pawnbrokerPose = 'moved';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 身世揭晓',
        text: '「林砚，我是你母亲的胞妹沈素秋。十年前甲午霜降，林家遭盐运旧案株连，我连夜将尚在襁褓中的你托付给陈老东家，挥刀将双鲤玉佩一分为二——半块留我带走作信物，另半块与《听雨原契》一同锁进了后房听雨暗库。如今规矩已全，请取出铜钥匙，随我入暗库吧。」',
        memoryBadge: triggerMemoryBadge(state, 'vault_secret_unlocked', '识破双证 · 甲午托孤真相'),
        portraitMood: 'moved',
      };
      state.dialogueChoices = [
        {
          id: 'close_dialogue',
          label: '「原来如此……我这就用铜钥匙开启雕花后房门。」',
          tag: '前往暗库',
        },
      ];
      triggerActionFlash(state, '线索揭晓：甲午霜降旧约 · 现可用铜钥匙开启后房暗库门', 'jade', 3.4);
      audio?.playLanternBell?.();
      return true;

    case 'front_ask_ticket':
      state.pawnbrokerPose = 'revealing';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 当票玄机',
        text: '「这张甲午当票并非寻常死当存根。老东家当年以明矾暗写夹层字句，须用听雨当铺特调的朱砂印泥轻覆其上，方能令暗语浮红。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'revealing',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「明白了，我去柜台取朱砂印泥查验当票。」', tag: '返回查验' },
      ];
      audio?.playPaperRustle?.();
      return true;

    case 'front_ask_jade':
      state.pawnbrokerPose = 'moved';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 双鲤半璧',
        text: '「它是当年匆忙间以金工刀亲手剖开的。你若细看鱼尾暗纹，便会明白它为何偏偏送回听雨当铺——也为何偏偏由你经手。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'moved',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「我去仔细查验那半块青白玉佩。」', tag: '返回查验' },
      ];
      audio?.playJadeChime?.();
      return true;

    case 'front_ask_door':
      state.pawnbrokerPose = 'alert';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 暗库规矩',
        text: '「听雨暗库锁着甲午年的原契与另半块双鲤。老东家定下规矩：必先验明当票暗字、辨出玉佩真主，方可动用黄铜旧匙启门。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'alert',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「待我查清当票与玉佩，再回来向你求证。」', tag: '继续调查' },
      ];
      audio?.playWoodTap?.();
      return true;

    case 'front_after_secret_vault':
      state.pawnbrokerPose = 'revealing';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 入库准备',
        text: '「当票暗字写着『铜镜照壁，原契验印』。除了铜钥匙、泛黄当票与朱砂印泥，前堂博古架上似乎还留着老东家那面素面古铜镜，不妨一并带上。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'revealing',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「好，我备齐物件便开启雕花后房门。」', tag: '继续行动' },
      ];
      audio?.playWoodTap?.();
      return true;

    case 'front_after_secret_rain':
      state.pawnbrokerPose = 'alert';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '前堂 · 檐外风声',
        text: '「十年来我隐姓埋名避走江南，直到上月才听闻盐司旧案的余党重现运河码头。老东家生前谨慎，暗库账柜里定有记述，我们先入库查明。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'alert',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「我们即刻去听雨暗库查看。」', tag: '继续行动' },
      ];
      audio?.playWoodTap?.();
      return true;

    case 'vault_confront_pursuers':
      f.confrontedLedgerWarning = true;
      state.pawnbrokerPose = 'moved';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '听雨暗库 · 齐心破局',
        text: '「你既不慌乱，我心里也定了大半。按秘账所写，先把古铜镜安入右侧照影壁龛，照出檀木匣的机关位置，再用甲午当票对榫开匣。」',
        memoryBadge: triggerMemoryBadge(state, 'confronted_pursuers', '直面南码头追兵警语'),
        portraitMood: 'moved',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「就按此法行事。」', tag: '回到暗库' },
      ];
      audio?.playWoodTap?.();
      return true;

    case 'vault_ask_mirror_clue':
      state.pawnbrokerPose = 'revealing';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '听雨暗库 · 机关脉络',
        text: '「第一步将博古架寻来的古铜镜置入照影壁龛，折灯影照亮坤位铭文；第二步以泛黄当票的骑缝锯齿对榫开启双鲤檀木匣；最后以朱砂印泥补全原契听雨印。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'revealing',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「脉络清楚了，我这就去动手。」', tag: '回到暗库' },
      ];
      audio?.playWoodTap?.();
      return true;

    case 'vault_ask_seal':
      state.pawnbrokerPose = 'moved';
      state.dialogue = {
        speaker: '沈素秋',
        subtitle: '听雨暗库 · 原契附言',
        text: '「老东家当年说过，听雨印合璧之日，原契夹层里的最后一段手书也会一并公诸于众。林砚，盖下这最后一印吧。」',
        memoryBadge: state.dialogue.memoryBadge,
        portraitMood: 'moved',
      };
      state.dialogueChoices = [
        { id: 'close_dialogue', label: '「我这就用朱砂印泥补全听雨印。」', tag: '前去验印' },
      ];
      audio?.playCinnabarStamp?.();
      return true;

    case 'ending_return_jade':
      commitEndingChoice(state, 'return_jade', audio);
      return true;

    case 'ending_bitter_parting':
      commitEndingChoice(state, 'bitter_parting', audio);
      return true;

    case 'ending_seal_pact':
      commitEndingChoice(state, 'seal_pact', audio);
      return true;

    case 'close_dialogue':
    default:
      state.phase = 'playing';
      state.dialogueChoices = [];
      audio?.playWoodTap?.();
      return true;
  }
}

function buildPostStanceChoices(state) {
  const f = state.flags;
  if (f.cinnabarUsedOnTicket && f.foundJadeMark && !f.knowsVaultSecret) {
    return [
      {
        id: 'front_breakthrough',
        label: '亮出朱砂暗字与玉尾「砚」字：「此刻证据俱全，告诉我甲午夜的真相吧。」',
        tag: '关键质询 · 揭开甲午秘密',
      },
      {
        id: 'close_dialogue',
        label: '「我先回柜台理清思绪。」',
        tag: '暂别',
      },
    ];
  }
  return [
    {
      id: 'close_dialogue',
      label: '「好，我先查清剩余的当票与玉佩线索，再来找你。」',
      tag: '继续调查',
    },
  ];
}

/**
 * 获取各热点的多阶段重读台词（根据进度与已读次数自然演变，杜绝千篇一律）。
 */
export function getHotspotRereadLine(state, hotspotId) {
  const f = state.flags;
  const lines = REREAD_TEXTS[hotspotId] || ['静夜无声，唯有雨滴叩檐。'];
  const count = state.readCounts[hotspotId] || 0;

  if (hotspotId === 'seal_box') {
    return f.collectedCinnabar ? lines[1] : lines[0];
  }
  if (hotspotId === 'ticket') {
    return f.cinnabarUsedOnTicket ? lines[1] : lines[0];
  }
  if (hotspotId === 'jade') {
    return f.foundJadeMark ? lines[1] : lines[0];
  }
  if (hotspotId === 'shelf') {
    return f.collectedMirror ? lines[1] : lines[0];
  }
  if (hotspotId === 'door') {
    return f.doorUnlocked ? lines[1] : lines[0];
  }
  if (hotspotId === 'ledger_cabinet') {
    return f.readSecretLedger ? lines[1] : lines[0];
  }
  if (hotspotId === 'mirror_stand') {
    return f.mirrorBeamLit ? lines[1] : lines[0];
  }
  if (hotspotId === 'sandalwood_box') {
    if (f.deedVerified) return lines[3];
    if (f.boxOpened) return lines[2];
    if (f.mirrorBeamLit) return lines[1];
    return lines[0];
  }

  return lines[count % lines.length];
}
