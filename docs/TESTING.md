# 测试文档 — A Timeline

> 版本：v0.9.13 · 最后更新：2027-01-01
> 相关文档：[DEVELOPMENT](./DEVELOPMENT.md) · [TEST-REPORT](./TEST-REPORT.md) · [CHANGELOG](./CHANGELOG.md)

## 1. 测试策略

| 层次 | 方式 | 范围 |
| --- | --- | --- |
| 静态检查 | `tsc --noEmit` | `src/**`、`tests/**` 全量类型检查（strict） |
| 单元测试 | Vitest（node 环境） | 所有纯逻辑模块：日期、网格、解析、索引、筛选、心情、统计、导出、设置、i18n、路径、去抖 |
| 视图集成测试 | Vitest + jsdom | `CalendarView`、`TimelineView` 的渲染、点击、导航、搜索筛选、分页（Obsidian 用 stub 替代） |
| 构建验证 | `node build.mjs` | esbuild 能成功打包出 `main.js`；构建前检查 `manifest.json`/`styles.css` 存在 |
| 手工验收 | 真实 Obsidian vault | 宿主 API、vault 事件、设置页、手机端等无法在 Node 下覆盖的部分（见 §5） |

**原则**：不依赖真实 Obsidian 宿主、不访问网络、不读写真实 vault；所有时间相关的断言用注入时钟或 `vi.setSystemTime` 固定；`MoodStore` 用内存端口（`MemoryPort`）与可控时钟驱动。

## 2. 运行方式

```bash
npm run typecheck   # tsc --noEmit
npm test            # vitest run（默认 reporter）
npm test -- tests/date-utils.test.ts   # 单文件
npm run check       # typecheck + test 串联（提交前建议执行）
npm run build       # esbuild 打包
```

约定：提交前至少通过 `npm run check` 与 `npm run build`；每次测试结果与修复记录写入 `docs/TEST-REPORT.md`。

## 3. 测试替身（tests/stubs、tests/setup）

| 文件 | 作用 |
| --- | --- |
| `tests/stubs/obsidian.ts` | Vitest alias 把 `obsidian` 指向它。`parseYaml` 用 `yaml` 包实现；`normalizePath` 简化实现；`ItemView` 与 `Modal` 都提供 `contentEl`（`Modal` 还需 `open/close/onOpen/onClose` 驱动弹窗测试）；其余类为空壳；`createDiv`/`setIcon` 轻量实现。 |
| `tests/setup/obsidian-dom.ts` | 给 jsdom 补 Obsidian 的 DOM 扩展：`HTMLElement/Node` 原型上的 `createEl/createDiv/createSpan/empty/addClass/removeClass`，以及全局 `createEl/createDiv/createSpan` 函数。 |
| `tests/views.test.ts` 内 `fakePlugin()` | 组装最小插件替身：`settings`、`language`、`index`、`moods`（getRecord/getScore/exportRecords）、`t`、`moodLabel`、`onDataChange`、`resolveCoverUrl` 与若干 `vi.fn()` 交互桩。 |

## 4. 用例清单

> 当前合计：**25 个测试文件 / 332 个用例**（v0.9.13）。

### 4.1 date-utils.test.ts（28）

| 分组 | 覆盖点 |
| --- | --- |
| basic formatting | `pad2`、`toIsoDate`、`fromIsoDate` 往返、`todayIso(注入时钟)` |
| validation | 闰年/非法月日、畸形字符串、`daysInMonth` |
| arithmetic | `addDaysIso` 跨月/跨年/闰日、`daysBetween` 绝对天数差、`shiftMonth` 正负跨年、`weekdayIndex` 已知日期 |
| pattern formatting | `YYYY/YY/MM/M/DD/D`、`[literal]` 转义、非 token 文本保持 |
| filename parsing | 前缀匹配、嵌套格式、紧凑/短年格式、非法日期、非开头不匹配、空模式、缺年 token |
| frontmatter date values | `Date`、时间戳、`YYYY-MM-DD[T..]`、`YYYY/M/D`、`YYYYMMDD`、非法值/空值/对象 |
| display helpers | 中英文日期、星期、月标题、`relativeDayLabel` 今天/昨天/明天/越界/跨月跨年 |

### 4.2 calendar-grid.test.ts（14）

- 整周对齐（长度 7 的倍数，28–42）；
- 周一起始（2026-12 首格 2026-11-30）/周日起始（首格 2026-11-29）；
- 当月日期完整且按序、跨格连续、`day` 与日期一致；
- 2026-02 周日起始 4 行 / 周一起始 5 行且首格 2026-01-26；
- `isToday` 唯一/不在网格内时为 0；跨年 2027-01 首格 2026-12-28、末格 2027-01-31；
- `weekdayHeaders` 四种组合（周一/周日 × 中/英）。

### 4.6 note-index.test.ts（44）

| 分组 | 覆盖点 |
| --- | --- |
| frontmatter | 拆分 YAML/无 frontmatter/正常解析/非法与非对象 YAML 容错 |
| markdown helpers | 去标题/强调/链接/嵌入、去代码块、摘要截断加省略号、frontmatter 标签（数组/字符串/单数）、行内标签去重、标题不当标签、封面来源优先级（frontmatter > wiki > markdown > http）、标题优先级、字数（CJK 按字/拉丁按词） |
| date resolution | 配置字段优先、`date` 回退、自定义字段、文件名回退、相对路径（嵌套模式）、无日期返回 null |
| parseJournalNote | frontmatter 与正文解析、searchText 小写、传入已解析 frontmatter、无日期返回 null、`starred/star`、frontmatter excerpt |
| JournalIndex | rebuild 统计 indexed/skipped、同日期多篇按路径排序、all() 日期倒序、upsert 替换同路径（含改日期）、removePath、通知与取消订阅、clear |

### 4.4 timeline-filters.test.ts（19）

- normalizeFilters：空输入、非法日期/心情丢除去重、非法枚举回退、空白 query；
- hasActiveFilters 各条件；searchTokens；
- filterEntries：空筛选、日期范围含边界、单边范围、收藏、标签（大小写）、封面、多 token AND、`#tag` 令牌、心情（含缺失心情的日期不匹配）、组合 AND；
- groupEntriesByMonth：月分组倒序、中文/英文月标签、组内日期倒序；
- availableTags：频次 + 名称排序、空标签。

### 4.5 mood-store.test.ts（26）

- mood 选项（5 级/颜色/emoji/查找）、`isMoodScore` 边界；
- `normalizeMoodRecord`（标签去重裁剪、备注 trim/截断 500、时间回退、非法 score 拒绝、标签最多 20）；
- `parseMoodMetadata`（空/垃圾/数组/错误结构、嵌套格式、扁平旧格式、跳过非法日期与记录）；
- `serializeMoodMetadata`（排序、换行、version）；
- `MoodStore`：空数据 load、已有数据 load、损坏 JSON 容错、setRecord 落盘、编辑保留 recordedAt 并推进 updatedAt、非法 date/score 拒绝、removeRecord、exportRecords 防御性拷贝、onChange 通知、import merge（新增/跳过较旧/更新较新/忽略非法日期）、import replace、并发写串行化与 flush。

### 4.6 mood-stats.test.ts（14）

分布（含 0 计数）、空分布、平均（空/正常）、`computeStreak`（空/今天连续/今天缺失用昨天/两天都缺返回 0/断档/跨年）、`moodTrend`（7 天窗口/默认值/最小值 clamp）、`longestStreak`（最长段/空/单日）。

### 4.7 mood-export.test.ts（9）

`moodsToJson` 合法且日期排序；`moodsToCsv` 表头、行数、labels 用 `|`、引号/逗号转义、空表；`parseMoodImport` 空输入/非法 JSON/无记录/合法 metadata/扁平 map。

### 4.8 create-note.test.ts（13）

`expandTemplate`（date/title、花括号空白、未知占位符保留）；`buildDailyNotePath`（常规、嵌套目录、根目录、路径归一化、空格式回退）；`buildDefaultDailyNoteContent`。

### 4.9 settings.test.ts（12）

`normalizeSettings`：缺失/非法输入、目录与路径归一化、空目录、非法枚举回退、合法枚举、分页 clamp 与取整、布尔严格判定、空日期格式/字段/元数据路径回退、字符串 trim。

### 4.10 i18n.test.ts（6）

`resolveLanguage` 显式与 auto 判定；`translate` 中英文、变量插值、未知 key 原样返回、关键 key 双语非空。

### 4.11 paths.test.ts（6）

目录归一化、vault 路径归一化、目录边界判断、空目录=全库、basename/扩展名/父目录拆分、`relativeToFolder`。

### 4.12 util.test.ts（2）

`debounce` 静默期后只执行一次、传递最新参数（fake timers）。

### 4.13 views.test.ts（53，jsdom）

| 视图 | 覆盖点 |
| --- | --- |
| CalendarView | 渲染月标题/7 个星期表头/35 个格子/唯一 today 高亮；标题、心情色点、`+1` 角标；色条样式；点心情按钮只触发 `openMoodModal`、点格子触发 `handleDateClick`；上/下月导航；往年今日行数与年份 |
| TimelineView | 3 张卡片 / 3 个月分组 / 计数文案 / 心情 pill；搜索输入即时过滤与空状态；收藏切换、心情 chip 切换；点击卡片调用 `openEntry`；连续 2 天提示；分页 10 条 + 加载更多到 15 条 |
| CalendarView（UI 交互） | 顶栏「今天」「时间线」为纯图标按钮（`a-tl-icon-btn`，aria-label/title 提示）；月度摘要与 5 色图例、周末类、键盘提示；`role=gridcell` 与 aria-label（日期/今天/篇数/心情）、`data-date`；roving tabindex 唯一且方向键移动；跨月方向键切月并聚焦；PageUp/PageDown 与 `M` 快捷键；点击非本月格子切月不触发打开；Enter 激活；工具栏打开时间线；「今天」按钮从其它月份回到当前月、聚焦今天、`is-today-pulse` 脉冲（900ms 后移除）与 `title` 提示 |
| CalendarView 心情看板 | 默认展开、位于日历提示语之后；工具栏柱状图按钮（`a-tl-mood-board-btn`、`is-active`、`aria-pressed`）夹在「今天」和「时间线」之间；三项指标 / 五段占比条（flex-grow 2-3-1-5-3）/ 五行分布（名称、天数、百分比、条长 40-60-20-100-60%）；条与脸谱颜色取 `settings.moodColors` 且改设置后重绘；范围与标签下拉（菜单行右侧天数、选中行只显示对勾）；切换范围 / 标签后重算；空状态；点击行调用 `openTimelineFilteredByMood`；工具栏按钮隐藏整块看板、下拉行最右侧折叠 icon 只收起统计内容（`.is-collapsed` + localStorage 记忆）；重绘时关闭已展开的菜单 |
| CalendarView 周行自适应 | `--a-tl-cal-cell-h` 按实测溢出收缩（72 → 最低 48px）；内容坐标不受侧栏滚动影响；状态条长高后重算；折叠 / 看板隐藏 / 无布局时恢复默认 72px |
| TimelineView（UI 交互） | 视图切换按钮 `a-tl-mode-btn`（列表 ⇄ 时间线轨道、aria-label/`aria-pressed`、localStorage 记忆与恢复）；轨道模式渲染 `.a-tl-timeline-rail`（`.a-tl-rail-item`、月份标签、间隔提示「间隔 N 天」、今天节点 `is-today`、心情色 `--a-tl-mood-color`、日期行、卡片点击、搜索/筛选生效）；记录今日心情为纯图标按钮（`a-tl-record-mood-btn`，textContent 无文字、aria-label 提示）；顶栏折叠按钮（chevron 切换、`aria-expanded`/`aria-label`、`is-topbar-collapsed` 类、折叠后显示「筛选已折叠」提示、localStorage 记忆与恢复）；7 天心情趋势条（今天高亮、有心情标记、点击打开弹窗）；清除筛选按钮仅在筛选生效时显示并可整体重置；搜索清除按钮显隐与清空；空状态动作（有筛选→清除筛选）；分组篇数计数与标题；日期范围输入筛选、心情 chip 选中态；顶栏主按钮记录今日心情 |

### 4.14 styles.test.ts（8，node）

- CSS 括号配平；
- `:where(.a-tl-view, .a-tl-modal) button` 重置规则存在并包含 `height: auto` / `min-height: 0` / `white-space: normal`，且不存在旧的 `.a-tl-view button,\n.a-tl-modal button {` 高特异性覆盖（回归「趋势条/心情选项内容折叠」）；
- 视图/弹窗主 UI 类名存在（cal-cell、mood-trend、trend-day、mood-options、mood-option、card、empty、load-more、modal-footer 等）；
- `@container`、`prefers-reduced-motion`、`:focus-visible` 兜底保留；
- 字体（v0.5.1）：所有 `font-family` 只能是 `var(--font-interface)` 或 `inherit`；`.a-tl-view`/`.a-tl-modal` 绑定界面字体，`:is(input, select, textarea)` 继承；
- 顶栏对齐（v0.3.2）：`.a-tl-timeline-header` / `.a-tl-tl-actions` 均 `align-items: center`，记录按钮与折叠按钮共用 `height: 32px` 规则，折叠态隐藏 `.a-tl-timeline-summary`；
- 心情看板（v0.9.12）：`.a-tl-icon-btn.is-active` 用 `--a-tl-accent-soft` + `--interactive-accent`；看板用分隔线与日历隔开；三列指标、五段占比条、五行分布、虚线空状态等类名存在；不出现硬编码的 `#7C6AFF` / `#EEECFF`；
- 心情看板折叠与自适应（v0.9.13）：有 `.a-tl-board-collapse`、无 `.a-tl-board-heading`；`.a-tl-mood-board.is-collapsed .a-tl-board-body` 隐藏统计内容；`.a-tl-cal-cell` 的 `min-height` 取 `var(--a-tl-cal-cell-h, 72px)`，窄容器用 `min(var(--a-tl-cal-cell-h, 72px), 58px / 46px)`；
- 覆盖 Obsidian `.workspace-leaf-content .view-content` 内边距的规则存在（v0.2.3）：`.workspace-leaf-content .view-content.a-tl-view`、时间线变体含 `padding-top: 0`，且 `.a-tl-tl-topbar` 为 `position: sticky; top: 0`（回归粘性顶栏上方空白/穿透）。

### 4.15 modals.test.ts（9，jsdom）

| 弹窗 | 覆盖点 |
| --- | --- |
| MoodModal | 渲染 5 个心情选项 + 日期副标题 + 已有选中项（`aria-pressed`）；点击选项更新选中与 aria；8 个预设标签 chip 与输入框双向同步；输入自定义标签反向同步 chip；保存调用 `setRecord(date, {score, labels, note})` 并关闭；未选心情时不保存；删除按钮只在已有记录时出现并调用 `removeRecord` |
| CreateNoteModal | 显示目标路径 `Timeline/Daily/2026-12-19.md` 与提示；确认调用 `createDailyNote(date)` 并关闭；取消不创建且关闭 |

### 4.16 rail-curve.test.ts（5，node）

| 分组 | 覆盖点 |
| --- | --- |
| 节点偏移 | `railNodeShift` 随字数单调递增；左右符号相反；0 字最小摆动 8px；超过 maxWords 封顶 40px；maxWords=0 不产生 NaN |
| 曲线路径 | `buildSmoothPath` 竖直切线（末控制点 x = 锚点）、每对点 1 段 `C`、无 NaN；空数组返回空串；单点返回 `M x y`；`curvePointAt` 端点/中点/超界钳制 |

### 4.17 settings-tab.test.ts（8，jsdom）

| 分组 | 覆盖点 |
| --- | --- |
| 分段控件 | 每周起始日 / 日历心情样式渲染为 `.a-tl-segmented`，当前项 `is-active`；点击「周日」「色条」分别调用 `saveSettings({ weekStart: 'sunday' })` / `{ moodMarkerStyle: 'bar' }`；样式选项带 `.a-tl-segment-preview` |
| 图例 | 5 个 `.a-tl-legend-chip`，每个带 `--a-tl-mood-color` 和 `.a-tl-legend-dot` |
| 导入 | `.a-tl-import-input` 为 file input；存在「选择备份文件」按钮；旁边状态文字默认「未选择文件」 |

### 4.18 workspace-utils.test.ts（3，node）

| 分组 | 覆盖点 |
| --- | --- |
| findLeafForFile | 命中已显示该路径的 leaf；无匹配返回 null；忽略 view 无 file 的 leaf |

### 4.19 plugin-open.test.ts（2，node）

| 分组 | 覆盖点 |
| --- | --- |
| openFile | 文件已打开 → 调 revealLeaf(该 leaf)，不调 getLeaf；未打开 → getLeaf('tab') + leaf.openFile(file) |

### 4.20 builtin-banners.test.ts（6，node）

| 分组 | 覆盖点 |
| --- | --- |
| 图库 | 28 张 SVG、id 唯一、labelKey 与 id 对应、每张 `<svg ... viewBox ...></svg>`，且有 zh/en 名称 |
| 解析 | `a-timeline:sea` → `data:image/svg+xml;charset=utf-8,...`（解码含 `<svg`）；未知 id / 普通路径返回 null |
| 归一化 | 前缀大小写不敏感、`canonicalBannerRef` 输出 `a-timeline:<id>`、非法值变空串 |

### 4.21 frontmatter.test.ts（10，node）

| 分组 | 覆盖点 |
| --- | --- |
| setFrontmatterField | 已有 frontmatter 追加字段；已有同名字段替换不重复；无 frontmatter 时创建；删除字段保留其它字段；删空后整块移除；无 frontmatter 删除为 no-op |

### 4.22 banner-modal.test.ts（3，jsdom）

| 分组 | 覆盖点 |
| --- | --- |
| 渲染 | 8 个 `.a-tl-banner-option`，每个 `img.src` 是内联 SVG data URL；副标题为笔记路径 |
| 选择 | 点「海边」调用 `setEntryBanner(path, 'a-timeline:sea')` |
| 移除 | 当前 banner 命中 `is-selected` 且出现「移除 banner」→ 点击传 null；无 banner 时不显示移除按钮 |

### 4.23 builtin-banners-svg.test.ts（1，jsdom）

| 分组 | 覆盖点 |
| --- | --- |
| XML 合法性 | 28 张 SVG 经 `DOMParser`（image/svg+xml）解析无 `parsererror`，根元素 `svg`，`viewBox` 为 `0 0 800 400` |

### 4.23 dropdown.test.ts（10，jsdom）

- 触发器显示当前值、展开后菜单按顺序列出选项且只有当前项带对勾；
- 选中某项后回调拿到新值、触发器文字更新、菜单关闭；
- 点击外部 / 按 `Esc` 都会关闭菜单；
- `setOptions` 替换选项列表，未知值回落到第一项；
- `meta`（v0.9.12）：选中行只显示对勾、其余行右侧显示附加文字，隐藏测宽副本始终带 `meta`（宽度不随选中项变化）。

### 4.24 mood-board.test.ts（21，jsdom）

- `resolveMoodRange`：本月跟随日历当前月（含闰年 2 月）、近 30 / 90 天含今天、本年、全部；`isMoodRangeKey`；
- `moodLabelOptions`：范围内各标签天数（按天数降序）、大小写合并、范围外不计；
- `filterMoodRecords`：范围 + 标签同时生效、标签大小写不敏感；
- `formatMoodAverage` / `averageFaceScore`：带符号一位小数、远离零取整并夹到 -2..2；
- `buildMoodBoard`：参考设计数据（14 天 / +0.3 / 连续 7 天 / 2-3-1-5-3 → 14-21-7-36-21%）、按标签收窄、连续天数不受范围裁剪、空看板、按日历月份而非今天；
- `mood-faces`：五级脸谱各不相同、`stroke="currentColor"`、渲染进包装元素。

## 5. 手工验收清单（真实 Obsidian 环境）

> 无法在 CI 中自动化的宿主行为，发版前逐项勾选，结果记录到 `docs/TEST-REPORT.md`。
> 手工验收使用本地测试库 `D:\dev\obsidian_dev\a-timeline-test-vault`（预装插件与全套夹具，见其 `README.md`；`npm run verify` 做夹具自检）。

- [ ] M1 安装：把 `main.js`/`manifest.json`/`styles.css` 放入 `<vault>/.obsidian/plugins/a-timeline/`，启用成功，无控制台报错。
- [ ] M2 命令：命令面板能看到并执行「打开日历」「打开时间线」「记录今天的心情」「创建或打开今天的日记」；ribbon 图标可打开日历。
- [ ] M3 日历：月份切换、回到今天正确；周起始日切换后表头与格子同步；窄侧栏下格子不溢出。
- [ ] M4 索引：在日记目录（年/月文件夹 `Timeline/Daily/<YYYY>/<MM>/`，`dateFormat: YYYY/MM/YYYY-MM-DD`）新增/修改/删除/重命名 `YYYY-MM-DD.md`，日历与时间线在约 0.5 秒内更新；目录外文件不进入索引。
- [ ] M5 日期解析：无 frontmatter 日期时按文件名识别；frontmatter `date` 优先；`YYYY/MM/YYYY-MM-DD` 嵌套目录可识别。
- [ ] M6 打开/新建：点有日记的日期打开正确笔记；点空日期弹确认框，确认后按模板创建并打开；模板里的 `{{date}}`/`{{title}}` 被替换。
- [ ] M7 心情：日历 `+`/`✎` 打开弹窗；保存后格子出现色点/色条；编辑保留；删除后消失；JSON 文件内容正确；重启 Obsidian 后仍在。
- [ ] M8 时间线：搜索多关键词、`#标签`、日期范围、心情、收藏、标签、封面、清除筛选均正确；「加载更多」可加载剩余；卡片点击打开笔记；今日连续天数正确。
- [ ] M9 往年今日：在往年同月同日有日记时显示，点击可打开；关闭开关后隐藏。
- [ ] M10 设置：各设置项修改即生效并持久化（重启后仍在）；切换语言后设置页与视图文本切换；修改日记目录/日期格式后索引刷新。
- [ ] M11 导入导出：导出 JSON/CSV 文件可打开、内容正确；导入 JSON 后记录合并（较旧不覆盖较新）；错误文件有失败提示。
- [ ] M12 封面：笔记首图显示为日历背景与时间线缩略图；开关关闭后不显示；图片缺失时不报错。
- [ ] M13 移动端（或窄窗口）：布局可用、可点击、无横向滚动条；≤420px / ≤300px 时容器查询生效（隐藏次要文本、缩小封面）。
- [ ] M14 键盘：日历方向键/PageUp·PageDown/Enter/M 行为正确，焦点环可见，roving tabindex 不丢焦点；时间线卡片 Enter/Space 打开笔记。
- [ ] M15 时间线趋势条：显示近 7 天、今天高亮、有心情的日子着色/emoji、点击某天打开对应日期的心情弹窗。
- [ ] M16 弹窗与设置：心情弹窗预设标签 chips 点击/输入双向同步；创建确认弹窗显示路径预览；设置页分组标题、心情图例、恢复默认设置生效且不删除数据。
- [ ] M17 宿主按钮样式（v0.2.1）：时间线 7 天趋势条的星期文字完整显示、心情弹窗五级卡片高度正常、标签 chips 完整；新建 2026-12-18 日记生成在 `Timeline/Daily/2026/12/` 目录下。
- [ ] M18 「今天」按钮与文件夹图标（v0.2.2）：切换月份后点「今天」回到当前月且今天格子有脉冲高亮，hover 有「回到今天」提示；年/月文件夹显示 calendar 图标（`timeline-folder-icons` snippet 已启用）。
- [ ] M19 时间线顶栏折叠（v0.3.1）：点右上角 chevron 折叠趋势条、筛选区以及标题/统计/记录按钮（只剩「筛选已折叠」提示 + 展开图标）；再次点击展开；重载或重新打开视图后保持折叠状态；折叠时滚动列表正常。
- [ ] M20 顶栏对齐（v0.3.2）：左侧「时间线」标题与右侧「记录今日心情」+ 折叠按钮在同一行垂直居中，两按钮等高（32px）；统计行在标题行下方独占一行。
- [ ] M21 原生图标按钮（v0.3.3）：时间线右上角「记录今日心情」「折叠」与日历右上角「今天」「时间线」均为无边框纯图标按钮，hover 有背景高亮，悬停出 tooltip；不再有文字按钮与黑色边框。
- [ ] M22 图标按钮尺寸统一（v0.3.4）：时间线顶栏两个图标按钮与日历顶栏两个图标按钮大小一致（28×28、图标 16px），无单独的 32px 放大。
- [ ] M47 心情看板免滚动 + 折叠 icon（v0.9.13）：① 侧边栏不用向下滚动就能看到整块心情统计（提示行在底部状态条胶囊上方，没有滚动条）；② 「心情统计」标题行已去掉；③ 「本月 / 全部标签」这一行最右侧有折叠 icon，点它只收起统计内容（下拉行与箭头还在、箭头朝下、日历格子恢复默认 72px），再点展开；④ 折叠状态重开视图 / 重载后保持；⑤ 拉高拉矮窗口、改界面字体后仍自动适配；⑥ 窄侧栏（≤420px）格子取更矮的 58px 上限。
- [ ] M46 心情看板（v0.9.12）：① 日历下方默认展开「心情统计」，工具栏柱状图按钮为淡紫底紫图标；② 范围下拉切「本月 / 近 30 天 / 近 90 天 / 本年 / 全部」数字跟着变；③ 标签下拉展开时紫边、箭头朝上、菜单与触发器等宽左对齐，选中项淡紫底 + 对勾，其余项右侧显示天数；④ 占比条与五行分布条的颜色与设置里的心情颜色一致，改颜色后立刻变；⑤ 翻到没有心情记录的月份显示虚线框空状态；⑥ 点某一行 → 时间线只显示该心情的日记；⑦ 点工具栏柱状图按钮可隐藏整块看板（与设置页开关同步）。
- [ ] M45 近 7 天心情条单格再放宽（v0.9.11）：每格比 v0.9.10 宽约 18px（估算约 110px），内容不再贴边；7 格仍排在一行。
- [ ] M44 近 7 天心情条单格收紧留白（v0.9.10）：每格内容（星期 + emoji）贴近左右边框，不再悬在空白中间；7 格仍排在一行。
- [ ] M43 默认 Banner 下拉缩小到 1/3（v0.9.9）：设置 → A Timeline → 「新建日记默认 Banner」的下拉只有原来的三分之一宽（约 92px）；展开后菜单仍按自然宽度显示长选项，且不会超出设置窗口右边缘。
- [ ] M42 近 7 天心情条单格加宽（v0.9.8）：时间线「近 7 天心情」每一格更宽更高、emoji 更大；7 格仍排在一行，不换行、不溢出。
- [ ] M41 下拉菜单与触发器等宽（v0.9.7）：展开「全部标签 / 全部封面」，菜单左右边缘与触发器对齐；所有选项文字完整显示，不折行、不截断；选项很多出现滚动条时也不截断。
- [ ] M40 下拉框统一 + 图库折叠（v0.9.6）：时间线「全部标签 / 全部封面」与设置页 4 个选择项都是同一种自定义下拉（图标 + 文字 + 对勾，选中项浅紫底）；设置页 Banner 图库默认折叠、点标题展开且重开设置仍保持；导入备份后停留在原滚动位置。
- [ ] M39 卡片摘要不留 Markdown 记号（v0.9.5）：正文含 `- [ ]` 空待办 / 表格 / `---` 分割线 / 与标题相同的首个标题 → 卡片摘要只剩干净文字，没有 `[ ]`、竖线、`#`。
- [ ] M38 心情颜色实时生效（v0.9.4）：设置里改一个颜色 → 不重载 Obsidian，时间线筛选 chip 色点、日历头图例与色点、轨道节点、卡片 pill 立刻变色；外部改 `data.json` 也一样；设置页选完颜色后停留在原滚动位置，不跳回顶部。
- [ ] M37 心情颜色自定义（v0.9.3）：设置 → A Timeline →「心情颜色」5 个取色器（默认 很糟绿 / 不好浅绿 / 一般灰 / 不错橙 / 很棒红）→ 改「很棒」为蓝色 → 保存后图例、日历色点、心情弹窗 5 张卡片外框、时间线 pill / 趋势点 / 轨道节点、筛选 chip 全部变蓝；再点「恢复默认颜色」→ 回到绿→红默认。
- [ ] M36 新建日记随机 Banner（v0.9.2）：设置 → A Timeline → 新建日记默认 Banner 选「随机」→ 点日历上一格没有日记的日期 → 确认创建 → 新笔记 frontmatter 里有 `banner: a-timeline:<某张内置图>`；再建一篇 → 应换成另一张（28 张里随机）。把该选项改回「无」后新建的日记不再带 banner。
- [ ] M35 审查修复（v0.9.1）：① 设置里改「心情元数据路径」后，再保存/删除一条心情 → 日历格子/时间线立刻更新（不用等别的刷新）；② 在设置里把界面语言 zh→en，时间线视图的标题/筛选标签/搜索占位也变英文（不再半中半英）；③ 配了「日记模板」时新建日记仍带上「默认 Banner」；④ 同一天多篇日记时心情标签写到当前打开的那篇；⑤ 只写了 `tag:`（单数）的笔记同步后更新 `tag:` 而不是新增 `tags:`。
- [ ] M34 心情标签 ↔ 日记 tags（v0.9.0）：在心情弹窗选「工作」「学习」并保存 → 该日 md 的笔记属性 tags 里多出 `工作` / `学习`（原有 工作日/努力/up 保留不变）；再打开弹窗取消「工作」保存 → `工作` 从 tags 消失、`学习` 仍在；删除心情记录 → 它的标签也从 tags 去掉；带空格的自定义标签变成 `-` 连接。
- [ ] M33 字号统一（v0.8.5）：插件里的文字/按钮/标签大小与 Obsidian 自己的界面一致（12/13/15/20px 的 `--font-ui-*` 变量），不再有 9px 的迷你字；在 Obsidian 设置里调「字号」时插件文字一起变。
- [ ] M32 近 7 天心情条（v0.8.1 → v0.8.4）：时间线顶栏 7 天心情是**窄矩形卡片**（max-width 66px），每张卡片**左侧**是**英文星期横向文字**（Sun/Mon/…）、**右侧**表情方块（无心情=虚线空框，有心情=心情色浅底）；今天卡片主题色描边；hover 有反馈；窄容器（≤420px）只剩表情方块。
- [ ] M31 内置 Banner 扩容（v0.8.0）：打开 Banner 弹窗（右键笔记 →「选择内置 Banner…」）能看到 28 张缩略图（原 8 + 新增 20：极光/暮色/沙漠/草原/海浪/秋叶/雪原/雨夜/星云/蜜桃/薰衣草/峡谷/冰川/晨雾/糖果/水墨/竹林/星辰/彩虹/珊瑚），每张都显示正常、无破损；点其中 2-3 张能写进 frontmatter 并在日历/时间线显示；设置页图库也显示 28 张。
- [ ] M30 Banner（v0.7.0）：右键日记 →「选择内置 Banner…」弹出 8 张内置 SVG 缩略图；选「海边」后 frontmatter 出现 `banner: "a-timeline:sea"`，右侧日历该日期格显示该缩略图、时间线卡片也显示；重启后仍在；再开弹窗有「移除 banner」恢复原封面；手写 `banner: "![[assets/cover-sun.svg]]"` 也能显示 SVG 文件 banner；设置页「新建日记默认 Banner」选一张后新建日记自动带 banner。
- [ ] M29 重复打开修复（v0.6.5）：先打开 2026-12-21 的笔记标签，再点右侧日历的 21 号 → 应跳到已打开的那个标签（不新开重复标签）；点一个尚未打开的日期 → 仍新开标签。
- [ ] M28 设置页 UI（v0.6.4）：每周起始日/日历心情样式是分段按钮（点「周日」「色条」立即生效并高亮）；心情颜色图例是 5 个带圆点的胶囊；导入心情备份是「选择备份文件…」按钮 + 文件名（原生「选择文件」控件看不见）。
- [ ] M27 审核修复回归（v0.6.3）：修改心情（mood modal / 日历格 / 时间线趋势条）颜色正常；封面背景图正常；轨道曲线仍能画出且节点/胶囊偏移正常；下载导出（CSV/JSON）仍触发下载且页面上不残留可见的 `<a>`；`manifest.minAppVersion` 为 1.7.2。
- [ ] M26 胶囊跟随曲线（v0.6.2）：月份胶囊与「间隔 N 天」不再把曲线拉回中线，而是自己沿曲线横移（`--a-tl-label-shift`）；窄容器下两者都不位移。
- [ ] M25 曲线时间线（v0.6.1）：轨道模式的直线变成 SVG 曲线；字数多的日记节点更远离中线（最大 ±40px）、字数少的靠近中线；曲线在节点处竖直切线、整条非常光滑（S 形，无折角）；节点不压日期文字（中列 80px）；拖动窗口宽度曲线重绘；窄容器（≤560px）回落单列且节点不偏移。
- [ ] M24 字体一致（v0.5.1）：界面字体在设置里改成别的字体后，插件视图/弹窗/搜索框/日期框文字都跟着变，与 Obsidian 自带界面一致。
- [ ] M23 时间线轨道视图（v0.5.0）：点顶栏视图切换图标进入「时间线」轨道：竖轴居中、卡片左右交替（最大宽 900px）、月份/间隔为居中胶囊、节点有心情色/今天高亮、日期行贴轴；同月间隔 ≥2 天显示「间隔 N 天」；窄容器（≤560px）回落单列；搜索/筛选/分页在轨道模式生效；再次点击切回列表；重载后模式保持。

## 6. 未覆盖 / 已知测试盲区

1. 真实 Obsidian 宿主 API 行为（`registerView`、`metadataCache`、`vault` 事件、`workspace` 布局）依赖手工验收。
2. `plugin.ts` 主类未做自动化测试（依赖大量宿主 API）；其调用的纯逻辑已单测覆盖。
3. 设置页 `settings-tab.ts` 的 DOM 交互没有自动化测试（手工验收 M10/M11/M16）；两个 Modal 已有 jsdom 测试（`tests/modals.test.ts`）。
4. 未收集代码覆盖率；后续可加 `vitest --coverage`。
5. 未做端到端性能/大数据量测试（数百篇日记的分页与筛选性能）。

## 7. 新增测试的约定

1. 纯逻辑放对应模块的 `*.test.ts`；需要 DOM 的视图测试文件头加 `// @vitest-environment jsdom`。
2. 测试名用英文短句描述行为（`it('filters by inclusive date range', ...)`），`describe` 用「模块: 场景」。
3. 固定时间：`vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 19, 10));`，`afterEach` 里 `vi.useRealTimers()`。
4. `MoodStore` 测试用内存端口 + 递增时钟；不要 mock 文件系统。
5. 不从 `obsidian` 导入真实运行时实现；需要时补充 `tests/stubs/obsidian.ts` 的导出。
6. 新增/修改用例后：更新本文件 §4 的清单与计数，并在 `docs/TEST-REPORT.md` 追加一次运行记录。
