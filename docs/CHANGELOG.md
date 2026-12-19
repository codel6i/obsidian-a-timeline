# 修改记录（CHANGELOG）

> 记录格式参考 Keep a Changelog，日期为本地日期（Asia/Shanghai）。
> 规则：每次代码 / 配置 / 文档改动都要在「开发过程记录」或对应版本下追加一条，写清**改了什么、为什么、影响哪些文件**。

## [Unreleased]

（暂无）

## [0.1.0] - 2026-12-19

### Added

- **插件骨架**：`manifest.json`（id: `a-timeline`，name: A Timeline，minAppVersion 1.5.0，支持移动端）、`package.json`、`tsconfig.json`、`vitest.config.ts`、`build.mjs`（esbuild → `main.js`）、`styles.css`、`LICENSE`（MIT）、`.gitignore`、`.gitattributes`。
- **日历视图**（`src/views/calendar-view.ts` + `src/calendar-grid.ts`）：月历网格（周一/周日起始、整周对齐、动态 4–6 行）、上/下月与回到今天、日期格：今日高亮、心情色点/色条、同日多篇角标、日记标题、封面背景、`+`/`✎` 心情按钮；往年今日列表。
- **时间线视图**（`src/views/timeline-view.ts` + `src/timeline-filters.ts`）：月分组卡片、全文搜索（多 token AND、`#tag` 令牌）、日期范围、心情、收藏、标签、封面有无筛选、清除筛选、分页「加载更多」、记录数/连续天数统计行、点击/键盘打开笔记。
- **心情模块**（`src/mood.ts` / `mood-stats.ts` / `mood-export.ts` / `modals/mood-modal.ts`）：五级心情（颜色 + emoji + i18n）、标签与备注、`MoodStore` JSON 持久化（串行写、容忍损坏、兼容旧格式、注入端口/时钟）、分布/均值/连续天数/趋势/最长连续统计、CSV/JSON 导出、JSON 导入解析、设置页导入合并。
- **日记解析与索引**（`src/note-index.ts` / `frontmatter.ts` / `date-utils.ts` / `paths.ts` / `create-note.ts`）：frontmatter 日期字段 → `date` → 相对路径 → 文件名日期模式；提取标题/摘要/标签/收藏/封面/字数；`JournalIndex`（按日期/路径、路径排序、变更通知）；`buildDailyNotePath`（嵌套日期目录）、`expandTemplate`（`{{date}}`/`{{title}}`）、默认模板内容。
- **插件主类**（`src/plugin.ts`）：设置读写、视图/命令/ribbon/设置页注册、vault 事件去抖增量刷新、全量刷新、`scheduleRefresh`、`ensureFolder`、`resolveCoverUrl`、`openFile/openEntry/handleDateClick/createDailyNote`、`exportMoods/importMoodBackup`、`onDataChange` 订阅。
- **设置页**（`src/settings-tab.ts`）：常规 / 日记 / 日历 / 时间线 / 数据与维护 五组；含语言、周起始日、目录、日期格式与字段、模板、确认创建、显示开关、分页、元数据路径、导出按钮、备份导入、记录统计。
- **i18n**（`src/i18n.ts`）：中文 130+ 词条、英文对照、变量插值、auto 语言判定。
- **构建产物**：`main.js`（esbuild CJS，91,219 字节）。
- **测试**：13 个测试文件、188 个用例（详见 `docs/TESTING.md` / `docs/TEST-REPORT.md`）。
- **文档**：README、`docs/DEVELOPMENT.md`、`docs/CHANGELOG.md`、`docs/TESTING.md`、`docs/TEST-REPORT.md`。

### Changed（开发过程中的调整）

- 2026-12-19 · 日期模式解析：新增 `[literal]` 转义与统一 tokenizer；`formatDateByPattern` 不再把「Daily」里的 `D` 当日期 token；`parseDateFromFileName` 同样按 tokenizer 生成正则。影响：`src/date-utils.ts`。
- 2026-12-19 · 相对日期标签：修正 `relativeDayLabel` 的差值方向（此前「昨天」被标成「明天」）。影响：`src/date-utils.ts`。
- 2026-12-19 · 嵌套日期目录：`NoteSource` 新增 `relativePath`，`resolveEntryDate` 先按相对日记目录的路径匹配 `YYYY/MM/YYYY-MM-DD` 之类的模式，再回退文件名；插件在两处组装 `NoteSource` 时补 `relativePath`；`paths.ts` 新增 `relativeToFolder`。影响：`src/note-index.ts`、`src/plugin.ts`、`src/paths.ts`。
- 2026-12-19 · 测试端口：新增 `tests/stubs/obsidian.ts`（`parseYaml` 用 `yaml` 包实现，其余类为空壳）、`tests/setup/obsidian-dom.ts`（DOM 帮助方法与全局 `createDiv/createEl/createSpan` 垫片，供 jsdom 视图测试使用）。影响：`tests/stubs`、`tests/setup`。
- 2026-12-19 · `MoodStore` 订阅：插件里误用 `this.registerEvent(this.moods.onChange(...))`，改为直接调用（`onChange` 返回的是取消订阅函数而非 `EventRef`）。影响：`src/plugin.ts`。
- 2026-12-19 · 类型修正：`averageMood` 的 reduce 初值类型改为 `number[]`；测试垫片的 `createDiv` 规避 Obsidian 全局类型重载。影响：`src/mood-stats.ts`、`tests/setup/obsidian-dom.ts`。

### Fixed

- 见上方「Changed（开发过程中的调整）」中的修复条目；首轮测试的 5 个失败用例与复测结果记录在 `docs/TEST-REPORT.md` §3。

### Tests

- 首轮：174 用例，5 失败（日期 token 误匹配、相对标签方向、嵌套路径匹配、字数期望值）。
- 复测：176 通过；补充 12 个 jsdom 视图用例后 188 通过。
- 类型检查：`tsc --noEmit` 0 错误；构建：`node build.mjs` 成功。

### Docs

- 新增 `README.md`、`docs/DEVELOPMENT.md`、`docs/TESTING.md`、`docs/TEST-REPORT.md` 与本文件。

## 开发过程记录（按时间顺序）

| 时间（2026-12-19） | 事项 | 结果 |
| --- | --- | --- |
| 21:14 | 检查 `D:\dev\obsidian_dev` 为空目录；读取参考仓库 Haoo-7/Obsidian-Dayline（master 分支 zip）：功能清单、模块结构、测试方式 | 确定功能取舍与架构 |
| 21:18 | 初始化 `a-timeline/`：git init、package.json、manifest、tsconfig、vitest 配置、build.mjs、.gitignore、.gitattributes、LICENSE；`npm install`（npmmirror，104 包） | 工程可编译 |
| 21:20 | 编写纯逻辑模块（types / date-utils / paths / calendar-grid / frontmatter / note-index / timeline-filters / mood / mood-stats / mood-export / create-note / settings / i18n / download / util） | tsc 拦截 2 处类型错误并修复 |
| 21:21 | 编写宿主层：plugin.ts、calendar-view.ts、timeline-view.ts、modals、settings-tab.ts、styles.css | — |
| 21:22 | 编写 12 个测试文件（174 用例）与 obsidian stub / DOM 垫片 | 首轮 5 失败 |
| 21:24 | 修复：`[literal]` tokenizer、相对标签方向、relativePath 嵌套模式、countWords 期望值 | 176 通过 |
| 21:26 | 新增 `tests/views.test.ts`（jsdom，12 用例）：日历/时间线渲染、点击、筛选、分页 | 垫片补全局 createDiv 后 188 通过 |
| 21:26 | `node build.mjs` 生成 `main.js`（91,219 字节）；首个 git commit（4b8a291） | 提交成功 |
| 21:28 | 编写 README 与 docs（本文件、DEVELOPMENT、TESTING、TEST-REPORT） | 文档提交 |
