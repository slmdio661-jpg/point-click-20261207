/**
 * 深夜当铺 · 听雨典当行 — 叙事设定、双房间热点坐标、道具、线索、特写与三结局目录
 * 所有坐标均为 1280×720 画布基准，与场景绘制模块严格对齐。
 */

export const ROOM_DEFS = {
  front_hall: {
    id: 'front_hall',
    title: '前堂 · 听雨当铺',
    timeLabel: '子时 · 听雨',
    ambientSummary: '檐下雨声淅沥，红灯笼摇曳在黑漆柜台之上。',
  },
  vault_room: {
    id: 'vault_room',
    title: '后房 · 听雨暗库',
    timeLabel: '丑时 · 照影',
    ambientSummary: '暗库松烟微冷，铜灯与檀木匣静候十年旧约。',
  },
};

export const HOTSPOTS_BY_ROOM = {
  front_hall: [
    {
      id: 'window',
      room: 'front_hall',
      name: '月洞雨窗',
      tag: '月洞雨窗',
      core: false,
      x: 46,
      y: 74,
      w: 152,
      h: 184,
      anchorX: 122,
      anchorY: 166,
      walkX: 225,
      walkY: 474,
    },
    {
      id: 'pawnbroker',
      room: 'front_hall',
      name: '沈素秋',
      tag: '典当人·沈素秋',
      core: true,
      x: 208,
      y: 148,
      w: 156,
      h: 226,
      anchorX: 286,
      anchorY: 235,
      walkX: 345,
      walkY: 474,
    },
    {
      id: 'seal_box',
      room: 'front_hall',
      name: '朱砂印盒',
      tag: '朱砂印盒',
      core: true,
      x: 374,
      y: 322,
      w: 108,
      h: 68,
      anchorX: 428,
      anchorY: 354,
      walkX: 425,
      walkY: 474,
    },
    {
      id: 'ticket',
      room: 'front_hall',
      name: '泛黄当票',
      tag: '甲午当票',
      core: true,
      x: 498,
      y: 320,
      w: 122,
      h: 72,
      anchorX: 559,
      anchorY: 354,
      walkX: 550,
      walkY: 474,
    },
    {
      id: 'jade',
      room: 'front_hall',
      name: '青白玉佩',
      tag: '双鲤玉佩',
      core: true,
      x: 640,
      y: 316,
      w: 118,
      h: 76,
      anchorX: 699,
      anchorY: 352,
      walkX: 690,
      walkY: 474,
    },
    {
      id: 'shelf',
      room: 'front_hall',
      name: '博古架',
      tag: '博古架',
      core: false,
      x: 776,
      y: 96,
      w: 212,
      h: 216,
      anchorX: 882,
      anchorY: 204,
      walkX: 845,
      walkY: 474,
    },
    {
      id: 'door',
      room: 'front_hall',
      name: '雕花后房门',
      tag: '听雨暗库门',
      core: true,
      x: 1022,
      y: 158,
      w: 174,
      h: 294,
      anchorX: 1109,
      anchorY: 304,
      walkX: 968,
      walkY: 474,
    },
  ],
  vault_room: [
    {
      id: 'back_to_hall',
      room: 'vault_room',
      name: '返回前堂',
      tag: '返回前堂',
      core: false,
      x: 46,
      y: 164,
      w: 138,
      h: 284,
      anchorX: 115,
      anchorY: 302,
      walkX: 205,
      walkY: 476,
    },
    {
      id: 'vault_shen',
      room: 'vault_room',
      name: '沈素秋',
      tag: '沈素秋·暗库',
      core: true,
      x: 212,
      y: 168,
      w: 148,
      h: 242,
      anchorX: 286,
      anchorY: 258,
      walkX: 356,
      walkY: 476,
    },
    {
      id: 'ledger_cabinet',
      room: 'vault_room',
      name: '甲午账柜',
      tag: '甲午秘账柜',
      core: true,
      x: 386,
      y: 112,
      w: 214,
      h: 242,
      anchorX: 493,
      anchorY: 230,
      walkX: 495,
      walkY: 476,
    },
    {
      id: 'sandalwood_box',
      room: 'vault_room',
      name: '双鲤檀木匣',
      tag: '双鲤檀木匣',
      core: true,
      x: 636,
      y: 294,
      w: 188,
      h: 112,
      anchorX: 730,
      anchorY: 346,
      walkX: 720,
      walkY: 476,
    },
    {
      id: 'mirror_stand',
      room: 'vault_room',
      name: '照影壁龛',
      tag: '照影铜壁龛',
      core: true,
      x: 938,
      y: 126,
      w: 228,
      h: 238,
      anchorX: 1052,
      anchorY: 244,
      walkX: 962,
      walkY: 476,
    },
  ],
};

export const ITEM_CATALOG = [
  {
    id: 'key',
    name: '铜钥匙',
    shortTag: '暗库旧匙',
    initiallyOwned: true,
    description: '陈老东家临终所传的听雨暗库黄铜匙，非遇旧契真主不得启门。',
  },
  {
    id: 'ticket',
    name: '泛黄当票',
    shortTag: '甲午旧契',
    initiallyOwned: true,
    description: '甲午霜降夜留下的存根，纸角带有暗口与半枚朱砂骑缝印。',
  },
  {
    id: 'cinnabar',
    name: '朱砂印泥',
    shortTag: '听雨朱印',
    initiallyOwned: false,
    description: '听雨当铺特调的油润朱砂，轻按宣纸可令明矾暗字显形，亦能补全骑缝印。',
  },
  {
    id: 'mirror',
    name: '古铜镜',
    shortTag: '照影铜镜',
    initiallyOwned: false,
    description: '博古架暗格所藏的素面青铜镜，镜背錾着坤位云纹，可折灯影照壁。',
  },
];

export const CLUE_CATALOG = [
  {
    id: 'ticket_cipher',
    title: '当票明矾暗字',
    room: 'front_hall',
    summary: '朱砂印泥显出夹层十六字：「霜降听雨，双鲤归渊；铜镜照壁，原契验印。」',
  },
  {
    id: 'jade_engraving',
    title: '双鲤暗刻「砚」字',
    room: 'front_hall',
    summary: '玉佩并非意外摔裂，而是利刃中分；鱼尾阴刻极细的「砚」字，正是林砚本名。',
  },
  {
    id: 'vault_secret',
    title: '甲午霜降旧约',
    room: 'front_hall',
    summary: '沈素秋坦承自己是林砚失散十年的姨母，甲午夜托孤听雨当铺，暗库锁着半块双鲤与原契。',
  },
  {
    id: 'secret_ledger',
    title: '甲午秘账与追兵警语',
    room: 'vault_room',
    summary: '陈老东家秘账记着铜镜照壁之法，并在末页示警：旧年追索盐运契卷的人马仍盯梢南码头。',
  },
  {
    id: 'mirror_alignment',
    title: '照影壁龛 · 坤位光路',
    room: 'vault_room',
    summary: '古铜镜将灯影折入壁龛浮雕，浮现「子时坤位 · 双鲤相向」，照出檀木匣的骑缝卡槽。',
  },
  {
    id: 'twin_carp_reunited',
    title: '双鲤合璧与半印原契',
    room: 'vault_room',
    summary: '泛黄当票暗口开启檀木匣，匣中静卧另一半青白双鲤玉佩与尚未补印的《听雨原契》。',
  },
  {
    id: 'deed_postscript',
    title: '陈老东家绝笔附言',
    room: 'vault_room',
    summary: '朱砂补全骑缝「听雨印」后，原契夹笺显露陈老东家遗言：归去、分途或续守，皆凭林砚本心。',
  },
];

export const CLOSEUP_CATALOG = {
  ticket: {
    kind: 'ticket',
    title: '甲午年泛黄当票 · 细检',
    subtitle: '听雨典当行 · 霜降存根（朱砂显影）',
    highlightMark: '霜降听雨，双鲤归渊；铜镜照壁，原契验印',
    lines: [
      '纸面原墨写着「青白双鲤玉半枚，死当银一两，甲午霜降」。',
      '以朱砂印泥匀覆纸背，明矾隐字缓缓浮红：',
      '「霜降听雨，双鲤归渊；铜镜照壁，原契验印。」',
      '右侧纸缘还留着半个斜角锯齿骑缝口，像是专为卡入某种木匣机括而裁。',
    ],
  },
  jade: {
    kind: 'jade',
    title: '青白双鲤玉佩 · 寸镜鉴纹',
    subtitle: '和田青白籽料 · 利刃中分半璧',
    highlightMark: '阴刻微字「砚」',
    lines: [
      '断面平滑笔直，绝非失手跌碎，而是当年仓促间以金工刀一分为二。',
      '借着铜寸镜细看锦鲤尾鳍折痕，暗藏一笔极瘦的阴刻小楷——「砚」。',
      '与你怀中从小贴身佩戴的旧玉绳结纹路如出一辙。',
    ],
  },
  ledger: {
    kind: 'ledger',
    title: '陈老东家 · 甲午秘账',
    subtitle: '暗库顶格密录 · 霜降夜手记',
    highlightMark: '南码头仍有旧耳目',
    lines: [
      '「甲午霜降，沈氏携幼子林砚避祸入铺，剖双鲤而寄半璧于暗库檀木匣。」',
      '「匣藏机括，必先以博古架素面铜镜入壁龛照影，再以原当票齿口对榫，终补朱砂听雨印验真。」',
      '末页墨迹微颤：「近岁运河码头复见盐司旧探。若沈氏归来，切忌大张旗鼓同行，须防尾随。」',
    ],
  },
  vault_box: {
    kind: 'vault_box',
    title: '双鲤檀木匣 · 启匣见真',
    subtitle: '老山檀木暗榫匣 · 双璧重逢',
    highlightMark: '双鲤合璧 · 缺半枚朱印',
    lines: [
      '泛黄当票齿口恰入暗槽，机括轻响三声，檀木盖缓缓弹开。',
      '暗红绒布上卧着另一半青白双鲤玉佩，与柜台半璧严丝合缝，恰成首尾相衔之势。',
      '玉佩之下压着折叠的《听雨原契》，契尾骑缝印仅存左半——尚需新鲜朱砂补印验真。',
    ],
  },
  deed: {
    kind: 'deed',
    title: '听雨原契 · 朱砂验印毕',
    subtitle: '甲午原契补印完成 · 陈老东家附笺显形',
    highlightMark: '「听雨印」合璧',
    lines: [
      '鲜红朱砂落定，左右两半「听雨印」浑然一体，十年旧契就此生效。',
      '夹笺里掉出陈老东家亲笔绝笔：',
      '「林砚吾徒，十载养育非为缚你。今夜双鲤既合，或随姨母归乡，或分途避祸，或留守听雨灯火，皆由汝决。」',
      '身后沈素秋轻声唤了你的名字——此刻，该向她给出最终答复了。',
    ],
  },
};

export const ENDING_CATALOG = {
  return_jade: {
    id: 'return_jade',
    banner: '真相揭晓 · 双鲤归渊',
    title: '结局一：物归原主',
    subtitle: '双璧重圆，拂晓同行',
    badge: '圆满归途',
    paragraphs: [
      '你将合璧的青白双鲤与验印完毕的原契郑重交回沈素秋掌心。她眼眶微热，颤抖着将玉绳重新系回你的衣襟。',
      '五更雨歇，檐角滴水渐疏。你吹熄前堂长明红灯，锁好黑漆大门，替陈老东家在牌匾下深深作了一揖。',
      '天光微亮时，姑侄二人披蓑步入青石长巷。十年离散终在听雨声里画上句点，双鲤归渊，前路犹长。',
    ],
  },
  bitter_parting: {
    id: 'bitter_parting',
    banner: '真相揭晓 · 孤灯分鲤',
    title: '结局二：半契留痕',
    subtitle: '焚账断踪，护君先渡',
    badge: '孤灯护行',
    paragraphs: [
      '想起《甲午秘账》末页关于南码头旧耳目的警语，你压住心头翻涌，将秘账涉名数页凑近铜灯化作飞灰。',
      '「姨母，追兵未散，我们不能今夜同船。」你将原契与新补朱印交予她，却把双鲤再度分置二人怀中——你留在听雨当铺牵制旧探目光，她趁晓雾未散先渡南渡口。',
      '门外雨帘重重，沈素秋在门槛回头望了你最后一眼。一灯隔雨，半契留痕；待到风波平息之日，双鲤终会再逢。',
    ],
  },
  seal_pact: {
    id: 'seal_pact',
    banner: '真相揭晓 · 听雨守契',
    title: '结局三：续守当铺',
    subtitle: '重续旧约，灯火长明',
    badge: '听雨长明',
    paragraphs: [
      '你在原契背面添写续守一行，把合璧后的双鲤玉佩安放回檀木匣中。陈老东家守了你十年，这盏雨夜红灯不该今宵熄灭。',
      '沈素秋静静看着你沉稳的眉眼，终于露出十年来第一个安心的笑意：「也好，听雨当铺既收留过我们姑侄，往后我便留在暗库替你理账。」',
      '子夜雨声复起，雕花木门半掩。柜台上朱砂尚温，听雨典当行依旧亮着江南最晚的一盏灯，静候下一个雨夜归客。',
    ],
  },
};

export const REREAD_TEXTS = {
  window: [
    '月洞窗外雨丝斜织，青石巷口积水映着红灯笼的碎影，隐约有脚步声在远处停了又散。',
    '再俯身细看窗棂，窗角贴着陈老东家防潮的旧桑皮纸——今夜的雨，比往年霜降更急三分。',
    '窗外雾气渐浓，运河方向的更鼓隐约传来，提醒你天亮前必须揭开这桩旧案。',
  ],
  pawnbroker: [
    '沈素秋垂眸立在黑漆柜台前，青布蓑衣仍在滴水，袖口却紧护着怀中旧物。',
    '她见你步履沉稳，眼底掠过一丝复杂神色，似乎在辨认你眉眼间与故人的相似之处。',
  ],
  seal_box: [
    '黑漆雕花印盒里盛着听雨当铺秘制朱砂，油润沉香，正是验看明矾暗字与补印的佳品。',
    '朱砂印泥已收入随身行囊，盒盖内侧还留着陈老东家「印正心明」四字小楷。',
  ],
  ticket: [
    '这张甲午霜降当票泛黄起毛，表面只写死当银一两，却透着说不出的违和。或许该用朱砂印泥试试。',
    '当票夹层的十六字暗语已尽数显现：「霜降听雨，双鲤归渊；铜镜照壁，原契验印。」',
  ],
  jade: [
    '半枚青白双鲤玉佩温润微凉，在灯火下泛着霜雪般的光泽，断面工整得令人心惊。',
    '鱼尾处那枚极细的阴刻「砚」字牢牢刻在心头——这玉佩分明与你的身世血脉相连。',
  ],
  shelf: [
    '博古架上瓷瓶古玩错落，第三层暗格里斜靠着一面素面青铜镜，镜背刻着坤位云纹。',
    '博古架上的古铜镜已被你取走，其余旧物静静积着松烟灰，无声诉说着当铺几十年往事。',
  ],
  door: [
    '雕花后房门紧锁着黄铜挂锁。陈老东家生前叮嘱：未明甲午旧契前，绝不可妄开听雨暗库。',
    '雕花后房门已然敞开，幽深灯影自听雨暗库内透出，随时可步入探查。',
  ],
  back_to_hall: [
    '推开雕花暗门即可回到前堂柜台，外头檐雨依旧淅沥。',
  ],
  vault_shen: [
    '沈素秋静立暗库灯影之下，指尖轻抚过陈旧书架，似在回忆十年前那个匆忙的霜降夜。',
  ],
  ledger_cabinet: [
    '甲午秘账柜分门别类码着三十年典当旧册，顶格红漆抽屉里藏着陈老东家亲手锁存的秘账。',
    '秘账里的照影之法与南码头警语历历在目——每一步抉择都关乎姑侄二人的安危。',
  ],
  sandalwood_box: [
    '暗库长案上的双鲤檀木匣雕工古朴，匣身浑然不见锁孔，只在浮雕鱼口下方留有一道细窄暗槽。',
    '坤位灯影已照亮匣身暗槽！那道锯齿缝隙的宽窄，正与泛黄当票的骑缝缺口相仿。',
    '檀木匣已然开启，匣内双鲤玉佩合璧生辉，只待以朱砂印泥补全《听雨原契》上的半枚听雨印。',
    '《听雨原契》已朱砂验印完毕，双鲤静卧绒布之上。现在可以向沈素秋作出最后抉择了。',
  ],
  mirror_stand: [
    '壁龛内供着一盏古铜长明油灯与空置镜托，灯焰昏黄，若无铜镜折射，照不见对面石壁浮雕。',
    '古铜镜稳稳嵌在镜托之中，一道温润金光折向壁龛石雕，照出「子时坤位 · 双鲤相向」八字铭文。',
  ],
};

/**
 * 根据当前推进进度，返回清晰、不剧透但直指下一步的叙事提示。
 */
export function buildContextualHint(state) {
  const f = state.flags;

  if (state.phase === 'ending') {
    return '今夜真相已明，可点击右上角「重玩」体验其余两种命运结局。';
  }

  if (!f.collectedCinnabar) {
    return '柜台上的「朱砂印盒」似乎藏着当铺验票的门道，先点击查看并收起朱砂印泥。';
  }
  if (!f.cinnabarUsedOnTicket) {
    return '选中下方道具栏的「朱砂印泥」，再点击柜台上的「泛黄当票」，试着显出夹层暗字。';
  }
  if (!f.foundJadeMark) {
    return '仔细查验柜台上的「青白玉佩」，看看鱼尾暗处藏着什么刻痕。';
  }
  if (!f.knowsVaultSecret) {
    return '当票暗字与玉佩「砚」字都已到手，去与「沈素秋」深谈，追问甲午霜降夜的真相。';
  }
  if (!f.collectedMirror && state.room === 'front_hall') {
    return '当票暗字提到「铜镜照壁」——去前堂右侧的「博古架」找找看有没有素面古铜镜。';
  }
  if (!f.doorUnlocked) {
    return '选中道具栏里的「铜钥匙」，开启前堂右侧的「雕花后房门」，进入听雨暗库。';
  }
  if (state.room === 'front_hall') {
    return '后房暗库门已开启，点击「雕花后房门」或顶部「切换房间」按钮进入听雨暗库。';
  }
  if (!f.readSecretLedger) {
    return '暗库深处立着「甲午账柜」，先翻阅陈老东家留下的秘账，摸清檀木匣机关与旧案风声。';
  }
  if (!f.collectedMirror) {
    return '陈老东家秘账说照影壁龛需用「古铜镜」——先回前堂「博古架」取回铜镜吧。';
  }
  if (!f.mirrorBeamLit) {
    return '选中道具栏的「古铜镜」，放入暗库右侧的「照影壁龛」，借铜灯折射光路。';
  }
  if (!f.boxOpened) {
    return '光路已照出檀木匣暗槽！选中「泛黄当票」，用票缘锯齿口开启「双鲤檀木匣」。';
  }
  if (!f.deedVerified) {
    return '原契骑缝印尚缺右半！选中「朱砂印泥」，点击已打开的「双鲤檀木匣」补印验真。';
  }
  return '原契已验印完成！与暗库中的「沈素秋」对话，决定双鲤玉佩与听雨当铺的最终归宿。';
}
