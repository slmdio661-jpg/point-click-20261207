export const GAME_META = {
  title: '深夜当铺 · 听雨典当行',
  shortTitle: '听雨典当行',
  chapter: '子时 · 听雨',
  endingChapter: '卯时 · 雨歇',
  protagonist: '年轻鉴定师 · 林砚',
  pawnbroker: '典当人 · 沈素秋',
};

export const HOTSPOTS = {
  ticket: {
    id: 'ticket',
    name: '当票',
    tag: '泛黄当票',
    core: true,
    x: 380,
    y: 318,
    w: 120,
    h: 72,
    anchorX: 440,
    anchorY: 354,
    walkX: 420,
    walkY: 468,
  },
  jade: {
    id: 'jade',
    name: '玉佩',
    tag: '青白玉佩',
    core: true,
    x: 585,
    y: 312,
    w: 120,
    h: 76,
    anchorX: 645,
    anchorY: 350,
    walkX: 635,
    walkY: 468,
  },
  door: {
    id: 'door',
    name: '后房门',
    tag: '雕花后房门',
    core: true,
    x: 1015,
    y: 175,
    w: 165,
    h: 275,
    anchorX: 1098,
    anchorY: 312,
    walkX: 955,
    walkY: 468,
  },
  pawnbroker: {
    id: 'pawnbroker',
    name: '典当人 · 沈素秋',
    tag: '与沈素秋交谈',
    core: false,
    x: 205,
    y: 145,
    w: 165,
    h: 220,
    anchorX: 288,
    anchorY: 240,
    walkX: 310,
    walkY: 468,
  },
  shelf: {
    id: 'shelf',
    name: '博古架',
    tag: '古玩博古架',
    core: false,
    x: 735,
    y: 110,
    w: 235,
    h: 210,
    anchorX: 852,
    anchorY: 215,
    walkX: 820,
    walkY: 468,
  },
  window: {
    id: 'window',
    name: '月洞雨窗',
    tag: '雨夜月洞窗',
    core: false,
    x: 52,
    y: 82,
    w: 148,
    h: 175,
    anchorX: 126,
    anchorY: 168,
    walkX: 215,
    walkY: 468,
  },
};

export const HOTSPOT_ORDER = ['ticket', 'jade', 'door', 'pawnbroker', 'shelf', 'window'];
export const CORE_HOTSPOT_IDS = ['ticket', 'jade', 'door'];

export const INITIAL_INVENTORY = [
  { id: 'key', name: '铜钥匙', sub: '暗库旧匙', used: false },
  { id: 'ticket', name: '当票', sub: '甲午年旧契', used: false },
];

export const OPENING_DIALOGUE =
  '「子时雨急。这枚青白双鲤玉佩，小掌柜可还认得当票上的旧印？」';

export const CLOSEUP_CARDS = {
  ticket: {
    kind: 'ticket',
    title: '泛黄当票 · 甲午年旧契',
    subtitle: '听雨典当行 · 朱砂暗印',
    highlightMark: '「霜降听雨，双鲤归渊」',
    lines: [
      '票面落款甲午年霜降子时，原主未留全名，只押朱印「听雨」。',
      '夹缝暗笔题着八字密语：「霜降听雨，双鲤归渊」。',
      '墨色与师父平日批账的手迹分毫不差，显然另有半件旧物存库。',
    ],
  },
  jade: {
    kind: 'jade',
    title: '青白玉佩 · 放大镜细察',
    subtitle: '半璧双鲤 · 断口藏字',
    highlightMark: '断纹内侧刻有小篆「砚」字',
    lines: [
      '青白籽料温润沉手，双鲤只余左半尾，断口并非摔裂而是刻意剖分。',
      '借黄铜放大镜斜照断纹深处，赫然刻着一枚极细的小篆「砚」字。',
      '那正是我名字里的「砚」——这枚玉佩，竟与我的身世紧密相连。',
    ],
  },
  vault: {
    kind: 'vault',
    title: '听雨暗库 · 原契与另半玉佩',
    subtitle: '甲午年霜降 · 尘封十二载',
    highlightMark: '双鲤合璧 · 真相大白',
    lines: [
      '檀木匣内静静躺着另一半青白玉鲤，与柜上玉佩断口严丝合缝。',
      '原契载明：十二年前沈家遭变，姑母沈素秋托孤寄玉，与师父立十二年霜降之约。',
      '如今雨夜重逢，旧约已满——当归还双鲤，抑或依师父遗训封存旧约？',
    ],
  },
};

export const ENDING_CATALOG = {
  return_jade: {
    id: 'return_jade',
    title: '真相揭晓 · 玉佩的主人',
    subtitle: '结局：物归原主',
    summary: '双鲤合璧，十二年霜降旧约圆满落幕，雨歇天明。',
    dialogue:
      '「十二年的雨停了。双鲤合璧，听雨当铺的旧约，今夜终于有了归处。」',
    speaker: '典当人 · 沈素秋',
    portrait: 'shen',
  },
  seal_pact: {
    id: 'seal_pact',
    title: '真相揭晓 · 听雨守契人',
    subtitle: '结局：续守当铺',
    summary: '旧契重封入库，林砚承继师父遗志，留半玉以待来年霜降重逢。',
    dialogue:
      '「你比老掌柜更重信诺。既如此，这半璧青玉便续寄听雨行，待明年霜降我再来听雨。」',
    speaker: '典当人 · 沈素秋',
    portrait: 'shen',
  },
};

export const HOTSPOT_REREAD_LINES = {
  ticket: {
    initial:
      '「泛黄的甲午年当票，夹缝里藏着师父的小楷暗语——『霜降听雨，双鲤归渊』。」',
    afterCipher:
      '「『双鲤归渊』说的是剖作两半的双鲤玉佩，原契与另半玉鲤就锁在后房暗库。」',
    afterUnlock:
      '「当票上的朱印与暗库原契严丝合缝，十二年的风雨旧账终于对上了。」',
    reread:
      '「纸页边缘已被雨水濡湿发软，可那八字暗语在灯下依旧笔锋犀利。」',
  },
  jade: {
    initial:
      '「放大镜下看得真切——双鲤断口内侧，竟然刻着一枚极细的小篆『砚』字！」',
    afterCipher:
      '「这半璧青白玉鲤刻着我的『砚』字，只待与暗库里的另一半合璧验明。」',
    afterUnlock:
      '「两半青白玉鲤在灯火下严丝合缝，微光流转，再看不出一丝裂痕。」',
    reread:
      '「青白籽料贴着指腹渐渐转温，那道刻着『砚』字的断口绝非寻常工匠所为。」',
  },
  door: {
    lockedInitial:
      '「雕花后房门紧锁着，门额悬着『听雨暗库』牌匾。师父交代过，不知所藏不可轻启。」',
    lockedAfterEarly:
      '「铜锁沉甸甸地挂在门环上。方才试锁时动静不大，却全落在沈素秋眼里了。」',
    readyToUnlock:
      '「暗库之秘已然查明！选起随身『铜钥匙』，便可亲手开启这扇后房门。」',
    unlocked:
      '「雕花门半掩着，暖黄灯火从暗库里倾泻而出，旧账册与檀木玉匣历历在目。」',
  },
  shelf: {
    first:
      '「博古架上青瓷瓶与铜香炉错落摆放，最上格的旧账盒里独独缺了甲午年那一册。」',
    second:
      '「香炉里新燃的沉香带着微苦，老掌柜生前只在贵客临门时才肯点这一味香。」',
    afterSecret:
      '「原来缺失的甲午年账册并未遗失，早被师父封进了后房暗库的檀木匣里。」',
  },
  window: {
    first:
      '「月洞窗外子时雨丝斜织，墨竹影摇。十二年前那个霜降夜，想必也是这般大雨。」',
    second:
      '「雨点打在青瓦上沙沙作响，窗棂上还留着当年老掌柜用刻刀记下的霜降刻度。」',
    ending:
      '「夜雨初歇，一抹淡金晨光穿透竹梢照进窗内，漫长的子时终于过去了。」',
  },
};

export function getStoryHint(flags) {
  if (flags.doorUnlocked) {
    return '「暗库已开，真相尽在眼前。请从柜前的两个抉择中定下今夜的结局。」';
  }
  if (!flags.inspectedTicket) {
    return '「先查看柜台左侧的『泛黄当票』，细辨票面旧印与夹缝里的暗语。」';
  }
  if (!flags.foundCarpMark) {
    return '「用放大镜细察柜台中央的『青白玉佩』，断口处似乎藏着微雕印记。」';
  }
  if (!flags.decodedCipher || !flags.knowsBackroomSecret) {
    return '「线索已有眉目，去与『沈素秋』深谈，点破『双鲤归渊』与后房暗库的关联。」';
  }
  return '「当票暗语与玉佩暗纹皆已印证！点选下方『铜钥匙』，去开启右侧的『后房门』吧。」';
}
