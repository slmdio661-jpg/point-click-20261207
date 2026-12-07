// Deterministic screenshot state presets for Midnight Pawnshop v2 (?shot=cover|dialogue|puzzle|ending).
// Every shot guarantees all 5 visual pillars: rich painted scene + characters, 3+ glowing hotspots,
// crisp untruncated dialogue + portrait, 4-item inventory strip, and distinct dramatic composition.

function buildInventory(overrides = {}) {
  const base = [
    { id: 'key', name: '铜钥匙', subtitle: '后房暗库匙', owned: true, used: false, activeGlow: false },
    { id: 'ticket', name: '泛黄当票', subtitle: '甲午旧票', owned: true, used: false, activeGlow: false },
    { id: 'cinnabar', name: '朱砂印泥', subtitle: '青花印盒', owned: true, used: false, activeGlow: false },
    { id: 'mirror', name: '古铜镜', subtitle: '照影铜镜', owned: true, used: false, activeGlow: false },
  ];
  return base.map((item) => ({
    ...item,
    ...(overrides[item.id] || {}),
  }));
}

function ensureFlags(state, patch) {
  state.flags = {
    inspectedWindow: false,
    inspectedShelf: false,
    triedDoorEarly: false,
    collectedKey: true,
    collectedTicket: true,
    collectedCinnabar: true,
    collectedMirror: false,
    cinnabarUsedOnTicket: false,
    foundJadeMark: false,
    doorUnlocked: false,
    readSecretLedger: false,
    mirrorBeamLit: false,
    vaultBoxOpened: false,
    deedVerified: false,
    memoryTriggeredCount: 0,
    ...(state.flags || {}),
    ...patch,
  };
}

export function applyShotPreset(state, shotName) {
  if (!state || !shotName) return state;
  const key = String(shotName).toLowerCase().trim();

  // Clear transient modals/drawers cleanly
  state.closeup = null;
  state.showClueDrawer = false;
  state.hoveredButton = null;
  state.hoveredChoice = -1;
  state.hoveredItem = null;
  state.hoveredSlot = null;
  state.actionFlash = null;
  state.ripples = [];
  state.dialogueChoices = [];
  state.ending = null;
  state.shotMode = key;
  state.cursor = {
    x: 640,
    y: 360,
    inside: false,
    mode: 'default',
    label: '',
    visibleInShot: false,
  };

  if (key === 'cover' || key === '1-cover') {
    state.room = 'front_hall';
    state.phase = 'playing';
    state.time = 3.2;
    state.pawnbrokerPose = 'calm';
    state.doorOpenAmount = 0.08;
    state.beamIntensity = 0;
    state.boxOpenAmount = 0;
    state.puzzlesSolved = 2;
    state.cluesFound = 3;
    state.selectedItem = null;
    state.hoveredHotspot = 'jade';
    state.player = {
      x: 590,
      y: 472,
      targetX: 590,
      targetY: 472,
      facing: -1,
      walkCycle: 0.35,
      moving: false,
    };
    state.inventory = buildInventory({
      key: { owned: true, used: false },
      ticket: { owned: true, used: false },
      cinnabar: { owned: true, used: false },
      mirror: { owned: true, used: false },
    });
    ensureFlags(state, {
      inspectedWindow: true,
      collectedMirror: true,
      cinnabarUsedOnTicket: false,
      foundJadeMark: true,
      doorUnlocked: false,
      memoryTriggeredCount: 1,
    });
    state.cursor = {
      x: 716,
      y: 348,
      inside: true,
      label: '细察 · 双鲤玉佩',
      mode: 'inspect',
      visibleInShot: true,
    };
    state.clues = [
      { title: '甲午旧票', detail: '霜降夜立下的青白半鲤玉佩当票。' },
      { title: '玉佩暗刻「砚」', detail: '细察半鲤玉佩边缘，隐约刻有小字「砚」。' },
      { title: '暗库门锁', detail: '右墙雕花后房门通向「听雨暗库」。' },
    ];
    state.dialogue = {
      speaker: '沈素秋',
      portrait: 'shen',
      pose: 'calm',
      memoryBadge: '',
      text: '「子时雨急。这枚青白双鲤玉佩，小掌柜可还认得甲午当票上的朱砂旧印？」',
    };
    return state;
  }

  if (key === 'dialogue' || key === '2-dialogue') {
    state.room = 'front_hall';
    state.phase = 'playing';
    state.time = 6.4;
    state.pawnbrokerPose = 'leaning';
    state.doorOpenAmount = 0.12;
    state.beamIntensity = 0;
    state.boxOpenAmount = 0;
    state.puzzlesSolved = 3;
    state.cluesFound = 4;
    state.selectedItem = 'cinnabar';
    state.hoveredHotspot = 'pawnbroker';
    state.player = {
      x: 365,
      y: 472,
      targetX: 365,
      targetY: 472,
      facing: -1,
      walkCycle: 0,
      moving: false,
    };
    state.inventory = buildInventory({
      key: { owned: true, used: false },
      ticket: { owned: true, used: false },
      cinnabar: { owned: true, used: false, activeGlow: true },
      mirror: { owned: true, used: false },
    });
    ensureFlags(state, {
      triedDoorEarly: true,
      cinnabarUsedOnTicket: true,
      foundJadeMark: true,
      collectedMirror: true,
      doorUnlocked: false,
      memoryTriggeredCount: 3,
    });
    state.clues = [
      { title: '朱砂显影暗语', detail: '当票背面显出「子时坤位 · 暗库启」暗印。' },
      { title: '玉佩暗刻「砚」', detail: '半鲤玉佩正是林砚身世之信物。' },
      { title: '试锁警觉', detail: '沈素秋留意到你曾暗中试探后房门锁。' },
      { title: '古铜镜', detail: '博古架上取下的旧镜似与暗库有关。' },
    ];
    state.dialogue = {
      speaker: '沈素秋',
      portrait: 'shen',
      pose: 'leaning',
      memoryBadge: '★ 她记住了你的举动 · 试锁＋朱砂印痕',
      text: '「你方才不仅借朱砂显出了当票暗语，还偷试了后房门的铜锁——老掌柜的警觉，你倒学了十成。」',
    };
    state.dialogueChoices = [
      {
        id: 'press_cinnabar',
        label: '出示显影当票：「暗印写着甲午暗库，你究竟是谁？」',
        tag: '朱砂记忆',
        tagType: 'memory',
        highlighted: true,
      },
      {
        id: 'guard_secret',
        label: '按住玉佩：「典当行自有规矩，来历不明之物概不启库。」',
        tag: '立场抉择',
        tagType: 'stance',
      },
      {
        id: 'admit_lock',
        label: '坦承试锁：「门后气息古怪，我须先替师父守住暗库。」',
        tag: '试锁记忆',
        tagType: 'memory',
      },
    ];
    return state;
  }

  if (key === 'puzzle' || key === '3-puzzle') {
    state.room = 'vault_room';
    state.phase = 'playing';
    state.time = 9.6;
    state.pawnbrokerPose = 'surprised';
    state.doorOpenAmount = 1.0;
    state.beamIntensity = 1.0;
    state.boxOpenAmount = 0.28;
    state.puzzlesSolved = 4;
    state.cluesFound = 5;
    state.selectedItem = 'mirror';
    state.hoveredHotspot = 'mirror_stand';
    state.player = {
      x: 845,
      y: 476,
      targetX: 845,
      targetY: 476,
      facing: 1,
      walkCycle: 0.25,
      moving: false,
    };
    state.inventory = buildInventory({
      key: { owned: true, used: true },
      ticket: { owned: true, used: true },
      cinnabar: { owned: true, used: false },
      mirror: { owned: true, used: false, activeGlow: true },
    });
    ensureFlags(state, {
      triedDoorEarly: true,
      cinnabarUsedOnTicket: true,
      foundJadeMark: true,
      collectedMirror: true,
      doorUnlocked: true,
      readSecretLedger: true,
      mirrorBeamLit: true,
      vaultBoxOpened: false,
      deedVerified: false,
      memoryTriggeredCount: 3,
    });
    state.clues = [
      { title: '朱砂显影暗语', detail: '当票显出暗库与双鲤之约。' },
      { title: '玉佩暗刻「砚」', detail: '半鲤玉佩原为沈氏托孤信物。' },
      { title: '开启听雨暗库', detail: '以铜钥匙开启前堂右墙雕花门。' },
      { title: '甲午秘账残页', detail: '暗库账柜载有「铜镜引油灯之光」。' },
      { title: '子时坤位 · 双鲤相向', detail: '铜镜折射油灯，显出檀木匣机关方位。' },
    ];
    state.ripples = [
      { x: 1030, y: 236, age: 0.28, maxAge: 0.9, color: '#ffe082' },
    ];
    state.actionFlash = {
      timer: 0.4,
      duration: 2.8,
      x: 1020,
      y: 185,
      text: '铜镜引光 · 显出双鲤坤位！',
      tone: 'gold',
      color: '#ffe082',
    };
    state.cursor = {
      x: 1038,
      y: 248,
      inside: true,
      label: '使用「古铜镜」· 照影铜壁龛',
      mode: 'use',
      visibleInShot: true,
    };
    state.dialogue = {
      speaker: '林砚',
      portrait: 'lin',
      pose: 'calm',
      memoryBadge: '★ 机关触发 · 铜镜折射油灯',
      text: '「铜镜果然引动油灯之光，照出了暗壁上的『子时坤位 · 双鲤相向』——檀木匣的机关就在眼前！」',
    };
    return state;
  }

  if (key === 'ending' || key === '4-ending') {
    state.room = 'vault_room';
    state.phase = 'ending';
    state.time = 14.0;
    state.pawnbrokerPose = 'sorrowful';
    state.doorOpenAmount = 1.0;
    state.beamIntensity = 0.65;
    state.boxOpenAmount = 1.0;
    state.puzzlesSolved = 6;
    state.cluesFound = 7;
    state.selectedItem = null;
    state.hoveredHotspot = 'sandalwood_box';
    state.player = {
      x: 470,
      y: 476,
      targetX: 470,
      targetY: 476,
      facing: -1,
      walkCycle: 0,
      moving: false,
    };
    state.inventory = buildInventory({
      key: { owned: true, used: true },
      ticket: { owned: true, used: true },
      cinnabar: { owned: true, used: true },
      mirror: { owned: true, used: true },
    });
    ensureFlags(state, {
      triedDoorEarly: true,
      cinnabarUsedOnTicket: true,
      foundJadeMark: true,
      collectedMirror: true,
      doorUnlocked: true,
      readSecretLedger: true,
      mirrorBeamLit: true,
      boxOpened: true,
      vaultBoxOpened: true,
      deedVerified: true,
      memoryTriggeredCount: 5,
    });
    state.clues = [
      { title: '甲午旧票', detail: '二十年前霜降夜立下的托孤当票。' },
      { title: '玉佩暗刻「砚」', detail: '青白半鲤玉佩镌刻林砚乳名。' },
      { title: '朱砂显影暗语', detail: '当票暗印直指听雨暗库。' },
      { title: '甲午秘账底册', detail: '暗库秘账记录沈氏清秋托孤始末。' },
      { title: '子时坤位 · 照影壁龛', detail: '铜镜引油灯之光，解开檀木匣机关。' },
      { title: '双鲤合契', detail: '两枚青白玉佩在檀木匣中重圆。' },
      { title: '朱砂验印昭雪', detail: '以朱砂重验甲午原契，真相大白。' },
    ];
    state.ending = {
      id: 'bitter_parting',
      title: '真相揭晓 · 孤灯分鲤',
      subtitle: '结局二：半契留痕',
      badge: '苦涩折中结局',
      summary: '原契验印昭雪，却为避暗流而分持半玉；雨歇天明，姑侄相认而不相随。',
      durationText: '12分18秒',
      turns: 14,
      puzzlesText: '6/6',
      memoriesText: '5处',
    };
    state.dialogue = {
      speaker: '沈素秋',
      portrait: 'shen',
      pose: 'sorrowful',
      memoryBadge: '★ 结局铭记 · 5处行为羁绊',
      text: '「你终究选了最难的一条路——焚去追踪旧痕，留半鲤守暗库。天亮前我便启程，来日听雨声起，再见。」',
    };
    return state;
  }

  return state;
}
