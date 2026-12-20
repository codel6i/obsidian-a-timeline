# 开发文档 — A Timeline

> 版本：v0.2.1 · 最后更新：2026-12-20
> 相关文档：[README](../README.md) · [CHANGELOG](./CHANGELOG.md) · [TESTING](./TESTING.md) · [TEST-REPORT](./TEST-REPORT.md)

## 1. 目标与范围

**目标**：参考开源插件 Dayline 的功能形态，独立实现一个 Obsidian 第三方插件：把一文件夹的 Markdown 每日笔记，变成「可视化日历 + 可搜索时间线 + 心情记录」，数据全部留在 vault 本地。

**范围边界**

| 已实现（v0.1.0） | 暂未实现（后续路线） |
| --- | --- |
| 日历月视图、日期格心情标记、同日多篇角标、封面背景、往年今日 | 天气卡片（Open-Meteo）、历史天气回填 |
| 时间线（月分组、全文搜索、日期范围/心情/收藏/标签/封面筛选、分页） | 图片 EXIF 浮层、HEIC/HEIF 缩略图缓存、视频/音频元数据 |
| 五级心情 + 标签 + 备注；JSON 持久化；CSV/JSON 导出、JSON 导入合并 | 心情目标、报告页、洞察页（Insights）、随机回忆、图库 |
| 日记解析：frontmatter 日期字段、文件名日期模式（含嵌套目录）、标题/摘要/标签/收藏/封面/字数 | 外部导入目录（Day One / Apple Journal）、frontmatter 心情回写 |
| 日历点击打开/确认创建日记、模板（`{{date}}`/`{{title}}`） | 手机专用视图、手势、触控优化专项、引导 Tour |
| 中英文界面、设置页、命令与侧边栏入口、vault 事件增量刷新 | 天气、远程图片、更新检查、诊断导出 |

**非目标**：不改写用户已有笔记正文；不引入网络请求；不引入除 `obsidian` 之外的运行时依赖。

## 2. 术语

| 术语 | 含义 |
| --- | --- |
| 日记 / entry | 被索引的一篇 Markdown 每日笔记 |
| 日期键（date key） | 本地日期字符串 `YYYY-MM-DD`，索引、心情、日历都以此为主键 |
| 日记目录 | 设置项 `dailyFolder`，只索引该目录下的 Markdown（留空 = 全库） |
| 心情记录 | 以日期键保存的 `MoodRecord`，存于 vault 内的元数据 JSON |
| 视图 | Obsidian `ItemView`：`a-timeline-calendar`（右侧边栏）、`a-timeline-timeline`（主区域标签页） |

## 3. 架构总览

```
                      ┌──────────────────────────────┐
                      │        ATimelinePlugin        │  src/plugin.ts
                      │  生命周期 / 命令 / 事件 / 设置   │
                      └───────┬───────────────┬──────┘
              读取笔记/元数据      │               │ 监听 vault 事件、调度刷新
          ┌───────────────────┘               └────────────────────┐
          ▼                                                        ▼
  ┌───────────────┐   rebuild(sources)   ┌──────────────────┐   onChange   ┌────────────────────┐
  │ JournalIndex  │◀─────────────────────│  parseJournalNote │              │     MoodStore       │
  │  (内存索引)    │                      │ note-index.ts     │              │ mood.ts + 存储端口   │
  └──────┬────────┘                      └──────────────────┘              └─────────┬──────────┘
         │ all() / getByDate()                                                   │ JSON 文件
         ▼                                                                        ▼
  ┌───────────────────────┐  filters  ┌────────────────────┐         ┌────────────────────────┐
  │   CalendarView        │           │ timeline-filters.ts│         │ Timeline/timeline-     │
  │   TimelineView        │──────────▶│ 搜索/筛选/分组/标签   │         │ metadata.json (vault)  │
  │ views/*.ts            │           └────────────────────┘         └────────────────────────┘
  └─────────┬─────────────┘
            │ 打开弹窗
            ▼
  MoodModal / CreateNoteModal  → plugin.createDailyNote / moods.setRecord
```

**设计原则**

1. **纯逻辑与宿主解耦**：日期、网格、解析、筛选、统计、导出、设置归一化都是纯函数，可在 Node 下单测；Obsidian API 只出现在 `plugin.ts`、视图、弹窗、设置页。
2. **单向数据流**：vault 事件 → 更新索引/MoodStore → `emitDataChange()` → 视图整体重绘。视图不自持业务状态。
3. **本地优先**：无网络请求；心情元数据是独立 JSON，笔记本身不被改写。
4. **容错**：元数据损坏、frontmatter 非法、日期缺失都不抛错，跳过或回退，用 `Notice` 提示。

## 4. 模块清单

| 文件 | 职责 | 关键导出 |
| --- | --- | --- |
| `src/main.ts` | 插件入口（esbuild CJS 默认导出） | default `ATimelinePlugin` |
| `src/plugin.ts` | onload/onunload、视图与命令注册、设置读写、vault 事件去抖、索引刷新、封面 URL 解析、新建日记、心情导出/导入 | `ATimelinePlugin` |
| `src/types.ts` | 公共类型 | `MoodScore`, `MoodRecord`, `JournalEntry`, `TimelineSettings` … |
| `src/date-utils.ts` | 日期校验/算术/模式格式化（含 `[literal]` 转义）/文件名日期解析/frontmatter 值解析/显示与相对标签 | `isValidIsoDate`, `formatDateByPattern`, `parseDateFromFileName`, `parseDateValue`, `relativeDayLabel` … |
| `src/paths.ts` | 目录归一化、路径归属判断、相对路径、父目录、去扩展名 | `normalizeFolder`, `isPathInFolder`, `relativeToFolder` … |
| `src/calendar-grid.ts` | 月历网格（周一/周日起始，整周对齐）、星期表头 | `buildMonthGrid`, `weekdayHeaders` |
| `src/frontmatter.ts` | 拆分 `---` 块，`parseYaml` 解析，失败返回 `{}` | `splitFrontmatter`, `parseFrontmatter` |
| `src/note-index.ts` | 从 Markdown 提取标题/摘要/标签/收藏/封面/字数，生成 `JournalEntry`；`JournalIndex` 内存索引（按日期/路径，带变更通知） | `parseJournalNote`, `JournalIndex` … |
| `src/timeline-filters.ts` | 筛选状态归一化、搜索词切分（`#tag` 令牌）、过滤、按月分组、标签频次 | `filterEntries`, `groupEntriesByMonth`, `availableTags` … |
| `src/mood.ts` | 五级心情选项（颜色/emoji/i18n key）、校验、元数据解析/序列化、`MoodStore`（注入存储端口与时钟） | `MOOD_OPTIONS`, `MoodStore`, `parseMoodMetadata` … |
| `src/mood-stats.ts` | 心情分布、均值、连续天数、近 N 天趋势、最长连续 | `moodDistribution`, `computeStreak`, `moodTrend` … |
| `src/mood-export.ts` | CSV/JSON 导出、导入解析 | `moodsToCsv`, `moodsToJson`, `parseMoodImport` |
| `src/create-note.ts` | 新建日记路径、模板展开、默认内容 | `buildDailyNotePath`, `expandTemplate` … |
| `src/settings.ts` | 默认设置、输入归一化与范围限制 | `DEFAULT_SETTINGS`, `normalizeSettings` |
| `src/i18n.ts` | 中英文词条与 `translate`/`resolveLanguage` | `translate`, `resolveLanguage` |
| `src/settings-tab.ts` | 设置页分组（`setHeading()` 标题）、简介、心情颜色图例、恢复默认设置 | `ATimelineSettingTab` |
| `src/views/calendar-view.ts` | 日历视图：头部/摘要/图例、格子渲染、月份导航、键盘导航（roving tabindex、方向键、PageUp/PageDown、Enter/Space、M）、aria、非本月点击切月、往年今日卡片 | `CalendarView`, `VIEW_TYPE_CALENDAR` |
| `src/views/timeline-view.ts` | 粘性顶栏、近 7 天心情趋势条、搜索与清除按钮、筛选控件同步、清除按钮显隐、空状态动作、分组标题与计数、卡片渲染、分页、统计行 | `TimelineView`, `VIEW_TYPE_TIMELINE` |
| `src/modals/mood-modal.ts` | 心情选择大卡片（aria-pressed）、预设标签 chips 与输入框双向同步、备注、保存/删除 | `MoodModal` |
| `src/modals/create-note-modal.ts` | 缺日记时的创建确认：日期标题、提示、目标路径预览 | `CreateNoteModal` |
| `src/util.ts` / `src/download.ts` | 去抖；文本下载 | `debounce`, `downloadText` |
| `styles.css` | 设计变量（圆角/边框/表面/强调色/阴影）、按钮与卡片体系、焦点环、容器查询（420px/300px）、reduced-motion、`color-mix` 回退 | — |

## 5. 数据模型

### 5.1 TimelineSettings（保存在插件 `data.json`）

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `dailyFolder` | `Timeline/Daily` | 日记目录，空串 = 全库；保存前归一化（正斜杠、去首尾斜杠） |
| `dateFormat` | `YYYY-MM-DD` | 文件名日期模式，同时用于新建路径前缀；支持 `YYYY/MM/YYYY-MM-DD` 嵌套目录（按相对路径匹配） |
| `dateField` | `date` | frontmatter 日期字段；读不到时尝试 `date`，再尝试文件名 |
| `templatePath` | 空 | 新建日记使用的模板文件路径 |
| `weekStart` | `monday` | `monday` 或 `sunday` |
| `language` | `auto` | `auto` / `zh` / `en`；auto 按 `navigator.language` 判断 |
| `metadataPath` | `Timeline/timeline-metadata.json` | 心情元数据 JSON 的 vault 路径 |
| `showCalendarMood` | true | 日历心情标记开关 |
| `moodMarkerStyle` | `dot` | `dot` 色点 / `bar` 底部色条 |
| `showNoteCountBadge` | true | 同日多篇角标 |
| `showExcerpt` | true | 日历格标题与时间线摘要 |
| `showCover` | true | 封面图（日历背景、时间线缩略图） |
| `showOnThisDay` | true | 往年今日 |
| `timelinePageSize` | 50 | 每页条数，归一化到 10–500 |
| `confirmCreate` | true | 点击无日记日期先确认 |

归一化规则：非法枚举回退默认值；布尔只接受真正 boolean；字符串 trim；页码 clamp；`normalizeSettings` 对任意未知输入都返回完整合法对象（便于测试与升级兼容）。

### 5.2 JournalEntry（内存索引元素）

```ts
interface JournalEntry {
  path: string;       // vault 内的完整路径
  basename: string;   // 不含扩展名的文件名
  date: string;       // YYYY-MM-DD（本地日期键）
  title: string;      // frontmatter.title → 第一个 Markdown 标题 → 文件名
  excerpt: string;    // frontmatter.excerpt/summary → 正文去 Markdown 后截取 140 字符
  tags: string[];     // frontmatter tags/tag + 正文 #tag，按小写去重、保留首次大小写
  favorite: boolean;  // favorite / starred / star 为 true 或 "true"
  cover: string | null; // frontmatter cover/image/thumbnail → 第一张图片嵌入
  wordCount: number;  // 中文按字、拉丁按词
  mtime: number;
  searchText: string; // title + excerpt + body + tags 的小写拼接
}
```

日期解析优先级：`frontmatter[dateField]` → `frontmatter.date` → 相对路径按 `dateFormat` 解析 → 文件名按 `dateFormat` 解析；都失败则该文件不进入索引（不会用 mtime 猜）。

### 5.3 MoodRecord / MoodMetadata（vault 内 JSON）

```ts
interface MoodRecord { score: -2 | -1 | 0 | 1 | 2; labels: string[]; note: string; recordedAt: string; updatedAt: string; }
interface MoodMetadata { version: 1; updatedAt: string; moods: Record<'YYYY-MM-DD', MoodRecord>; }
```

- 解析容忍：非法 JSON、数组、缺少 score、非法日期键都会被跳过；
- 兼容旧的「扁平 date→record」结构；
- 写文件前按日期键排序、2 空格缩进、结尾换行；
- 写入串行化（`pendingWrite` 链），避免并发覆盖；`flush()` 可用于等待落盘；
- `MoodStore` 通过 `MoodStoragePort { read, write }` 注入存储、通过 `now` 注入时钟，单测用内存端口与假时钟。

## 6. 关键流程

### 6.1 启动（`onload`）

1. `loadSettings()` → `normalizeSettings(loadData())`。
2. 计算界面语言；创建 `MoodStore`（读写 `settings.metadataPath`），`await moods.load()`。
3. `registerView` 注册日历（右侧栏）与时间线（主区域标签页）。
4. 注册 ribbon 图标、4 条命令、设置页。
5. 注册 vault 事件（create/modify/delete/rename）；订阅 `moods.onChange`。
6. `workspace.onLayoutReady` 后执行一次 `refreshIndex()`。

### 6.2 索引刷新

- 全量：`vault.getMarkdownFiles()` 过滤 `isPathInFolder(path, dailyFolder)` → `cachedRead` + `metadataCache.getFileCache().frontmatter` → 组装 `NoteSource`（含相对目录的 `relativePath`）→ `index.rebuild(sources, options)` → `emitDataChange()`。
- 增量：vault `create/modify/rename` 去抖 400ms 后按路径重解析；`delete` 直接 `index.removePath`；`rename` 先移除旧路径。
- 设置里改 `dailyFolder/dateFormat/dateField` 时以 600ms 去抖调度全量刷新（`scheduleRefresh`）。

### 6.3 点击日历日期

`plugin.handleDateClick(date)`：该日期已有日记 → 打开按路径排序的第一篇（`workspace.getLeaf('tab').openFile`）；否则 `confirmCreate` 为真时打开 `CreateNoteModal`，否则直接 `createDailyNote(date)`。

`createDailyNote`：`normalizePath(buildDailyNotePath(...))` → 已存在则直接打开 → 逐级 `ensureFolder` → 有模板则 `expandTemplate` → `vault.create` → `reindexFile` → Notice → 打开新文件。

### 6.4 心情记录

日历 `+`/`✎` 按钮或命令「记录今天的心情」→ `MoodModal`（五级选项、标签输入、备注、保存/删除）→ `moods.setRecord(date, {score, labels, note})` → 校验 → 生成记录（编辑时保留 `recordedAt`，更新 `updatedAt`）→ 序列化写回 → `notify` → 插件 `emitDataChange` → 两个视图重绘。

### 6.5 时间线筛选

`TimelineView` 持有 `TimelineFilters` 状态（query/from/to/moods/favoriteOnly/tag/cover）。任何控件变更 → `normalizeFilters` → 重置分页 → `renderList()`：`filterEntries(index.all(), filters, d => moods.getRecord(d))` → 截断 `limit` → `groupEntriesByMonth` → 渲染卡片（日期块、封面、标题、摘要、心情 pill、标签、字数）→ 超出部分显示「加载更多」。

搜索语义：按空白切分，多个 token 之间是 AND；token 以 `#` 开头时匹配标签（忽略大小写），否则匹配 `searchText`（含正文）。

### 6.6 导出 / 导入

- 导出：`moods.exportRecords()` → CSV（`date,score,labels,note,recordedAt,updatedAt`，labels 用 `|` 连接，按 RFC 4180 转义）或 JSON（`MoodMetadata`）→ `Blob` + `a[download]` 下载。
- 导入：设置页选择 JSON 文件 → `file.text()` → `parseMoodImport` → `moods.importRecords(records, 'merge')`：没有的日期新增；已存在的日期仅当导入记录 `updatedAt` 更新时才覆盖；非法日期/记录跳过；返回统计并用 Notice 提示。

## 7. 约定

- **i18n**：所有界面文案走 `plugin.t(key, vars)`，中英文词条必须同时添加（`src/i18n.ts`）。日期显示用 `formatIsoForDisplay/weekdayName`。
- **DOM**：使用 Obsidian 的 `createDiv/createEl/createSpan` 与 `addClass/empty` 帮助方法，不手写 innerHTML；所有点击交互同时设置 `aria-label` 或可聚焦/键盘操作（卡片支持 Enter/Space）。
- **CSS**：类名前缀 `a-tl-`；颜色尽量用 Obsidian 变量（`--background-secondary`、`--text-muted`、`--interactive-accent` 等），主题自适应。
- **错误处理**：用户可见错误用 `new Notice(plugin.t(...))`；内部错误 `console.error('[A Timeline] ...', err)`；解析类函数不抛错。
- **事件**：所有 `registerEvent` 都要有返回值；设置页监听在 `display()` 时重建；视图在 `onOpen` 订阅 `plugin.onDataChange`、`onClose` 取消订阅。
- **提交信息**：`<type>: <中文描述>`，type 用 init/feat/fix/docs/test/refactor/chore 等；每次改动都同步更新 `docs/CHANGELOG.md` 与（若影响用例）`docs/TESTING.md` / `docs/TEST-REPORT.md`。

## 8. 构建与发布

- `npm run build`：esbuild 打包 `src/main.ts` → `main.js`（CJS、browser、external: obsidian、target es2020）。`build.mjs` 会在构建前检查 `manifest.json`、`styles.css` 是否存在。
- 提交 `main.js` 便于直接从仓库安装；`main.js` 每次源码改动后必须重新构建并一并提交。
- 发布清单：`main.js`、`manifest.json`、`styles.css`；`manifest.json` 的 `id` 固定为 `a-timeline`。
- 版本号同时更新 `manifest.json`、`package.json`、`docs/CHANGELOG.md`。

### 8.1 本地测试库（vault）

本地开发测试使用独立 vault：`D:\dev\obsidian_dev\a-timeline-test-vault`（独立 git 仓库，仅本地测试，不放真实笔记）。日记按**年/月文件夹** `Timeline/Daily/<YYYY>/<MM>/<YYYY-MM-DD>.md` 存放，设置 `dateFormat: YYYY/MM/YYYY-MM-DD`（插件通过 `relativePath` 匹配嵌套日期模式，新建笔记自动创建年/月目录）。

1. 在插件仓库 `npm run build`。
2. 在测试库 `npm run sync`（即 `node scripts/install-plugin.mjs`，复制 `main.js` / `manifest.json` / `styles.css` 到 `.obsidian/plugins/a-timeline`）。
3. Obsidian 打开测试库（`Ctrl/Cmd+R` 或停用/启用插件）。
4. `npm run verify` 做夹具自检（插件文件、日记日期解析、封面链接、模板、心情数据、连续天数）。
5. 夹具变更后：测试库 `git commit`；插件文档同步更新 `docs/CHANGELOG.md` 与 `docs/TEST-REPORT.md`。

## 9. 已知限制

1. 文件名日期解析只匹配「相对日记目录的路径前缀」；文件名中日期不在开头时无法识别。
2. 摘要与搜索文本为纯文本截取，不渲染 Markdown；代码块内容不计入字数和摘要。
3. 封面只取第一张图片；远程图片在桌面端可能受 CSP/网络影响（仅当笔记本身写了远程图片时）。
4. 时间线筛选状态不跨会话保存（视图重建后恢复默认）。
5. 多端同步：`metadataPath` 若设为以点开头的隐藏目录，Obsidian Sync 默认不同步（与 Dayline 相同注意事项）。
6. 未实现：天气、EXIF/HEIC、导出整篇日记、洞察页、手机专用视图等（见 §1）。

## 10. 后续路线（建议顺序）

1. 时间线筛选持久化（`view.getState/setState`）。
2. 心情趋势小图与简单统计面板（`moodTrend`/`moodDistribution` 已就绪）。
3. 导出整篇日记为 Markdown/HTML；`frontmatter 心情回写`（需用户显式开启）。
4. 天气卡片（Open-Meteo，可选、默认关闭）。
5. 图片元数据与缩略图缓存。
6. 手机端专用布局与手势优化。

## 11. UI / 交互设计（v0.2.0）

### 11.1 设计原则

1. **层级**：视图顶部 = 导航 + 摘要 + 主操作；内容区专注数据；次要操作使用 ghost 按钮或 hover 出现。
2. **统一按钮语言**：`.a-tl-btn`（ghost / primary / ghost-danger）+ `.a-tl-icon-btn`（导航箭头）+ 独立 chip 类（mood chip / label chip / favorite toggle），全部带 hover/active/focus-visible 状态。
3. **统一 token**：`.a-tl-view`、`.a-tl-modal`、`.a-tl-settings` 上定义 `--a-tl-radius/border/surface/accent-soft/shadow`，颜色全部取 Obsidian 主题变量，明暗主题自动适配；需要半透明着色时用 `color-mix` 并保留 rgba 回退。
4. **反馈**：可点击元素 hover 有边界色/上浮阴影，点击有 `scale(0.98)`，focus-visible 有 2px 强调色焦点环；`prefers-reduced-motion` 时关闭过渡。
5. **无障碍**：格子为 `role="gridcell"` 且带完整 `aria-label`；弹窗选项与标签 chips 使用 `aria-pressed`；卡片 `role="link"` + `aria-label`；颜色信息都配有文字/aria 描述；键盘可完成全部核心操作。
6. **响应式**：`.a-tl-view { container-type: inline-size }`，用 `@container` 在窄侧栏（≤420px / ≤300px）隐藏次要文本、缩小格子/封面、隐藏图例，不产生横向滚动。
7. **宿主样式兼容（v0.2.1）**：Obsidian 的全局 `button` 规则固定了 `height: var(--input-height)` 与 `white-space: nowrap`，多行自定义按钮（趋势条日按钮、心情选项、标签 chips）会被裁切/折叠。必须用**零特异性**选择器 `:where(.a-tl-view, .a-tl-modal) button { height: auto; min-height: 0; white-space: normal; box-shadow: none; text-shadow: none; font-family: inherit; line-height: 1.4; }` 重置，单行胶囊按钮再显式 `white-space: nowrap`；不要用 `.a-tl-view button`（特异性高于单类选择器，会覆盖 `.a-tl-cal-mood-btn` 的 20px 尺寸）。

### 11.2 日历

- 头部：月份导航胶囊（`a-tl-cal-nav`：上一月 / 标题 / 下一月）+ 操作区（今天、时间线）。
- 摘要行：`本月 N 篇 · M 天心情` + 五色心情图例。
- 格子状态类：`is-outside`、`is-today`、`is-weekend`、`has-entry`、`has-mood`、`has-cover`；子元素：`a-tl-cal-day`、`a-tl-cal-mood-dot|bar`、`a-tl-cal-count`、`a-tl-cal-entry-title`、`a-tl-cal-mood-btn`（`+` / 铅笔图标，hover/focus 出现，触屏常显）。
- 键盘（格子内）：

| 按键 | 行为 |
| --- | --- |
| `ArrowLeft/Right/Up/Down` | 移动 ±1 天 / ±7 天，自动跨月并重新聚焦（roving tabindex） |
| `PageUp / PageDown` | 上一月 / 下一月并聚焦当月 1 日 |
| `Enter / Space` | 打开该日日记（无日记则走创建流程）；非本月日期 → 切到该月 |
| `M` | 打开该日期的心情弹窗 |

- 鼠标：点击本月格子 → `handleDateClick`；点击非本月格子 → 切换月份；点击心情按钮 → 心情弹窗（阻止冒泡）。
- 往年今日：`a-tl-on-this-day` 卡片行（年份胶囊、标题、摘要、箭头），可键盘 Enter/Space 打开。

### 11.3 时间线

- 粘性顶栏 `a-tl-tl-topbar`（`position: sticky; top: 0`）：标题 + 统计（记录数、连续天数 pill）+ 主按钮「记录今日心情」；近 7 天心情趋势条（`a-tl-trend-day`，今天描边高亮、有心情着色 + emoji、点击打开该日心情弹窗）。
- 筛选区：搜索框（图标 + 清除按钮，仅在有内容时显示）、日期范围字段（`a-tl-field` 包裹 label + date input）、标签/封面下拉、心情 chips、收藏切换、清除筛选（仅在 `hasActiveFilters` 时显示）。
- 列表：`a-tl-group`（`a-tl-group-header`：月份标题 + 篇数徽标 + 分隔线）、`a-tl-card`（`a-tl-card-date` 竖线日期栏 | `a-tl-card-body` 标题/摘要/元信息 | `a-tl-card-cover-wrap` 封面缩略图）。
- 空状态：图标 + 标题 + 提示 + 动作按钮（有筛选 → 清除筛选；无筛选 → 记录今日心情）。
- 分页：`a-tl-load-more` 虚线按钮，显示剩余数量。

### 11.4 弹窗与设置

- 心情弹窗：5 列大卡片选项（emoji + 标签，选中彩色描边/光晕、`aria-pressed`）、预设标签 chips 与输入框双向同步、备注 textarea、footer（删除只在已有记录时出现，Spacer 把取消/保存推到右侧）。
- 创建确认弹窗：日期标题 + 说明 + `a-tl-modal-path` 路径预览（`file-text` 图标 + `code`）。
- 设置页：`Setting.setHeading()` 分组标题；顶部简介；数据区心情颜色图例；底部「恢复默认设置」（`setWarning()`；只重置设置，不动日记与心情记录，完成后 Notice + 重绘）。

## 12. 变更流程

1. 改代码 → `npm run typecheck` → `npm test` → `npm run build`。
2. 在 `docs/CHANGELOG.md` 追加条目（日期、变更、影响文件）。
3. 若新增/修改用例，更新 `docs/TESTING.md` 的用例清单；在 `docs/TEST-REPORT.md` 记录本次运行结果（命令、通过数、失败用例与修复）。
4. `git add -A && git commit -m "<type>: <中文描述>"`。
