[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/slmdio661-jpg/point-click-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/slmdio661-jpg/point-click-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# 深夜当铺 · 听雨典当行（Midnight Pawnshop）

> 一场子时细雨中的中式手绘点击式推理冒险：在三处核心热点、两件随身旧物与一位会记住你每一个举动的深夜来客之间，解开十二年前「双鲤归渊」的旧约谜团。

---

## 游戏简介

子时雨急，灯火昏黄。你扮演**听雨典当行**的年轻鉴定师**林砚**，在打烊前的雨夜迎来了一位撑伞而入的神秘典当人——**沈素秋**。柜台上静静摆着一张泛黄的甲午年旧当票与一枚断纹青白双鲤玉佩，而雕花后房门紧锁着老掌柜留下的听雨暗库。

本作围绕“克制而有深度的点击式解谜（Point-and-Click）”理念设计，拒绝繁琐的无意义道具穷举，以**手绘明暗光影、剪影可读性、剧情驱动推理**以及**带记忆反馈的多分支对话**，在 5–8 分钟的紧凑流程内呈现一段余韵悠长的东方雨夜怪谈与宿命重逢。

---

## 玩法说明

### 核心机制
- **三处核心可交互热点**（附场景内高亮与标签提示）：
  1. **当票**（柜台左中）：查验甲午年旧印与批注，发现暗语「霜降听雨，双鲤归渊」。
  2. **玉佩**（柜台中央）：打开放大镜特写细观青白双鲤断纹与暗刻「砚」字。
  3. **后房门**（右侧雕花木门）：通往听雨暗库；需先查明真相，方可用铜钥匙开启，揭晓十二年前旧账与另一半双鲤玉佩。
  - 同时支持与**典当人 · 沈素秋**交谈，以及反复查看**博古架**、**月洞雨窗**等环境细节（每次重读都会随调查进度呈现出不同层次的文学描写）。
- **两件随身物品栏**：
  - **铜钥匙**（暗库旧匙）与 **当票**（甲午年旧契）。
  - 遵循严格的故事逻辑：在尚未得知暗库秘密前贸然用铜钥匙试探后房门，会触发师门规矩劝阻并被沈素秋记住。
- **NPC 记忆与双结局系统**：
  - 沈素秋会实时记住你是否提前查验过当票、是否用放大镜看穿玉佩暗纹、以及是否偷偷试过暗库铜锁，并在对话中当面点破，触发专属记忆反应与徽章提示。
  - 解开全部谜团并开启后房门后，可在**「归还双鲤（物归原主）」**与**「封存旧约（续守当铺）」**两个结局间作出最终抉择，并展示用时、对话轮数与解谜完成度结算。

### 操作方式
- **鼠标操作**：
  - 移动指针悬停于场景物体、人物或物品栏，实时显示交互提示与手绘光标反馈。
  - 左键点击热点进行走动交互、点击底部物品栏选中/取消物品，再点击目标热点使用物品。
  - 在对话分支中点击选项推进剧情；点击特写关闭按钮或空白处退出放大镜视图。
- **键盘操作**：
  - `1` / `2`：在探索状态下切换选中「铜钥匙 / 当票」；在对话分支状态下对应选择第 1 / 2 项。
  - `3`：在对话分支状态下选择第 3 项。
  - `Tab` / `Q` / `W` / `E`：快速聚焦切换核心热点。
  - `Space` / `Enter`：确认当前交互或继续对话。
  - `Escape`：关闭特写视图或取消当前手持物品。

---

## 设计方法与架构说明

- **零外部依赖、完全离线运行**：
  - 全项目不引入任何第三方 npm 包、外链图片或网络字体，全部视觉与音效均在浏览器端离线实时生成。
  - 字体优先回退至本机衬线/无衬线中文字体（`Noto Serif CJK SC`、`Songti SC` 等），保证中文字形清晰锐利。
- **单责 ES 模块架构（`game/src/`）**：
  - `story-data.js`：叙事文本、热点坐标表、道具定义、分支对话与重读变体数据。
  - `pawnshop-state.js`：确定性伪随机数生成器（PRNG）、初始游戏状态与统计计算。
  - `dialogue-memory.js`：NPC 记忆标记系统、多分支对白状态机与热点重读文本生成。
  - `puzzle-logic.js`：热点点击交互、道具使用判定、后房门解锁逻辑与双结局结算。
  - `cursor-feedback.js`：命中检测、光标提示文本、点击涟漪动画与主角移动步态插值。
  - `audio-synth.js`：基于 Web Audio API 的离线程序化音效合成（木鱼/叩门、纸张翻动、玉石清鸣、铜锁开启、灯铃微响）。
  - `scene-painter.js`：纯 Canvas 2D 手绘深夜当铺场景（月洞雨窗、三盏垂挂灯笼体积光、古玩博古架、红木柜台、雕花后房门与暗库光影）。
  - `character-art.js`：高可读性人物剪影与半身肖像绘制（沈素秋与林砚的多姿态表现）。
  - `closeup-renderer.js`：玉佩放大镜、当票暗语与暗库特写浮层渲染。
  - `ui-hud.js`：底部对话栏、三选一分支卡片、双物品栏与结局结算横幅绘制及统一布局命中盒。
  - `shot-director.js`：确定性截图导演模块，支持 `?shot=cover|dialogue|puzzle|ending&seed=1` 四种构图预设。
  - `main.js`：统一入口，协调交互主循环、键盘/鼠标输入及确定性截图模式。
- **确定性打包与验证**：
  - 根目录 `main.ts` 仅使用 Node.js 标准库与 `vendor/makefun-game.ts`，将 `game/` 与 `screenshots/` 确定性打包为 `dossier.json`，保证重复执行产物字节级完全一致。

---

## 本地运行方式

需要 Node.js 22+（支持直接运行 `.ts` 文件，无需安装依赖）。

### 1. 启动本地试玩服务器
```bash
node serve.ts
# 或指定端口（默认 8080）
node serve.ts --port 18080
```
启动后在浏览器打开 `http://127.0.0.1:8080/` 即可游玩。

查看四个确定性展示构图：
- `http://127.0.0.1:8080/?shot=cover&seed=1`
- `http://127.0.0.1:8080/?shot=dialogue&seed=1`
- `http://127.0.0.1:8080/?shot=puzzle&seed=1`
- `http://127.0.0.1:8080/?shot=ending&seed=1`

### 2. 本地确定性打包测试
```bash
MAKEFUN_OUTPUT_DIR=/tmp/midnight-pawnshop-out node main.ts
```
执行后会在目标目录生成 `game/`、`screenshots/` 与 `dossier.json`，并严格校验截图数量、单图体积与整体文件上限。
