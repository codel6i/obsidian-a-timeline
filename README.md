# A Timeline

> 一个 Obsidian 插件：把每日笔记变成**可视化日历**、**可搜索的时间线**和**心情记录器**。  
> Turn a folder of daily Markdown notes into a calendar, a searchable timeline and a mood tracker.

![A Timeline：时间线轨道视图 + 右侧日历](docs/images/timeline.png)

功能设计参考了开源插件 [Haoo-7/Obsidian-Dayline](https://github.com/Haoo-7/Obsidian-Dayline)，代码为独立实现，不依赖 Dayline 的任何源码或产物。

## 安装

> 仓库地址：<https://github.com/codel6i/obsidian-a-timeline>  
> 每个 Release 都附带 `main.js` / `manifest.json` / `styles.css` 三个文件，可直接下载。

### 从社区插件市场安装（推荐）

1. 打开 Obsidian → 左下角齿轮「设置」→「第三方插件」→ 关闭「安全模式」。
2. 点「浏览」，搜索 **A Timeline** → 安装 → 启用。
3. 启用后，**左侧功能区（ribbon）** 会出现一个日历图标，悬停提示「A Timeline：打开日历」。

### 通过 BRAT 安装（测试版通道）

1. 安装社区插件 [BRAT](https://github.com/TfTHacker/obsidian42-brat)。
2. 在 BRAT 设置里点「Add beta plugin」，填入 `codel6i/obsidian-a-timeline`。
3. 启用 **A Timeline**，之后更新会随 Release 自动拉取。

### 手动安装

1. 在本仓库根目录（或 Release 附件）取得 `main.js`、`manifest.json`、`styles.css` 三个文件。
2. 把它们放进你的 vault：`<vault>/.obsidian/plugins/a-timeline/`。
3. 在 Obsidian「设置 → 第三方插件」中重新加载并启用 **A Timeline**。
4. 按下面的「快速上手」打开界面。

## 快速上手

### 1. 安装之后从哪儿打开

启用插件后有三个入口，任选一个：

| 入口 | 怎么用 |
| --- | --- |
| **左侧功能区**（最顺手） | 点日历图标「A Timeline：打开日历」→ 右侧边栏出现月历 |
| **命令面板** | `Ctrl/Cmd + P` 输入 `A Timeline`，出来 5 条命令 |
| **文件列表右键** | 对某篇日记右键 →「选择内置 Banner…」 |

![从左侧功能区打开日历](docs/images/open-calendar.gif)

*↑ 点左侧功能区里的日历图标，日历侧栏就从右边滑出来。*

![命令面板里的 A Timeline 命令](docs/images/command-palette.png)

命令面板里的 5 条命令：`打开日历`（右侧边栏）、`打开时间线`（主区域标签页）、`记录今天的心情`、`创建或打开今天的日记`、`选择内置 Banner…`。

> 时间线是主视图，用 `A Timeline: 打开时间线` 把它开成主区域的标签页即可（上面的截图里就是这么开的）。

### 2. 日历视图

![日历侧栏](docs/images/calendar.png)

- **点某一天** → 打开那天的日记；那天还没有日记 → 弹出确认框，按你设置的「日记模板」和日期格式新建（会自动建年/月子目录）。
- 格子右下角的 **＋** / **✎** → 给任意一天**记录或修改心情**（没有日记的日子也能记，日历上留一个心情色点）。
- 顶部 `‹ 月份 ›` 翻月，`今天` 回到当月并高亮今天；右上角的 `时间线` 按钮直接跳到时间线视图。
- **键盘**：方向键移动焦点，`Enter` 打开，`M` 记心情，`PageUp / PageDown` 翻月。
- 日期格上的彩色圆点/色条 = 当天心情；`+1` 角标 = 同一天有多篇日记；带图的是封面/ banner。
- 底部「往年今日」列出往年同月同日的日记，点一条就能打开。

### 3. 记录心情

![记录心情](docs/images/record-mood.gif)

五级心情（很糟 / 不好 / 一般 / 不错 / 很棒）+ 8 个预设标签（工作、学习、运动、家庭、朋友、休息、天气、旅行）+ 自定义标签 + 备注。  
**保存后这些标签会同步写进当天日记的 `tags` 属性**，在弹窗里取消标签、或删掉这条心情记录时也会从日记里撤回。

### 4. 时间线与搜索筛选

![时间线搜索与筛选](docs/images/search.gif)

- 顶栏右侧三个按钮：**记录今日心情**、**切换「时间线轨道 ⇄ 列表」**、**展开 / 折叠筛选区**。
- 展开筛选区后可以：搜索标题 / 正文 / 标签；日期范围；五级心情；只看收藏；按标签筛；封面有无；一键「清除筛选」。
- **时间线轨道**：按字数起伏的曲线 + 左右交替卡片 + 居中月份/间隔胶囊；**列表模式**：按月份分组的卡片列表。
- 卡片上能看到封面、摘要、标签、心情 pill、字数；点卡片打开对应日记。

### 5. 设置

![A Timeline 设置](docs/images/settings.png)

设置 → 第三方插件 → **A Timeline**：

| 设置项 | 说明 |
| --- | --- |
| 界面语言 | 跟随系统 / 简体中文 / English |
| 每周起始日 | 周一 / 周日 |
| 日记目录 | 只索引这个文件夹里的 Markdown（默认 `Timeline/Daily`） |
| 日期格式 | 既用来从文件名识别日期，也用来生成新建日记的路径，如 `YYYY-MM-DD`、`YYYY/MM/YYYY-MM-DD` |
| Frontmatter 日期字段 | 优先读该字段（默认 `date`），读不到再退回文件名 |
| 日记模板 | 新建日记时套用 Obsidian 模板文件（支持 `{{date}}` / `{{title}}`） |
| 新建日记默认 Banner | 新建的日记自动带一个内置 banner：固定某张，或选「随机」每次随机挑一张（28 张里随机，写进 `banner: a-timeline:<id>`） |
| 心情元数据路径 | 心情 JSON 存在哪（默认 `Timeline/timeline-metadata.json`） |
| 显示类开关 | 日历心情标记与样式、同日角标、摘要、封面、往年今日、创建前确认 |
| 数据 | 导出 JSON / 导出 CSV / 导入心情备份 / 恢复默认设置 |

## 功能一览

| 模块 | 能力 |
| --- | --- |
| 日历视图 | 月历网格、月份导航、「今天」回到当前月并脉冲高亮、周起始日；月度摘要与五色心情图例；日期格显示心情色点/色条、同日多篇角标、日记标题、封面图背景；**键盘导航**（方向键 / PageUp·PageDown / Enter / M）；点击非本月日期切换月份 |
| 时间线视图 | 粘性顶栏（可折叠，右上角原生风格图标：记录今日心情 / 视图切换（列表⇄时间线轨道）/ 折叠）+ 近 7 天心情趋势条；**时间线轨道模式**（按字数起伏的曲线轨道 + 左右交替卡片 + 节点偏移 + 居中月份/间隔胶囊 + 心情色节点）；按月份分组的卡片列表（封面缩略图、摘要、标签、心情 pill）；全文搜索（带清除按钮）；日期范围、心情、收藏、标签、封面有无筛选；空状态一键动作；分页加载；连续记录天数与记录总数 |
| 心情记录 | 五级心情大卡片（很糟/不好/一般/不错/很棒）+ 8 个预设标签 chips + 自定义标签 + 备注；**标签自动同步到当天日记的 `tags` 属性**（取消标签/删除记录时也会撤回）；JSON 元数据持久化；CSV / JSON 导出；JSON 备份导入合并 |
| 日记索引 | 扫描指定目录的 Markdown 笔记，按 frontmatter 日期字段、文件名日期模式识别日期；监听 vault 增删改重命名增量刷新；自动提取标题、摘要、标签、收藏、封面、字数 |
| Banner | 支持 frontmatter `banner`（`![[x.svg]]` / URL / `a-timeline:<id>`）作为日历色块缩略图与时间线卡片封面；**插件内置 28 张 SVG banner**（不写入仓库）；命令/右键菜单选择、移除；设置页可设「新建日记默认 Banner」 |
| 往年今日 | 日历下方列出往年同一天（同月同日）的日记摘要，可点击打开 |
| 新建日记 | 点击没有日记的日期可确认创建；支持 Obsidian 模板文件（`{{date}}` / `{{title}}`）与嵌套目录日期格式；可设默认 Banner（固定某张，或**每次随机一张**） |
| 界面与设置 | 中英文界面、语言/周起始日/日记目录/日期格式/模板/元数据路径/各项显示开关等设置；命令面板与侧边栏入口 |

### 日记笔记约定（全部可选）

```markdown
---
date: 2026-12-19        # 也可由文件名识别；字段名可在设置里改
title: 冬日散步          # 不填则取第一个标题，再退化为文件名
tags: [walk, 生活]       # 也支持正文里的 #标签
favorite: true          # 或 starred / star
cover: assets/cover.jpg # 不填则取正文第一张图片
excerpt: 今日小结        # 不填则自动截取正文
banner: a-timeline:sea  # 可选：内置 banner id，或 ![[x.svg]] / 图片 URL
---
```

### 数据存放

- 心情主数据：笔记库内 JSON（默认 `Timeline/timeline-metadata.json`，可在设置修改）。
- 插件设置：Obsidian 插件数据 `data.json`。
- 日记正文始终是普通 Markdown 文件，插件不会改写已有笔记的正文。

## 常见问题

- **装好了没看到界面？** 先看左侧功能区有没有日历图标；没有就 `Ctrl/Cmd + P` 输入 `A Timeline` 直接跑命令（`打开日历` / `打开时间线`）。
- **日记不在 `Timeline/Daily`？** 在设置里改「日记目录」；文件名不是 `YYYY-MM-DD` 也能改「日期格式」（如 `YYYY/MM/YYYY-MM-DD`，支持年/月嵌套目录）。
- **同一天有多个文件？** 日历格显示 `+1` 角标，两篇都会进时间线；记录心情标签时优先写当前打开的笔记。
- **banner 怎么加？** frontmatter 写 `banner: ![[assets/cover.svg]]` / 图片 URL，或命令 `A Timeline: 选择内置 Banner…` 从 28 张内置图里挑（写为 `a-timeline:<id>`）。
- **心情数据存在哪？** 插件目录里的 JSON（默认 `Timeline/timeline-metadata.json`），可在设置里导出 CSV / JSON 备份、再导入合并。
- **会不会改我的笔记？** 只在你保存心情标签、选 Banner、新建日记时写 frontmatter 或新建文件；不会改正文。
- **想让每篇新日记的 banner 都不一样？** 设置 → A Timeline → 「新建日记默认 Banner」选 **随机** —— 之后每新建一篇日记都会从 28 张内置 SVG 里随机挑一张写进 `banner:`。
- **想换语言？** 设置 → A Timeline → 界面语言（跟随系统 / 简体中文 / English）。

## 开发

```bash
npm install          # 安装开发依赖
npm run typecheck    # tsc --noEmit
npm test             # vitest run（23 个测试文件 / 270 个用例）
npm run build        # esbuild 打包 src/main.ts -> main.js
npm run check        # typecheck + test
npm run vault:sync   # 把当前构建复制到本地测试库（见下）
npm run vault:verify # 测试库夹具自检（26 项）
```

要求 Node.js 18+（开发环境为 Node 22）。依赖安装走 npm 镜像即可。

### 目录结构

```
a-timeline/
├─ main.js               # 构建产物（提交以便直接安装）
├─ manifest.json         # Obsidian 插件清单
├─ styles.css            # 插件样式（日历/时间线/弹窗/设置）
├─ build.mjs             # esbuild 构建脚本
├─ src/
│  ├─ main.ts            # 入口，导出插件类
│  ├─ plugin.ts          # 插件生命周期、索引刷新、命令、文件操作、导出导入
│  ├─ settings.ts        # 设置类型默认值与归一化
│  ├─ settings-tab.ts    # 设置页
│  ├─ types.ts           # 公共类型
│  ├─ date-utils.ts      # 日期格式化/解析/相对标签
│  ├─ calendar-grid.ts   # 月历网格纯函数
│  ├─ frontmatter.ts     # frontmatter 拆分与 YAML 解析
│  ├─ note-index.ts      # 日记解析与内存索引
│  ├─ timeline-filters.ts# 时间线筛选/分组/标签
│  ├─ mood.ts            # 心情选项、元数据解析、MoodStore
│  ├─ mood-stats.ts      # 心情统计（分布/均值/连续天数/趋势）
│  ├─ mood-export.ts     # CSV/JSON 导出与导入解析
│  ├─ create-note.ts     # 日记路径、模板展开、默认内容
│  ├─ i18n.ts            # 中英文词条
│  ├─ paths.ts / util.ts / download.ts / workspace-utils.ts
│  ├─ builtin-banners.ts # 内置 SVG banner 图库（a-timeline:<id> → data URL）
│  ├─ views/             # CalendarView / TimelineView（键盘导航、趋势条、空状态）
│  └─ modals/            # 心情弹窗 / 创建日记确认弹窗 / Banner 弹窗
├─ tests/                # vitest 单元测试 + jsdom 视图/弹窗测试 + obsidian stub
├─ tools/vault/          # 本地测试库的同步与自检脚本（vault:sync / vault:verify）
└─ docs/                 # 开发文档、变更记录、测试文档与报告、README 截图
```

## 本地测试库（vault）

`D:\dev\obsidian_dev\a-timeline-test-vault` 是专门为本地开发准备的 Obsidian 测试 vault（独立 git 仓库，不存放真实笔记）：

- 已预装本插件（`.obsidian/plugins/a-timeline`）并在 `community-plugins.json` 中启用，测试用 `data.json` 已配置日记目录/模板/元数据路径
- 夹具：13 篇可索引日记，按**年/月文件夹**存放（`Timeline/Daily/<YYYY>/<MM>/`，`dateFormat: YYYY/MM/YYYY-MM-DD`）+ 2 篇应跳过（无日期/非法日期）+ 目录外反例 + 4 张 SVG 封面 + 模板 + 12 条心情记录（五级齐全、连续 3 天、有心情无日记的日期、往年今日两条）
- 测试库里只有 `Timeline/`、`Templates/`、`assets/`、`Outside/`、`.obsidian/`；同步/自检脚本在插件仓库 `tools/vault/`，说明见 [docs/TEST-VAULT.md](docs/TEST-VAULT.md)
- 更新插件：插件仓库里 `npm run build && npm run vault:sync`，再在 Obsidian 里 `Ctrl/Cmd+R` 重载；夹具自检 `npm run vault:verify`
- 测试库还提供 `timeline-folder-icons.css` CSS snippet（年/月文件夹图标，已启用）

### 文档索引

- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) —— 开发文档：目标、架构、模块、数据模型、关键流程、约定与路线图
- [docs/CHANGELOG.md](docs/CHANGELOG.md) —— 修改记录（每次改动都要追加条目）
- [docs/TESTING.md](docs/TESTING.md) —— 测试策略、用例清单、手工验收清单
- [docs/TEST-REPORT.md](docs/TEST-REPORT.md) —— 测试执行报告与缺陷修复记录
- [docs/TEST-VAULT.md](docs/TEST-VAULT.md) —— 本地测试库（vault）说明与夹具清单

## 与 Dayline 的能力差异

已实现 Dayline 的核心浏览链路：日历、时间线搜索筛选、心情记录、往年今日、封面/摘要、模板新建、i18n、设置。

暂未实现（见 `docs/DEVELOPMENT.md` 路线图）：天气（Open-Meteo）、图片 EXIF / HEIC 缩略图、Day One / Apple Journal 导入、手机专用视图、洞察（Insights）页、随机回忆、照片墙、调试诊断等。

## License

MIT
