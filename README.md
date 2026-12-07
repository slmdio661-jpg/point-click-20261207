[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/slmdio661-jpg/point-click-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/slmdio661-jpg/point-click-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# 深夜当铺 · 听雨典当行（Midnight Pawnshop v2）

一款发生在雨夜民国老当铺中的中式悬疑点击式冒险游戏（Point-and-Click Adventure）。

本版本为 **v2 加强版**，围绕半枚青白「双鲤玉佩」与尘封十年的甲午霜降旧案展开。玩家将扮演值夜掌柜 **林砚**，在雨声叩檐、红灯明灭的深夜里，穿梭于前堂与听雨暗库之间，朱砂显字、鉴玉查账、铜镜照壁、对榫启匣，并与深夜冒雨来访的 **沈素秋** 展开步步紧逼的对峙与抉择。

---

## v2 加强版亮点

- **两间完整可玩场景**：前堂 **「听雨当铺」** 与推开暗门方可进入的后房 **「听雨暗库」**，拥有独立热区、光照氛围与往返切换动线。
- **6 道剧情驱动谜题**：层层咬合的当铺机关与旧物考据，每道谜题都直接推动案情真相与人物态度演变。
- **7 条核心线索**：从甲午当票暗字、玉佩阴刻「砚」字、暗库秘账警语到照影坤位与原契附言，完整拼合十年前「听雨典当行」的隐秘往事。
- **4 件真实解谜道具**：**铜钥匙**、**泛黄当票**、**朱砂印泥**、**古铜镜**，均可观察、组合或对场景热区真实使用。
- **6 处以上 NPC 记忆变化**：沈素秋与林砚独白会记住你的调查顺序、是否提前试锁暗库、前期立场表态以及已掌握的证物，并即时改写后续台词、神态与记忆徽标。
- **6 个对话分支点（含前期立场抉择）**：你的每一次试探、质询与表态都不是装饰，而会累积并影响暗库对质与终局感受。
- **3 个截然不同的结局**：除「物归原主（双鲤归渊）」与「续守当铺（听雨守契）」之外，新增由前期立场与暗库秘账警语共同促成的苦涩折中结局 **「半契留痕 · 孤灯分鲤」**。
- **单局流程**：约 **10–15 分钟**，支持随时重开探索不同对话分支与全结局。
- **零外部依赖、纯离线运行**：纯原生 HTML5 Canvas 2D 手绘风格画面与 Web Audio 实时合成雨夜音效，不发起任何外部网络请求。

---

## 操作方式

### 鼠标操作
- **左键点击场景热区**：调查物品、与沈素秋对话、切换前堂／听雨暗库或对目标使用当前选中道具。
- **左键点击底部道具栏**：选中或取消选中已拥有的随身道具（铜钥匙、泛黄当票、朱砂印泥、古铜镜）。
- **左键点击对话选项／顶部按钮**：推进剧情分支、查看线索录、获取剧情提示或切换房间。
- **右键点击**：取消当前选中的道具。

### 键盘快捷键
| 按键 | 功能 |
| :--- | :--- |
| `1` – `4` | 探索时快速选中／取消对应槽位道具；对话分支界面直接选择第 1–4 项回应 |
| `Tab` / `E` / `R` | 顺序轮换高亮当前房间可交互热区（`Shift+Tab` 反向） |
| `Q` / `W` | 反向轮换高亮当前房间可交互热区 |
| `M` | 解锁后切换前堂／听雨暗库 |
| `H` | 触发剧情上下文线索提示 |
| `Space` / `Enter` | 交互当前高亮热区、确认对话选项、收起细检特写或结局重开 |
| `Escape` | 收起细检特写、关闭线索录、退出普通对话或取消道具选中 |

---

## 架构与设计方法

本项目采用 **单职责原生 ES 模块（ES Modules）** 组织前端代码，全部位于 `game/src/` 目录下，数据、状态机、谜题逻辑、输入控制、音频合成与 Canvas 分层绘制彻底解耦：

| 模块 | 职责说明 |
| :--- | :--- |
| `game/src/story-catalog.js` | 全剧本数据目录：两间场景热区、7 条线索、4 件道具、NPC 记忆分支与 3 个结局文案 |
| `game/src/game-state.js` | 单一事实来源状态容器：场景切换、道具栏、线索集、NPC 记忆标记、立场值与重置逻辑 |
| `game/src/dialogue-system.js` | 条件驱动对话引擎：根据记忆标记与持有证物动态筛选分支与改写台词 |
| `game/src/puzzle-engine.js` | 6 道剧情谜题的状态校验与道具交互规则（含开锁、验票、朱砂拓印、铜镜映字与机关解算） |
| `game/src/input-controller.js` | 统一的鼠标坐标映射、热区命中检测与键盘快捷键分发 |
| `game/src/sound-engine.js` | 纯 Web Audio API 程序化音效：雨声底噪、铜铃、算盘、纸页、锁舌与木门声 |
| `game/src/hall-painter.js` | 前堂「听雨当铺」分层场景渲染（雨窗、木栅、账台、灯笼光晕与可交互物件） |
| `game/src/vault-painter.js` | 后房「听雨暗库」分层场景渲染（密格、藏账木匣、镜台烛火与尘封光束） |
| `game/src/character-painter.js` | 沈素秋与林砚角色立绘、肖像及情绪微表情绘制（随记忆与立场呈现不同神态） |
| `game/src/closeup-painter.js` | 谜题特写与证物检视界面绘制（当票拓印、铜镜倒影、机关拨盘等） |
| `game/src/hud-renderer.js` | 顶部线索/房间栏、底部 4 格道具栏、对话浮层、结局画卷与提示标签绘制 |
| `game/src/shot-composer.js` | 确定性截图模式编排（支持 `?shot=cover\|dialogue\|puzzle\|ending&seed=1`） |
| `game/src/app.js` | 应用启动入口、主循环调度、模块装配与就绪信号维护 |

---

## 本地运行与构建

环境要求：**Node.js 22+**（零额外 npm 依赖）。

### 1. 启动本地开发服务器
```bash
node serve.ts
```
或指定自定义端口：
```bash
node serve.ts --port 18080
```
启动后在浏览器访问输出地址（默认 `http://127.0.0.1:8080/` 或 `http://127.0.0.1:18080/`）即可游玩。

### 2. 预览确定性截图视图
在本地服务 URL 后附加 `shot` 与 `seed` 查询参数，可直接定位到关键画面状态：
- 封面：`/?shot=cover&seed=1`
- 对话：`/?shot=dialogue&seed=1`
- 谜题：`/?shot=puzzle&seed=1`
- 结局：`/?shot=ending&seed=1`

### 3. 构建静态发布产物
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
构建完成后，静态游戏包将输出至 `out/` 目录。

---

## 开源许可

本项目采用 [MIT License](./LICENSE) 开源发布。
