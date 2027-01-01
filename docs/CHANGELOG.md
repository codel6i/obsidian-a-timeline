# 修改记录（CHANGELOG）

> 记录格式参考 Keep a Changelog，日期为本地日期（Asia/Shanghai）。
> 规则：每次代码 / 配置 / 文档改动都要在「开发过程记录」或对应版本下追加一条，写清**改了什么、为什么、影响哪些文件**。

## [0.9.13] - 2027-01-01

### Changed（心情看板：免滚动 + 折叠 icon）

- **去掉「心情统计」标题行**（`.a-tl-board-heading` 样式与 i18n 键 `moodBoard.title` 一并删除）。
- 折叠按钮移到「范围 / 标签」下拉行**最右侧**（`.a-tl-board-collapse`，24×24、`margin-left: auto`、chevron-up / chevron-down）。它**只收起统计内容**（指标卡 / 占比条 / 五行分布 / 提示 / 空状态，包在新的 `.a-tl-board-body` 里），下拉行与 icon 保留；看板根节点加 `.is-collapsed`，状态存 `localStorage`（`a-timeline:calendar-mood-board-collapsed`）。工具栏柱状图按钮行为不变：仍隐藏整块看板（写 `showMoodBoard`）。
- 新增 i18n `moodBoard.collapse` / `moodBoard.expand`（收起 / 展开心情统计）；zh / en 各 210 键。
- 看板整体收紧间距（`margin-top` 12、`padding-top` 10、`controls` 6、`metrics` 8 + `padding: 7px 8px`、占比条高 6、行 `gap: 2` / `padding: 2px 6px` / `line-height: 1.3`、`hint` 6）。
- **日历周行按实测自适应高度**：新增 `CalendarView.fitCalendar()`（`MIN_CELL = 48` / `MAX_CELL = 72`）。先把 `--a-tl-cal-cell-h` 复位为 72，再量看板底边超出「可视下限」多少；可视下限 = `min(内容高度 - padding-bottom, 状态条子树最顶边)`，用**内容坐标**换算以免侧栏已滚动时误判；按 `ceil(溢出 / 周数)` 逐步收缩，最多 6 轮、下限 48px，放得下就移除变量回到 72px。看板隐藏 / 已折叠 / 无布局时不处理。
- 重算时机：`render()` 末尾、`ResizeObserver`（视图容器）、`ResizeObserver` + `MutationObserver`（`.status-bar` 子树 —— 状态条胶囊晚于视图渲染，否则会盖住最后一行）、`document.fonts.ready`；`scheduleFit()` 用微任务合并；`onClose` 断开观察器。
- 窄容器规则改为跟随实测高度：`min-height: min(var(--a-tl-cal-cell-h, 72px), 58px)`（≤420px）与 `… 46px)`（≤300px），不再写死。
- 版本 0.9.13；`main.js` 201,061 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- `tests/views.test.ts` 45 → **53**：新增 `CalendarView mood board fitting`（7 条：默认 72px 保留、按实测溢出收缩、不低于 48px、内容坐标不受滚动影响、状态条后来长高时重算、折叠后恢复默认高度、看板隐藏 / 无布局时不动）；原「工具栏按钮与标题折叠」一条改成「icon 收起统计但保留下拉行 + localStorage 记忆」与「工具栏按钮隐藏整块看板」两条；`tests/styles.test.ts` 8（补 `.a-tl-board-collapse`、无 `.a-tl-board-heading`、`.is-collapsed` 隐藏 body、`--a-tl-cal-cell-h` 与窄容器 `min()`）→ 25 个测试文件 / **332** 用例通过。
- 实机（Obsidian 1.16.2 测试库，125% 缩放）：看板完整显示在状态条胶囊上方、侧栏**无滚动条**，周行 72 → 约 62px，提示行未被遮挡；点 icon 折叠 → 统计收起、下拉行 + icon 保留、箭头朝下、格子恢复 72px；再点展开恢复。
## [0.9.12] - 2027-01-01

### Added（心情看板）

- 日历侧边栏新增「心情统计」看板，**默认展开**；位于日历提示语下方、往年今日之前，用分隔线隔开。
- 工具栏在「回到今天」和「时间线」之间新增柱状图按钮（`chart-column`），激活态为淡紫底 + 紫色图标；点它或看板标题可折叠 / 展开，状态存进设置 `showMoodBoard`（设置页「显示心情看板」开关同步）。（标题行及其点击折叠已在 0.9.13 去掉）
- 看板自上而下：范围下拉（本月 / 近 30 天 / 近 90 天 / 本年 / 全部）+ 标签下拉（按心情记录上的 labels 筛选，默认「全部标签」，选项右侧显示该标签的天数）→ 三项指标（记录天数 / 平均心情 / 连续记录）→ 五段占比条 → 五行心情分布（脸谱 + 名称 + 条 + 天数 + 百分比）→ 底部提示「点击某一行，在时间线中筛选该心情」。
- 所选范围没有心情记录时显示虚线框空状态（图标 + 「这个范围内还没有心情记录」+ 「换个范围或标签，或者按 M 记录心情」），两个下拉仍可用。
- 点击某一行 → 打开时间线并只保留该心情的日记（`openTimelineFilteredByMood` / `TimelineView.filterByMood`）。
- 新增 `src/mood-board.ts`（范围解析、标签统计、范围 + 标签过滤、分布 / 平均 / 连续天数）与 `src/mood-faces.ts`（线性 SVG 脸谱，描边跟随心情色）。
- 看板里的表情用线性 SVG 脸谱（仅看板）；心情弹窗、日历图例、时间线 pill 仍用 emoji。

### Changed

- `Dropdown` 选项新增可选 `meta`：菜单行右侧显示附加文字（看板的标签下拉用它显示天数）；选中行显示对勾，其余行显示天数。
- 占比条、五行分布条、脸谱颜色全部读 `settings.moodColors`，改心情颜色后看板跟着变色（与图例、日历色点同一来源）。
- 配色不硬编码：紫色强调用 `--interactive-accent`、选中底用 `--a-tl-accent-soft`；不引入 Noto Sans SC（沿用 Obsidian 界面字体）。
- 日历「上个月 / 下个月」按钮加 `a-tl-cal-prev` / `a-tl-cal-next` 类，测试不再依赖图标按钮下标。
- 版本 0.9.12；`main.js` 196,322 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- 新增 `tests/mood-board.test.ts`（21）；`views.test.ts` 36 → 45（看板 9 条）；`dropdown.test.ts` 9 → 10；`settings.test.ts` 11 → 12；`settings-tab.test.ts` 7 → 8；`styles.test.ts` 7 → 8 → 25 个测试文件 / **324** 用例通过。
- 实机（Obsidian 1.16.2 测试库）：默认展开与位置、14 天 / +0.3 / 7 天、占比条 1 : 1.5 : 0.5 : 2.5 : 1.5、分布条 40/60/20/100/60%、标签下拉展开态与天数、标签筛选（#工作 → 3 天 / -0.7）、范围切换、空状态、颜色联动（自定义 `#a21144`）、折叠 / 展开、点击行筛选时间线。
## [0.9.11] - 2027-01-01

### Changed（近 7 天心情条单格再放宽一点）

- v0.9.10 收到 76px 后实测渲染约 93px，用户反馈仍偏窄 → `.a-tl-trend-day` 最大宽度 `76px → 88px`、左右内边距 `8px → 10px`（内部间距 6px、高度 40px、emoji 28px 不变）。
- 按 content-box 估算渲染宽度约 93px → 110px：比上一版宽约 18px，比 v0.9.8 的 118px 仍略窄，两侧留白不再过多。
- 窄容器（≤420px）的紧凑规则不变。
- 版本 0.9.11；`main.js` 179,908 字节。（按约定：本轮**未打 tag、未发 Release**）
## [0.9.10] - 2027-01-01

### Changed（近 7 天心情条单格收紧两侧留白）

- 上一版把单格放宽到 96px 后，「Sat + emoji」内容居中、两侧留白过多 → `.a-tl-trend-day` 最大宽度 `96px → 76px`、内边距 `5px 9px → 5px 8px`、内部间距 `7px → 6px`。
- 现在单格刚好容纳最宽的星期标签 + emoji 格，内容贴近边框，不再悬在一大片空白中间；高度（40px）与 emoji 尺寸（28px）不变。
- 窄容器（≤420px）的紧凑规则不变。
- 版本 0.9.10；`main.js` 179,908 字节。（按约定：本轮**未打 tag、未发 Release**）
## [0.9.9] - 2027-01-01

### Changed（设置页「新建日记默认 Banner」下拉缩小到自然宽度的 1/3）

- 该下拉原本被最长的选项「随机（每次新建随机一张内置 banner）」撑到约 294px。
- `Dropdown` 新增可选配置 `widthRatio`：触发器宽度 = 自然宽度 × 比例（先量未约束的自然宽度，再按比例定宽，字体 / 缩放变化时比例依然成立；面板隐藏时用 `requestAnimationFrame` 重试）。
- 设置页「新建日记默认 Banner」传 `widthRatio: 1 / 3` → 触发器约 92px。
- 触发器变窄后，**菜单仍按自然宽度展开**（保证长选项可读），并新增视口夹紧：放不下时整体左移，留 8px 边距，不会被设置窗口右边缘裁掉。触发器自身被截断的文字保留 `title` 悬停提示。
- 版本 0.9.9；`main.js` 179,908 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- `dropdown.test.ts` +3（比例定宽且关闭后保持、变窄时菜单保持自然宽度、菜单夹紧在视口内）→ 24 个测试文件 / **290** 用例通过。
## [0.9.8] - 2027-01-01

### Changed（近 7 天心情条单格加宽）

- `.a-tl-trend-day`：最大宽度 `70px → 96px`、最小高度 `34px → 40px`、内边距 `4px 5px → 5px 9px`、内部间距 `5px → 7px`；`.a-tl-trend-days` 间距 `5px → 6px`。
- `.a-tl-trend-dot`（emoji 格）：`24px → 28px`，圆角 `5px → 6px`，字号 `14px → 16px`。
- 只改样式，行为与数据不变；窄容器（≤420px）的紧凑规则保持原样。
- 版本 0.9.8；`main.js` 178,198 字节。（按约定：本轮**未打 tag、未发 Release**）
## [0.9.7] - 2027-01-01

### Fixed（下拉菜单与触发器等宽）

- 下拉菜单原来有自己的最小宽度（160px），比触发器宽，两边对不齐 → 菜单宽度改为**跟随触发器**。
- 触发器宽度改为由「最宽的选项行」撑开：`Dropdown` 内部维护一份隐藏的选项行副本（`.a-tl-dropdown-sizer`，`width: max-content`），控件宽度取它的自然宽度，上限 320px；菜单面板的左右内边距已计入。
- 菜单出现滚动条时行会比触发器窄一点 → 打开后量一次 `scrollWidth - clientWidth`，差多少就把控件加宽多少（关闭时还原）。
- 行内文字不再折行或截断；超长选项保留 `title` 悬停提示。
- 版本 0.9.7；`main.js` 178,198 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- `dropdown.test.ts` +1（隐藏副本含全部选项行；宽度交给 CSS，不写行内测量值）→ 24 个测试文件 / **287** 用例通过。
## [0.9.6] - 2027-01-01

### Changed（全插件下拉框统一成自定义样式 + Banner 图库可折叠）

- **所有选择框 / 下拉框统一**：新增 `src/dropdown.ts` 的 `Dropdown` 组件，替换掉插件里全部原生 `<select>` 与分段按钮。
  - 触发器：白底、`1px` 边框、圆角 `8px`、当前值文字 + 右侧箭头（展开时换成向上箭头、边框变强调色）。
  - 菜单：挂在 `body` 上的浮层面板（不被时间线吸顶栏裁掉），每行「图标 + 文字 + 右侧对勾」，当前项带浅紫底色。
  - 交互：点外部关闭、`Esc` 关闭并把焦点还给触发器、空间不够时自动向上展开、滚动 / 缩放时跟随定位。
  - 替换位置：时间线筛选的「全部标签」「全部封面」；设置页的「界面语言」「每周起始日」「新建日记默认 Banner」「日历心情样式」（后两者原来是分段按钮）。
  - 「开始日期 / 结束日期」输入框补上日历图标，和下拉框同一行视觉对齐。
- **Banner 图库默认折叠**：28 张缩略图收进 `<details>`，标题显示「内置 Banner 图库」+ 数量角标，点一下才展开；展开状态记在 `localStorage`（`a-timeline:settings-banner-gallery-open`）。
- **导入备份不再重建设置页**：选完文件后只原地刷新「当前心情记录」那一行的统计，不再 `display()` 整页重建（也就不会跳回顶部）。
- **导出保持现状**：导出仍走浏览器下载（`<a download>`）。在设置页点「导出 JSON / CSV」会关掉设置窗口 —— 这是 Obsidian 设置窗口收到 `pagehide` 就关闭 Modal 的行为；经确认不改（备选方案「写进库里」不采用）。
- 版本 0.9.6；`main.js` 176,962 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- 新增 `tests/dropdown.test.ts`（4 例：触发器 / 菜单 / 选中对勾 / 外部点击与 Esc 关闭 / 选项替换）；`settings-tab.test.ts` 改为断言 4 个下拉框且页面里没有 `<select>`，+1 图库折叠与状态记忆；`views.test.ts` +1（通过自定义下拉筛选标签与封面）→ 24 个测试文件 / **285** 用例通过。
## [0.9.5] - 2027-01-01

### Fixed（卡片摘要里残留 Markdown 记号）

- 卡片摘要此前只去掉标题 / 强调 / 链接等记号，**任务列表的方括号会被留下**：正文是 `- [ ]` 空待办时，摘要显示成 `今日三件事 [ ] [ ] [ ] 小结` 这样的乱码。
  - `src/note-index.ts` 的 `stripMarkdown()` 现在会：去掉任务列表记号（`- [ ]` / `- [x]`，保留任务文字，**空任务整条消失**）；去掉表格分隔行、表格竖线与水平分割线；去掉 `~~~` 代码块、HTML 注释与脚注引用；有序列表支持 `1.` / `1)`。
  - 新增 `dropLeadingTitleHeading()`：正文第一个标题与笔记标题相同（模板里常见的 `# 2027-01-01`）时不再重复出现在摘要里；`extractExcerpt(body, maxLength, title?)` 传入标题后生效。
  - frontmatter 里手写的 `excerpt` / `summary` 也走一遍 `stripMarkdown`，避免同样的记号漏到卡片上。
- 版本 0.9.5；`main.js` 169,372 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- `note-index.test.ts` +3（任务列表记号、表格 / 分割线、与标题重复的首个标题）→ 23 个测试文件 / **279** 用例通过。
## [0.9.4] - 2027-01-01

### Fixed（心情颜色改完后视图不跟着变、设置页跳回顶部）

- **时间线筛选 chip 的颜色是打开视图那一刻写死的**，改完设置不会重绘 → 新增 `TimelineView.syncMoodColors()`，在每次 `refresh()` 里按 `settings.moodColors` 重新写入 chip 的 `--a-tl-mood-color`。
- **筛选 chip 平时看不出颜色**（只有 hover / 选中才上色），等于少了一处图例 → chip 里加一个色点（`.a-tl-mood-chip-dot`），静默状态也显示当前配置色。
- **近 7 天心情条的颜色太淡**（底色 20% + 细描边）→ 底色提到 30%、描边改 1.5px 实色，整格边框也带上心情色（今天仍用强调色）。
- **改色后图例 / 日历 / 时间线不刷新**：外部改 `data.json`（同步、手改）现在会触发 `Plugin.onExternalSettingsChange()` → 重新读取设置并 `emitDataChange()`，已打开的视图立刻重绘。
- **设置页选完颜色就跳回顶部**：原先每次 `change` 都重跑 `display()` 重建整个面板 → 改成**原地更新**图例 chip、取色器与 hex 文本（`applyMoodColors`），不再重建、不再丢滚动位置。
- 版本 0.9.4；`main.js` 168,584 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- `views.test.ts` +1（改设置后筛选 chip 与日历图例实时变色；`fakePlugin` 补上真实的 `onDataChange` / `emitDataChange`）、`settings-tab.test.ts` +1（改色后复用同一批 DOM 节点、图例与 hex 同步更新）→ 23 个测试文件 / **276** 用例通过。
## [0.9.3] - 2027-01-01

### Added（心情颜色可自定义，来自 issue #1）

- 设置里新增**「心情颜色」**：五级心情各一个取色器（`<input type="color">`）+ 十六进制值显示 + 「恢复默认颜色」按钮。
- **默认配色改为「绿 → 红」**（issue #1 的要求）：很糟 `#2e9d5b`（绿）、不好 `#7cb342`（浅绿）、一般 `#9aa0a6`（灰）、不错 `#e8913a`（橙）、很棒 `#d9534f`（红）——正好是旧配色的反向。
- 受影响的显示统一走一个来源：`settings.moodColors` → `moodColor(score, colors)`；覆盖图例（设置页 + 日历头）、日历色点 / 色条、心情弹窗卡片外框、时间线筛选 chip / 近 7 天趋势点 / 轨道节点 / 卡片心情 pill。
  - `src/mood.ts`：`DEFAULT_MOOD_COLORS`、`normalizeHexColor()`（`#rgb`/`#rrggbb`，非法返回 null）、`normalizeMoodColors()`、`moodColor(score, colors?)`。
  - `src/types.ts` / `src/settings.ts`：`TimelineSettings.moodColors`（默认 = 新调色板；`normalizeSettings` 合并用户值，非法值回落默认）。
  - `src/views/calendar-view.ts`、`src/views/timeline-view.ts`、`src/modals/mood-modal.ts`、`src/settings-tab.ts`：全部改读 `plugin.settings.moodColors`。
  - `src/i18n.ts`：新增 `settings.moodColors` / `moodColorsDesc` / `moodColorsReset` / `moodColorAria`（zh/en，187 词条）；`styles.css` 新增 `.a-tl-mood-colors*` 样式。
- 版本 0.9.3；`main.js` 166,425 字节。（按约定：本轮**未打 tag、未发 Release**）

### Tests

- `mood-store.test.ts` +1（`normalizeHexColor` / `normalizeMoodColors` / `moodColor` 自定义覆盖）、`settings.test.ts` +1（默认调色板 + 非法值回落）、`views.test.ts` +1（配置色驱动轨道节点与日历图例；旧断言 `#2e9d5b` → `#d9534f`）、`settings-tab.test.ts` +1（5 个取色器 + 保存 + 恢复默认）→ 23 个测试文件 / **274** 用例通过。
## [0.9.2] - 2027-01-01

### Added（新建日记「随机 Banner」）

- 设置项「新建日记默认 Banner」新增 **「随机」** 选项（值 `random`）：选它以后，每次新建日记（点日历空格 → 确认创建，或命令「创建或打开今天的日记」）都会从 28 张内置 SVG banner 里随机挑一张，写进笔记的 `banner: a-timeline:<id>`；模板里已经写了 `banner:` 的仍然优先（`withDefaultBanner` 不动它）。
  - `src/builtin-banners.ts`：新增 `RANDOM_BANNER_VALUE = 'random'`、`randomBuiltinBanner(random = Math.random)`（越界/异常 RNG 也安全）、`resolveDefaultBanner(setting, random)`。
  - `src/settings.ts`：`normalizeSettings` 保留 `random` 哨兵（大小写、首尾空白不敏感），其它不认识的 banner 值照旧回落成空串。
  - `src/plugin.ts`：`createDailyNote` 改用 `resolveDefaultBanner(this.settings.defaultBanner)`。
  - `src/settings-tab.ts`：下拉在「无」后面插入选项「随机（每次新建随机一张内置 banner）」。
  - `src/i18n.ts`：新增 `settings.defaultBannerRandom`，更新 `settings.defaultBannerDesc`（zh / en，183 词条）。
- 版本 0.9.2；`main.js` 162,706 字节。

### Tests

- `builtin-banners.test.ts` +3（`randomBuiltinBanner` 的边界值 / 均匀铺满 28 张、`resolveDefaultBanner` 的 random 哨兵）；`settings.test.ts` 补 `random` 归一化断言；`settings-tab.test.ts` +1（下拉第 2 项是 `random`、共 30 个选项、选它保存 `{ defaultBanner: 'random' }`）→ 23 个测试文件 / **270** 用例通过。
## [0.9.1] - 2027-01-01

### Fixed（代码审查发现的 6 个问题）

- **换 `metadataPath` 后心情事件断线**：`reloadMoodStore()` 会 `initMoodStore()` 新建 `MoodStore`，但 `onDataChange` 订阅还挂在旧 store 上 → 之后保存/删除心情界面不刷新。现在把 `this.moods.onChange(...)` 挪进 `initMoodStore()`，`reloadMoodStore()` 只 `load()`（load 自己会 notify）。
- **切换界面语言后时间线半中半英**：`buildLayout()` 只在 `onOpen` 跑；现在 `refresh()` 发现 `renderedLanguage !== plugin.language` 就重建 layout（标题 / 筛选标签 / 占位文字全部换语言，筛选状态保留）。
- **「新建日记默认 Banner」配了模板就失效**：模板整段覆盖了默认内容。新增 `withDefaultBanner(content, banner)`：模板里没有 `banner:` 就补上，已有则不动。
- **同日多篇笔记写错对象**：`syncMoodLabelsToNote` 现在优先写「当前编辑器打开的那篇」（`workspace.getActiveFile()`），找不到再回退 `getByDate(date)[0]`。
- **frontmatter 可能用到旧缓存**：`refreshIndex` / `reindexFile` 不再传 `metadataCache` 的 frontmatter，改用刚读到的 `content` 自己 `parseFrontmatter`（metadataCache 是异步更新的）。
- **只写单数 `tag:` 的笔记**：`syncMoodLabelsToNote` 现在 `tags` / `tag` 都认（新 `tagFieldKey()`），写回同一个字段，不再多造一个 `tags:`。
- 版本 0.9.1；`main.js` 161,535 字节。

### Tests

- `create-note.test.ts` +3（`withDefaultBanner`）、`note-index.test.ts` +1（`tagFieldKey`）、`views.test.ts` +1（切语言重建 layout）→ 23 个测试文件 / **266** 用例通过。

## [0.9.0] - 2026-12-24

### Added（心情标签 ↔ 日记 tags 关联）

- **保存心情时把标签写进当天日记的 `tags` frontmatter**：心情弹窗里选的预设 chips（工作 / 学习 / 运动 / 家庭 / 朋友 / 休息 / 天气 / 旅行）和自定义标签，保存后会作为 Obsidian tags 出现在那篇 md 的「笔记属性 → tags」里。
  - 新增纯函数：`frontmatterTagList()` / `labelsToTags()` / `mergeMoodTags()`（`src/note-index.ts`）—— 保留笔记原有 tags（如 工作日 / 努力 / up），只追加/移除**心情标签**；
  - `setFrontmatterList()`（`src/frontmatter.ts`）把 `tags` 写成 YAML 块列表（原 inline `tags: [a, b]` 也会被规范成块列表）；
  - `ATimelinePlugin.syncMoodLabelsToNote(date, prevLabels, nextLabels)`：改完 `vault.modify` + `reindexFile`，索引里的 tags 立刻刷新；
  - 弹窗保存 / 删除记录都会同步：去掉某个 chip → 该标签也会从笔记 tags 里移除；无关的笔记 tag 不动。
  - 标签含空格会自动转成 `-`（如「读书 打卡」→ `读书-打卡`）以符合 Obsidian tag 规则。
  - 弹窗里加了一行提示：`mood.tagsHint`（i18n 182 词条）。
- 版本 0.9.0；`main.js` 160,815 字节。

### Tests

- `note-index.test.ts` +3（frontmatterTagList / labelsToTags / mergeMoodTags）；`frontmatter.test.ts` +4（setFrontmatterList 各种形态）；`modals.test.ts` 补 `syncMoodLabelsToNote` 断言。
- 23 个测试文件 / **261** 用例通过。

## [0.8.5] - 2026-12-21

### Changed（字体排版对齐 Obsidian 字号体系）

- 之前 57 处字号是随手写的 `0.62em~1.6em`（换算后 9~24px 不等，比 Obsidian UI 的 12/13/15px 还小），看起来又小又乱。现统一改成 Obsidian 自己的排版变量：
  - `0.62–0.72em` → `var(--font-ui-smaller)`（12px）
  - `0.76–0.86em` → `var(--font-ui-small)`（13px，Obsidian UI 标签的默认字号）
  - `0.9–1.05em` → `var(--font-ui-medium)`（15px）
  - `1.15 / 1.25em` → `var(--font-ui-large)`（20px）
  - `1.5em` → `calc(var(--font-ui-large) * 1.1)`，`1.6em` → `calc(var(--font-ui-large) * 1.2)`
- 字重也改成 Obsidian 变量：`500 → var(--font-medium)`、`600 → var(--font-semibold)`、`700 → var(--font-bold)`（28 处）。
- `.a-tl-view` / `.a-tl-modal` 显式 `font-size: var(--font-ui-medium)`（与 body 一致）。
- 近 7 天心情卡片 `max-width` 66 → 70px（13px 的英文星期放得下）。
- 版本 0.8.5（仅 CSS，`main.js` 156,371 字节不变）。

## [0.8.4] - 2026-12-21

### Changed（英文星期改为横向）

- `.a-tl-trend-weekday` 去掉 `writing-mode: vertical-rl` → 英文星期**横着显示**（Mon 不再旋转/竖排）。
- 卡片宽度上限 `max-width: 52px → 66px`，容得下「Wed」+ 表情方块。
- 版本 0.8.4（仅 CSS，`main.js` 156,371 字节不变）。

## [0.8.3] - 2026-12-21

### Changed（近 7 天心情条改用英文星期）

- 「近 7 天心情」的星期标签改为**英文缩写**（Sun / Mon / Tue / Wed / Thu / Fri / Sat）——`renderTrend` 里固定 `weekdayName(point.date, 'en')`，中英文界面都用英文短名（竖排窄标签里更好读）。
- 样式：`.a-tl-trend-weekday` 去掉 `text-orientation: upright`（英文默认旋转 90°），字号 0.78em。
- 测试：`views.test.ts` 断言 7 天标签为 `['Sun','Mon','Tue','Wed','Thu','Fri','Sat']`。
- 版本 0.8.3；`main.js` 156,371 字节。

## [0.8.2] - 2026-12-21

### Changed（近 7 天心情卡片微调）

- 卡片**收窄**：`.a-tl-trend-day` 加 `max-width: 52px`（不再被 flex 拉宽成 90px 大框）、`min-height: 34px`、`padding: 4px 5px`、`gap: 5px`。
- 星期文字**加大**：`.a-tl-trend-weekday` `font-size: 0.62em → 0.8em`、`font-weight: 500`、`letter-spacing: 0.02em`。
- 表情方块 `.a-tl-trend-dot` `border-radius: 5px`、`font-size: 14px`（24×24 不变）。
- 版本 0.8.2（仅 CSS，`main.js` 156,371 字节不变）。

## [0.8.1] - 2026-12-21

### Changed（近 7 天心情条 -> 矩形卡片）

- 时间线顶栏「近 7 天心情」的 7 个格子改成**矩形卡片**（`.a-tl-trend-day`：`flex-direction: row`、1px 边框、圆角 6px、浅色底 `var(--a-tl-surface)`）。
- 卡片内：**左侧**星期文字竖排（`.a-tl-trend-weekday` → `writing-mode: vertical-rl` + `text-orientation: upright`，如「周」「一」上下叠）；**右侧**是表情方块（`.a-tl-trend-dot` 24×24 `border-radius: 6px`；无心情 = 虚线空框，有心情 = 心情色浅底 + 内描边）。
- 今天（`is-today`）仍是主题色描边 + 淡高亮；hover 边框/底色加深。
- 窄容器（`@container (max-width: 420px)`）隐藏竖排星期，只留表情方块，卡片 padding 收紧。
- 版本 0.8.1；`main.js` 不变（纯 CSS 改动，字节数同 0.8.0 = 156,371）。

### Tests

- 纯样式修改：`styles.test.ts` 的括号平衡、按钮高度重置、字体等检查全部通过；23 文件 / **254** 用例保持通过。

## [0.8.0] - 2026-12-21

### Added（内置 SVG banner 从 8 张扩到 28 张）

- 新增 20 张原创 SVG banner（800×400，纯矢量、无文字），与原有 8 张同一套 `svg()` 包装：
  `aurora` 极光、`dusk` 暮色、`desert` 沙漠、`meadow` 草原、`waves` 海浪、`autumn` 秋叶、`winter` 雪原、`rain` 雨夜、`nebula` 星云、`peach` 蜜桃、`lavender` 薰衣草、`canyon` 峡谷、`glacier` 冰川、`mist` 晨雾、`candy` 糖果、`ink` 水墨、`bamboo` 竹林、`cosmos` 星辰、`rainbow` 彩虹、`coral` 珊瑚。
- 均用 `a-timeline:<id>` 引用（不写仓库文件）；i18n 新增 20 组中英名称（181 词条）；新增 `tests/builtin-banners-svg.test.ts` 校验 28 张 SVG 都是合法 XML。
- 版本 0.8.0；`main.js` 156,371 字节。

### Tests

- `builtin-banners.test.ts` 改为断言 **28** 张、id 唯一、每张都有 zh/en 名称；新增 `builtin-banners-svg.test.ts`（jsdom `DOMParser` 校验 XML 合法 + `viewBox`）。
- 23 个测试文件 / **254** 用例通过。

## [0.7.0] - 2026-12-21

### Added（Banner 支持 · 内置 SVG 图库 · 日历缩略图）

- **`banner` frontmatter**：`extractCover` 优先读 `banner`（Banners 插件写法 `banner: "![[assets/x.svg]]"`、URL 或 `a-timeline:<id>`），再回退 `cover`/`image`/`thumbnail`/正文首图；SVG 同样支持。
- **内置 SVG banner 图库**（`src/builtin-banners.ts`）：打包 8 张 SVG —— `sea` / `sunrise` / `mountain` / `forest` / `starry` / `sakura` / `clouds` / `night`。用 `a-timeline:<id>` 引用，`builtinBannerUrl()` 转成 `data:image/svg+xml;charset=utf-8,...` 内联 data URL，**不往仓库写任何图片文件**。
- **`resolveCoverUrl`** 先识别内置引用（`builtinBannerUrl`），再走 http(s) / `metadataCache.getFirstLinkpathDest`。
- **Banner 弹窗**（`src/modals/banner-modal.ts`）：8 张内置图网格（缩略图 + 名称、当前项 `is-selected` + `aria-pressed`）；点选 → `setEntryBanner` 写 frontmatter（`setFrontmatterField` → `vault.modify` → `reindexFile`）；已有内置 banner 时显示「移除 banner」。
- **入口**：命令 `A Timeline: 选择内置 Banner…`；文件列表右键「选择内置 Banner…」（`file-menu`）。
- **日历缩略图**：日历格 `.a-tl-cal-cell.has-cover` 的 `background-image` 来自 `resolveCoverUrl`，banner（含内置 SVG）自动成为右侧日历的缩略图背景（`background-size: cover`）；时间线卡片封面同样生效。
- **设置页「Banner」分组**：`新建日记默认 Banner`（无 + 8 张内置图 → `settings.defaultBanner`，新建日记写入 `banner:`）与内置图库预览（显示 `a-timeline:<id>`）。
- i18n 词条 138 → 161；版本 0.7.0；`main.js` 140,649 字节。

### Tests

- 新增 `builtin-banners.test.ts`（3）、`frontmatter.test.ts`（6）、`banner-modal.test.ts`（3）；`note-index` / `create-note` / `settings` 各 +1（banner 优先、默认 banner 内容、defaultBanner 归一化）。
- 22 个测试文件 / **253** 用例通过；测试库 fixture 加 banner（2026-12-16 `a-timeline:sea`、2026-12-19 `![[assets/cover-sun.svg]]`），verify 23 → **26** PASS。

## [0.6.5] - 2026-12-21

### Fixed（重复打开同一篇日记）

- **现象**：已经打开 `2026-12-21` 的日记标签页后，再点击右侧日历里 21 号（或时间线卡片/「往年今日」/「打开日记」等任何走 `openFile` 的入口），会再开一个相同笔记的新标签页。
- **原因**：`ATimelinePlugin.openFile()` 无条件 `this.app.workspace.getLeaf('tab')` + `leaf.openFile(file)`，从不去看这个文件是否已经打开。
- **修复**：新增纯函数 `findLeafForFile(leaves, path)`（`src/workspace-utils.ts`，按 `leaf.view.file.path` 匹配）；`openFile` 先在 `workspace.getLeavesOfType('markdown')` 里找已打开该文件的 leaf，找到就 `await workspace.revealLeaf(leaf)` 把它带到前台（侧边栏折叠也会展开），找不到才照旧 `getLeaf('tab')` 新开标签。
- 版本 0.6.5；`main.js` 123,881 字节。

### Tests

- 新增 `tests/workspace-utils.test.ts`（3）：命中已打开 leaf、无匹配返回 null、忽略无 file 的 leaf。
- 新增 `tests/plugin-open.test.ts`（2）：已打开时调 `revealLeaf` 且不调 `getLeaf`；未打开时 `getLeaf('tab')` + `openFile`。
- 测试文件 17 → **19**，用例 233 → **238**（`tsc` 0 错误）；测试库 `verify` 23/23 并同步 v0.6.5。

## [0.6.4] - 2026-12-20

### Changed（设置页 UI 优化）

- **每周起始日 / 日历心情样式**：由原生 `<select>` 下拉改为**分段切换控件**（`.a-tl-segmented` / `.a-tl-segment`，当前项 `is-active` + `aria-pressed`）；日历心情样式的两个选项带 `.a-tl-segment-preview.is-dot` / `.is-bar` 小预览。点选后保存并刷新设置页。
- **心情颜色图例**：`.a-tl-legend-chip` 改成胶囊（边框 + 主背景 + 圆角 999px），颜色改为 `--a-tl-mood-color` CSS 变量驱动，圆点 `.a-tl-legend-dot` 10px。
- **导入心情备份**：不再直接暴露浏览器原生的「选择文件 / 未选择文件」控件——`<input type=file>` 隐藏（`.a-tl-import-input { display: none }`），改为带 `upload` 图标的按钮 **「选择备份文件…」**，旁边显示当前选中文件名（`.a-tl-import-file`，默认「未选择文件」）。新 i18n 词条 `settings.importChoose` / `settings.importNoFile`（136 → 138）。
- 版本 0.6.4；`main.js` 123,476 字节。

### Tests

- 新增 `tests/settings-tab.test.ts`（3 用例，jsdom）：两个分段控件渲染与点击保存（`weekStart: 'sunday'` / `moodMarkerStyle: 'bar'`）、5 个图例 chip 带 `--a-tl-mood-color`、导入按钮文案与隐藏的 file input。测试文件 16 → **17**，用例 230 → **233**。
- `tests/stubs/obsidian.ts` 补齐 `PluginSettingTab` / `Setting`（含 dropdown/text/toggle/slider/button 组件桩）。
- 结果：`tsc` 0 错误；`vitest` 17 文件 / 233 用例通过；测试库 `verify` 23/23 并同步 v0.6.4。

## [0.6.3] - 2026-12-20

### Fixed（按 Obsidian 社区目录审核意见修复）

- **Error `obsidianmd/no-static-styles-assignment`**：`src/download.ts:8` 的 `anchor.style.display = 'none'` → 新增 CSS 类 `.a-tl-download-anchor { display: none; }`；同时把全部直接样式赋值改成 Obsidian 推荐 API：
  - `el.style.setProperty('--a-tl-mood-color', …)` → `el.setCssProps({ '--a-tl-mood-color': … })`（mood-modal / calendar-view / timeline-view）
  - `el.style.backgroundColor = …` → `el.setCssStyles({ backgroundColor: … })`（settings-tab / calendar-view / timeline-view）
  - `el.style.backgroundImage = …` → `el.setCssStyles({ backgroundImage: … })`
  - `label.style.removeProperty('--a-tl-label-shift')` → `label.setCssProps({ '--a-tl-label-shift': '' })`
  - 切换后 src 下已无任何 `.style.<prop> = ` 赋值（`grep` 0 命中）。
- **Error `obsidianmd/no-unsupported-api`**：`src/plugin.ts:359/364` 的 `app.workspace.revealLeaf()` 需要 Obsidian ≥ 1.7.2（obsidian.d.ts `@since 1.7.2`），而 `minAppVersion` 是 1.5.0 → **`manifest.json` 的 `minAppVersion` 改为 `1.7.2`**。
- **Warning `obsidianmd/prefer-create-el`**：`src/download.ts:5` 的 `document.createElement('a')` → 改用 Obsidian 的 `createEl('a', { cls: 'a-tl-download-anchor' })`；轨道曲线 SVG 也顺手从 `document.createElementNS` 改成 `rail.createSvg('svg', …)` / `svg.createSvg('path')`。
- 测试垫片 `tests/setup/obsidian-dom.ts` 补了 `setCssProps` / `setCssStyles`（分别落到 `style.setProperty` 与 `Object.assign(style, …)`）。
- 版本 0.6.3；`main.js` 121,900 字节。

### Tests

- `tests/styles.test.ts`：主 UI 类名清单加入 `a-tl-download-anchor`。其余 16 文件 / 230 用例全部通过（`tsc` 0 错误）。
- 测试库 `verify` 23/23 并同步 v0.6.3。

## [0.6.2] - 2026-12-20

### Fixed（间隔/月份胶囊不再把曲线拽回中线）

- 曲线锚点只保留 `.a-tl-rail-node`（加首尾端点），**月份胶囊与「间隔 N 天」不再参与锚定**，曲线因此可以在节点之间顺滑摆动，不会被拉回中轴。
- 胶囊改为**跟随曲线**：`drawRailCurve()` 用新增纯函数 `curvePointAt(points, y)`（Hermite smoothstep：`x = x1 + (x2-x1)·(3t²−2t³)`）求出该高度的曲线 x，按布局中心算出差值写入 `--a-tl-label-shift`；`.a-tl-rail-month-label` / `.a-tl-rail-gap-label` 加 `transform: translateX(var(--a-tl-label-shift, 0px)); transition: transform .2s ease`。
- 重画时先清空 `--a-tl-label-shift` 再量取布局中心，避免位移叠加；窄容器（≤560px）里节点与胶囊的 `transform` 一律禁用。
- 版本 0.6.2；`main.js` 121,971 字节。

### Tests

- `tests/rail-curve.test.ts`：新增 `curvePointAt` 用例（端点/中点 50、25% 处 15.625、超界钳制）→ rail-curve 4 → 5 用例，总数 229 → **230**。
- `tests/styles.test.ts`：断言胶囊 `translateX(var(--a-tl-label-shift, 0px))` 规则存在。
- 结果：`tsc` 0 错误；`vitest` 16 文件 / 230 用例通过；测试库 `verify` 23/23 并同步 v0.6.2。

## [0.6.1] - 2026-12-20

### Fixed（曲线不够光滑 / 节点压到日期文字）

- **曲线不够光滑**：`buildSmoothPath` 原先是 Catmull-Rom（控制点取邻点差分），穿过 ±40px 交替偏移的节点时会出现明显折角。改为**每个锚点竖直切线**的三次 Hermite（smoothstep）：
  `C x1 (y1+dy) x2 (y2-dy) x2 y2`，`dy = max(1, (y2-y1)/3)`，相邻段在节点处 C1 连续 → 柔和的 S 形流动曲线。
- **节点压住日期文字**：节点水平偏移最大 ±40px，而中间轨道列只有 32px，节点偏出去就叠到「2026年12月20日」这类日期文字上。把 `.a-tl-rail-item` 的网格中列从 `32px` 加宽到 `80px`（±40px 偏移后仍有 ~6px 余量），窄容器仍回落 28px 单列。
- 版本 0.6.1；`main.js` 120,917 字节。

### Tests

- `tests/rail-curve.test.ts`：路径用例改为断言语义：`M 10.0 0.0 C 10.0 13.3 30.0 26.7 30.0 40.0 C 30.0 56.7 5.0 73.3 5.0 90.0`、每段末控制点 x 与锚点一致（竖直切线）、2 段 C、无 NaN。
- `tests/styles.test.ts`：断言 `grid-template-columns: minmax(0, 1fr) 80px minmax(0, 1fr)`。
- 结果：`tsc` 0 错误；`vitest` 16 文件 / 229 用例通过；测试库 `verify` 23/23 并同步 v0.6.1。

## [0.6.0] - 2026-12-20

### Added（按字数起伏的曲线时间线）

- 把轨道模式的**直线**换成 SVG 曲线：`.a-tl-timeline-rail` 删掉 `::before` 直线，新增 `<svg class="a-tl-rail-curve">` 覆盖层（`position:absolute; inset:0; z-index:0; pointer-events:none`），`path { fill:none; stroke: var(--a-tl-border); stroke-width:2; stroke-linecap:round }`。
- **节点水平偏移由字数决定**：新增纯函数 `railNodeShift(wordCount, maxWords, side)`（`src/rail-curve.ts`）：`ratio = wordCount / maxWords`，`amplitude = 40 × (0.2 + 0.8 × √ratio)`，右栏为正、左栏为负（`RAIL_CURVE_MAX_SHIFT = 40`）；节点用 `transform: translateX(var(--a-tl-node-shift))` 移动（0.2s 过渡），因此字数越多，曲线在该处越向外鼓。
- **平滑路径**：`buildSmoothPath(points)` 用 Catmull-Rom → 三次贝塞尔，依次穿过「顶部 → 月份胶囊 → 节点 → 间隔胶囊 → … → 底部」；`drawRailCurve()` 用 `getBoundingClientRect()` 量取锚点中心（含已偏移的节点），在 `requestAnimationFrame` 中重画；`ResizeObserver`（观察 contentEl）在窗口/侧栏宽度变化时重绘；`renderRailList()` 每次重渲染后调度。
- 窄容器（`@container (max-width: 560px)`）里 `.a-tl-rail-node { transform: none }`，曲线贴回单列左侧；
- 版本 0.6.0；`main.js` 121,122 字节。

### Tests

- 新增 `tests/rail-curve.test.ts`（4 用例）：偏移随字数单调、左右符号相反、0 字保留最小摆动 8px、封顶 40px、`buildSmoothPath` 端点到点/贝塞尔段数/无 NaN、空与单点输入。测试文件 15 → **16**，用例 225 → **229**。
- `tests/views.test.ts`：轨道用例的条目设定字数 60/20/40/10，断言 `--a-tl-node-shift` 为 `40px` / `-26px`。
- `tests/styles.test.ts`：断言不再有 `.a-tl-timeline-rail::before`、存在 `.a-tl-rail-curve path` 与节点 `translateX(var(--a-tl-node-shift))` 规则。
- 结果：`tsc` 0 错误；`vitest` 16 文件 / 229 用例通过；测试库 `verify` 23/23 并同步 v0.6.0。

## [0.5.1] - 2026-12-20

### Fixed（字体与 Obsidian 系统/界面字体一致）

- `.a-tl-view` 与 `.a-tl-modal` 显式声明 `font-family: var(--font-interface)`，跟随 Obsidian 设置里的「界面字体」；不再依赖继承偶然值。
- 表单控件字体统一：新增 `:where(.a-tl-view, .a-tl-modal) :is(input, select, textarea) { font-family: inherit; font-size: inherit; letter-spacing: normal; text-transform: none; }`（此前输入框/下拉走浏览器默认字体，与界面字体不一致）；`button` 的 `font-family: inherit` 保留。
- 全文件核查：`styles.css` 中 `font-family` 只有两种取值——`var(--font-interface)` 与 `inherit`，无硬编码字体名。
- 版本 0.5.1；`main.js` 117,334 字节（JS 未变）。

### Tests

- `tests/styles.test.ts` 新增用例「uses the Obsidian interface font everywhere instead of a hard-coded family」：收集所有 `font-family` 取值只允许 `var(--font-interface)`/`inherit`，并断言 `.a-tl-view`、`.a-tl-modal` 及各表单控件继承规则存在。styles 6 → 7；总数 224 → **225**。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 225 用例通过；测试库 `verify` 23/23 并同步 v0.5.1。

## [0.5.0] - 2026-12-20

### Changed（时间线轨道改为居中交替布局）

- 用户反馈左对齐轨道 + 通栏卡片「违和、太宽」，改为经典居中时间线：
  - `.a-tl-timeline-rail`：`position: relative; max-width: 900px; margin: 4px auto 0`（在宽内容区里整体居中），连续竖线改由 `.a-tl-timeline-rail::before` 画在 `left: 50%`；去掉 0.4.1 的 `padding-left: 24px`。
  - `.a-tl-rail-item` 三列网格 `minmax(0,1fr) 32px minmax(0,1fr)`：节点列居中（`.a-tl-rail-axis` 第 2 列），卡片按序号交替 `is-right` / `is-left`（每月从右侧重新开始），左侧条目的日期行 `row-reverse` 靠轴对齐；`.a-tl-card--rail` 宽 100% 但只剩半栏，不再通栏。
  - 月份标记和间隔提示改为居中胶囊（`.a-tl-rail-month-label` / `.a-tl-rail-gap-label`，带 `background: var(--background-primary)` 盖住中线），节点在胶囊内。
  - 窄容器兜底：`@container (max-width: 560px)` 回落为单列（轴线在左 14px，卡片全部在右侧、日期行恢复正序）。
- `renderRailItem(entry, today, side)` 增加左右侧参数；`renderRailList` 传 `index % 2 === 0 ? 'is-right' : 'is-left'`。
- 版本 0.5.0；`main.js` 117,334 字节。

### Tests

- `tests/views.test.ts`：轨道用例断言 4 个 `.a-tl-rail-item` 的左右交替（right / left / right，新月份重新从 right 开始）。
- `tests/styles.test.ts`：断言 rail `max-width: 900px`、`::before` 中线在 `left: 50%`、存在 `.a-tl-rail-item.is-left .a-tl-rail-content` 与 `@container (max-width: 560px)`。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 224 用例通过；测试库 `verify` 23/23 并同步 v0.5.0。

## [0.4.1] - 2026-12-20

### Fixed（时间线轨道太贴左边缘）

- 轨道模式的时间轴此前紧贴内容区左边缘（内容 padding 12px + 轨道 28px 列，线心距窗口边约 26px）。给 `.a-tl-timeline-rail` 增加 `padding-left: 24px`，整条时间轴（月份节点、连线、条目节点与日期/卡片）整体右移，距内容左边缘留出呼吸空间（线心约 50px）。
- 版本 0.4.1（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 117,405 字节（JS 未变，仅样式与版本）。

### Tests

- `tests/styles.test.ts`：补充回归断言 `.a-tl-timeline-rail { padding-left: 24px }`。全套 15 文件 / 224 用例通过；`tsc` 0 错误；测试库 `verify` 23/23 通过并同步 v0.4.1。

## [0.4.0] - 2026-12-20

### Added（时间线轨道视图）

- **视图切换**：时间线顶栏右侧新增图标按钮 `.a-tl-mode-btn`（列表模式显示 `git-commit-vertical`「切换到时间线视图」，时间线模式显示 `layout-list`「切换到列表视图」，`aria-label`/`title`/`aria-pressed`），与记录/折叠按钮同为原生风格 `.a-tl-icon-btn`；状态写入 `localStorage['a-timeline:timeline-view-mode']`，重新打开自动恢复；默认仍为列表视图。
- **时间线轨道（轨道模式）**：`renderRailList` / `renderRailItem` 渲染 `.a-tl-timeline-rail`：
  - 左侧 28px 轨道列（`.a-tl-rail-axis` 竖直连线 + 节点圆点 `.a-tl-rail-node`），右侧为日期行（`2026年12月19日 · 周六 · 今天`）+ 复用卡片（`.a-tl-card--rail`，隐藏原日期列，封面/摘要/心情/标签/字数照旧）。
  - 每月分段：`.a-tl-rail-month` 带 `calendar-range` 月节点 + 月份标签 + 篇数徽标。
  - 节点状态：有心情的日期节点用心情色填充（`--a-tl-mood-color`），今天节点带光晕；卡片点击/键盘仍打开笔记。
  - 间隔提示：同月相邻条目日期差 ≥ 2 天时插入 `.a-tl-rail-gap`（小圆点 + 「间隔 N 天」），依赖新增纯函数 `daysBetween(a, b)`（`src/date-utils.ts`）。
  - 搜索、筛选、空状态、统计、分页「加载更多」在轨道模式下同样生效。
- 新 i18n 词条：`timeline.timelineAria`、`timeline.switchToTimeline`、`timeline.switchToList`、`timeline.gapDays`（共 132 → 136）。
- 版本 0.4.0（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 117,405 字节。

### Tests

- `tests/date-utils.test.ts`：新增 `daysBetween` 用例（27 → 28）。
- `tests/views.test.ts`（TimelineView UI 交互，+2 → 32）：切换到轨道模式（`.a-tl-mode-btn` 类/aria/图标状态、`localStorage`、`.a-tl-timeline-rail`、4 个 `.a-tl-rail-item`、2 个月份标签、间隔提示「间隔 3 天」「间隔 4 天」、今天节点 `is-today` + 心情色 `#2e9d5b`、日期行「2026年12月19日」「今天」、卡片点击打开、搜索筛选生效）；从 `localStorage` 恢复轨道模式并切回列表。
- `tests/styles.test.ts`：主 UI 类名新增 rail 相关（`a-tl-timeline-rail` / `a-tl-rail-item` / `a-tl-rail-node` / `a-tl-rail-month` / `a-tl-rail-gap` / `a-tl-card--rail`）及 `.a-tl-card--rail .a-tl-card-date` 规则。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / **224** 用例通过；`node build.mjs` 117,405 字节；测试库 `verify` 23/23 通过并同步 v0.4.0。

## [0.3.4] - 2026-12-20

### Changed（统一顶栏图标按钮样式）

- 时间线顶栏的两个图标按钮（记录今日心情 `smile-plus`、折叠 chevron）此前被单独放大到 `32×32`、svg `18px`；现在**移除这组覆盖**，直接复用日历顶栏「今天」「时间线」按钮的基础 `.a-tl-icon-btn` 样式（`28×28`、svg `16px`、圆角 7px、透明背景、无边框、hover 高亮）→ 两处图标按钮大小/样式完全一致。
- 保留 `.a-tl-tl-actions` 的 flex 居中与 `gap: 2px`（与 `.a-tl-cal-actions` 相同）。
- 版本 0.3.4（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 112,401 字节。

### Tests

- `tests/styles.test.ts`：改为断言基础 `.a-tl-icon-btn` 为 28×28、且不存在 `.a-tl-tl-actions .a-tl-icon-btn` 尺寸覆盖。
- `tests/views.test.ts`：记录按钮断言含 `a-tl-icon-btn` 类。测试总数保持 15 文件 / 221 用例。
- 结果：`tsc` 0 错误；`vitest` 221 通过；`node build.mjs` 112,401 字节；测试库 `verify` 23/23 并通过同步 v0.3.4。

## [0.3.3] - 2026-12-20

### Changed（图标按钮对齐 Obsidian 原生风格）

- **时间线顶栏**：「记录今日心情」不再是带边框的文字按钮，改为**纯图标按钮**（`smile-plus` 图标，`aria-label`/`title` = 记录今日心情），与折叠按钮一起使用 Obsidian 原生 `.clickable-icon` 风格的样式：透明背景、无边框、图标弱化颜色、hover 高亮（`.a-tl-tl-actions .a-tl-icon-btn` 32×32、svg 18px）。
- **日历顶栏**：「今天」「时间线」同样改为纯图标按钮（`calendar-check` / `list`），去掉 `.a-tl-btn-ghost` 的文字与边框；保留 `aria-label`/`title` 提示（「回到今天（日期）」「时间线」）；移除窄容器查询里针对文字按钮的隐藏规则。
- 移除 `.a-tl-primary-btn` 在时间线 header 的使用与相关 CSS（`.a-tl-collapse-btn` 的边框/背景规则也删除，仅保留类名供状态切换与测试）。
- 版本 0.3.3（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 112,401 字节。

### Tests

- `tests/views.test.ts`：时间线记录按钮改用 `.a-tl-record-mood-btn` 并断言为纯图标（textContent 不含文字、aria-label 为「记录今日心情」）；日历「时间线」按钮改用 `.a-tl-open-timeline-btn`；「今天」断言图标类与 aria-label。
- `tests/styles.test.ts`：对齐用例改为断言 `.a-tl-tl-actions .a-tl-icon-btn` 32×32 且 `border: none`；主 UI 类名列表用 `a-tl-icon-btn` 替换 `a-tl-collapse-btn`。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 221 用例通过；`node build.mjs` 112,401 字节；测试库 `verify` 23/23 通过并同步 v0.3.3。

## [0.3.2] - 2026-12-20

### Fixed（时间线顶栏未对齐）

- **现象**：时间线顶栏里左侧「时间线」标题行与右侧「记录今日心情」+ 折叠图标不在同一水平线上；两个按钮高度不一致（记录按钮约 33px、折叠按钮 28px）且顶对齐，底边也参差。
- **修复**：
  - 把统计行 `.a-tl-timeline-summary` 从 `.a-tl-tl-heading` 移出，作为 topbar 下的独立一行；`.a-tl-tl-heading` 只保留标题行，这样 `.a-tl-timeline-header { align-items: center }` 能让标题行与右侧按钮组垂直居中于同一行。
  - `.a-tl-tl-actions { align-items: center }`；记录按钮与折叠按钮统一 `height: 32px; box-sizing: border-box`（折叠按钮 `width: 32px; padding: 0`；记录按钮上下 padding 置 0 由 flex 居中），去掉两者的 `margin-top`。
  - 统计行改为 `margin: 0 0 8px`，header `margin-bottom: 2px`；折叠时新增隐藏 `.a-tl-timeline-summary`。
- 版本 0.3.2（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 112,658 字节。

### Tests

- `tests/views.test.ts`：时间线渲染用例补充断言——`.a-tl-timeline-summary` 不再是 `.a-tl-timeline-header` 的子元素，而是 `.a-tl-tl-topbar` 的直接子元素。
- `tests/styles.test.ts` 新增用例「aligns the timeline title row with equal-height action buttons」：header/actions 均 `align-items: center`、两按钮共用 `height: 32px` 规则、折叠态隐藏统计行。测试总数 220 → **221**（15 文件 / styles 6）。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 221 用例通过；`node build.mjs` 112,658 字节；测试库 `verify` 23/23 通过并同步 v0.3.2。

## [0.3.1] - 2026-12-20

### Changed（时间线折叠状态再收紧）

- 折叠时不再保留标题行：隐藏 `.a-tl-tl-heading`（时间线标题 + 统计）与「记录今日心情」按钮，顶栏只剩一行紧凑条：「筛选已折叠」提示（左侧，新 i18n 词条 `timeline.collapsedHint`，131 → 132 个）+ chevron-down 展开图标（右侧）。
- 折叠状态下顶栏上下 padding 收紧为 4px、header 居中、折叠按钮去掉顶部偏移；展开后恢复原样。折叠偏好仍写入 `localStorage`。
- 版本 0.3.1（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 112,659 字节。

### Tests

- `tests/views.test.ts` 折叠用例补充断言：折叠后出现「筛选已折叠」提示文本（总数 220 不变）。
- `tests/styles.test.ts` 补充断言 `.is-topbar-collapsed .a-tl-tl-heading` 与 `.a-tl-tl-collapsed-hint` 规则。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 220 用例通过；`node build.mjs` 112,659 字节；测试库 `verify` 23/23 通过并同步 v0.3.1。

## [0.3.0] - 2026-12-20

### Added（时间线顶栏可折叠）

- 时间线顶栏右上角新增**折叠图标**（`.a-tl-collapse-btn`，chevron-up / chevron-down 切换，带 `aria-expanded` 与 `aria-label`/`title`：`折叠筛选区` / `展开筛选区`，新 i18n 词条 `timeline.collapse`、`timeline.expand`，共 131 个）。
- 折叠时隐藏「近 7 天心情」趋势条 + 搜索/日期/标签/封面/心情 chips 等筛选区（`.a-tl-tl-collapsible` 包裹，根节点加 `.is-topbar-collapsed` 类），只保留标题、统计（记录数/连续天数）与「记录今日心情」按钮，顶栏变矮，列表获得更多可视空间；再次点击或刷新后恢复。
- 折叠偏好写入 `localStorage`（key: `a-timeline:timeline-topbar-collapsed`），重新打开视图自动恢复；存储不可用时退回内存状态。
- 版本 0.3.0（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 112,258 字节。

### Tests

- `tests/views.test.ts`（TimelineView UI 交互）新增 2 个用例：点击 chevron 折叠/展开、`aria-expanded`/`aria-label` 切换、`localStorage` 写入；预置 `localStorage` 后 `onOpen` 自动恢复折叠态。两处 TimelineView `beforeEach` 增加 `window.localStorage.clear()`。测试总数 218 → **220**（15 文件）。
- `tests/styles.test.ts` 补充断言折叠相关类名与 `.a-tl-timeline-view.is-topbar-collapsed .a-tl-tl-collapsible` 规则。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 220 用例通过；`node build.mjs` 112,258 字节；测试库 `verify` 23/23 通过并同步 v0.3.0。

## [0.2.3] - 2026-12-20

### Fixed（时间线粘性顶栏上方的空白 / 内容穿透）

- **现象**：时间线视图顶部出现一段空白（红框）；向下滚动时，卡片内容会出现在「时间线」标题栏上方，粘性顶栏没有贴住滚动口顶部。
- **根因**：Obsidian 内置规则 `.workspace-leaf-content .view-content { padding: var(--size-4-3) ...; overflow: auto; }` 特异性为 0,2,0，覆盖了我们 0,1,0 的 `.a-tl-view { padding: 10px 12px 28px; }` 与 `.a-tl-timeline-view { padding-top: 0; }`。滚动容器保留了 12px 顶部内边距；sticky 子元素不能越过包含块（content box）上界，于是 `.a-tl-tl-topbar`（`top: 0`）停在滚动口下方 12px：顶部露出空白、滚动内容从它上面透出。
- **修复**：新增同等/更高特异性规则：
  - `.workspace-leaf-content .view-content.a-tl-view { padding: 10px 12px 28px; }`
  - `.workspace-leaf-content .view-content.a-tl-view.a-tl-timeline-view { padding-top: 0; }`
  这样日历视图的内边距也终于按预期生效；时间线顶栏贴住顶部，顶栏的 `margin: 0 -12px` 仍与两侧 12px 内边距对齐。
- 版本 0.2.3（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 重新构建（110,477 字节）。

### Tests

- `tests/styles.test.ts` 新增回归用例「overrides Obsidian view-content padding with matching specificity」：断言存在 `.workspace-leaf-content .view-content.a-tl-view` 规则、时间线规则含 `padding-top: 0`、顶栏仍为 `position: sticky; top: 0`。测试总数 217 → **218**（15 文件）。
- 结果：`tsc` 0 错误；`vitest` 15 文件 / 218 用例通过；`node build.mjs` 110,477 字节；测试库 `verify` 23/23 通过（样式检查扩展了该规则）；同步插件 v0.2.3。

## [0.2.2] - 2026-12-20

### Changed（日历「今天」按钮）

- **更明确的作用反馈**：按钮加 `calendar-check` 图标，并设置 `title` / `aria-label` 为 `回到今天（YYYY年M月D日）`（新增 i18n 词条 `cal.todayTooltip`，共 129 个）。`今天` 按钮的作用是**从其它月份/年份回到当前月份并聚焦今天的日期格**。
- **点击脉冲**：点击后除回到当前月 + 聚焦今天（roving tabindex）外，今天的格子会播放 0.9s 高亮脉冲（`.a-tl-cal-cell.is-today-pulse` + `@keyframes a-tl-today-pulse`），即使已经停留在本月也有可见反馈。
- 窄容器下按钮按既有容器查询只保留图标（`aria-label`/tooltip 仍在）。
- `prefers-reduced-motion: reduce` 同时禁用 `animation`。
- 版本 0.2.2（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 110,477 字节。

### Added

- `tests/views.test.ts`（CalendarView UI 交互）新增用例：从其它月份点「今天」回到 2026-12、今天格子 `is-today` + `is-today-pulse` + `tabindex=0`、`title` 提示正确、900ms 后脉冲类移除。测试总数 216 → 217。

### Changed（本地测试库）

- 新增 `.obsidian/snippets/timeline-folder-icons.css`：为年文件夹（2026/2025/2024）加 `calendar-days` 图标、月文件夹（2026/12、2026/11、2026/10、2025/12、2024/12）加 `calendar` 图标（lucide SVG → base64 mask，随主题/高亮变色），选择器 `.nav-folder-title[data-path="..."] .nav-folder-title-content::before`。
- `.obsidian/appearance.json` 启用 `"enabledCssSnippets": ["timeline-folder-icons"]`；README 增加「年月文件夹图标（CSS snippet）」章节，说明 Obsidian 原生不支持单文件夹图标、可用 CSS snippet 或 Iconize / Icon Folder 插件。
- `scripts/verify-vault.mjs` 新增文件夹图标 snippet 检查，共 **23 项**；同步插件 v0.2.2。

### Tests

- `npx tsc --noEmit`：0 错误；`npx vitest run`：15 文件 / **217** 用例通过；`node build.mjs`：`main.js` 110,477 字节；测试库 `npm run verify`：23/23 通过。

## [0.2.1] - 2026-12-20

### Fixed（UI）

- **按钮内容被折叠/裁剪**：Obsidian 的全局 `button` 规则为所有按钮设置了固定高度 `height: var(--input-height)` 与 `white-space: nowrap`，导致插件里多行自定义按钮（时间线顶部「近 7 天心情」趋势条、心情弹窗五级选项、标签 chips 等）的文字被截断/折叠。修复：`styles.css` 用**零特异性**重置 `:where(.a-tl-view, .a-tl-modal) button { height: auto; min-height: 0; box-shadow: none; text-shadow: none; white-space: normal; line-height: 1.4; text-transform: none; letter-spacing: normal; font-family: inherit; }`，单行胶囊按钮（`.a-tl-btn`、`.a-tl-mood-chip`、`.a-tl-favorite-toggle`、`.a-tl-clear-btn`、`.a-tl-label-chip`、`.a-tl-mood-option-label`）再显式 `white-space: nowrap`。`.a-tl-cal-mood-btn` 的 20×20 尺寸由类规则覆盖，不受影响。
- 版本 0.2.0 → 0.2.1（`manifest.json` / `package.json` / `package-lock.json`）；`main.js` 重新构建（109,769 字节）。

### Added

- `tests/styles.test.ts`（4 用例）：CSS 括号配平；按钮高度重置规则存在且为 `:where(...)` 零特异性；主要 UI 类名存在；`@container` / `prefers-reduced-motion` / `:focus-visible` 兜底保留。

### Changed（本地测试库）

- `D:\dev\obsidian_dev\a-timeline-test-vault` 日记改为**年/月二级文件夹**：`Timeline/Daily/<YYYY>/<MM>/<YYYY-MM-DD>.md`（2026/12:7、2026/11:2、2026/10:2、2025/12:1、2024/12:1）；`ideas.md` 与 `2026-02-30.md` 保留在 `Timeline/Daily` 根目录作为跳过夹具。
- 测试库插件设置 `dateFormat` 改为 `YYYY/MM/YYYY-MM-DD`（`data.json` 与 `scripts/data.default.json`）；新建 2026-12-18 的路径变为 `Timeline/Daily/2026/12/2026-12-18.md`（自动建年/月目录）。
- `scripts/verify-vault.mjs` 升级：递归扫描 + 按 `dateFormat` 解析相对路径 + 年/月结构/篇数检查，共 22 项；测试库同步插件 v0.2.1 并提交（`3be4b29`）。
- 清理手动测试在测试库根目录产生的空笔记 `2026-12-20.md`；纳入 Obsidian 生成的 `appearance.json` / `core-plugins.json`。

### Tests

- `npx tsc --noEmit`：0 错误。
- `npx vitest run`：15 个测试文件 / 216 个用例全部通过（新增 styles 4）。
- `node build.mjs`：`main.js` 109,769 字节。
- 测试库夹具自检：22/22 通过；插件真实逻辑对嵌套年/月目录校验：14/14 通过（索引 13 / 跳过 2、嵌套路径日期解析、frontmatter 优先、筛选、分组、创建路径、模板）。

## [Unreleased]

### Changed（README 换成图标模板，2027-01-01）

- `README.md` 改成常见的「模板化」排版：居中大标题 + 三枚 shields 徽章（version / Obsidian ≥1.7.2 / MIT）+ 锚点导航 + 首图（`width="100%"`）；功能改成 2 列表格（带 emoji）；安装三条列表；使用 5 步每步一行说明 + 定宽图片；「日记笔记约定」收进 `<details>`；底部居中 Star 提示。
- 正文 2.6 KB，没动任何图片素材；内容与上一版一致，只换排版。

### Changed（README 精简 + 联系邮箱，2027-01-01）

- `README.md` 从 ~8 KB 精简到 ~2 KB：删掉大段功能表、长安装分支、常见问题、目录结构、测试库说明等（细节仍留在 `docs/`）；保留首图、5 条功能短句、安装三步、5 步使用（含 GIF / 截图）、笔记约定。
- 新增「联系」一栏：**有想法或者问题可以通过邮箱沟通：2537229297@qq.com**。
- 说明：本轮只做 docs，未改代码、未打 tag / 未发 Release。
### Changed（README 重写 + 使用截图 / GIF，2027-01-01）

- 重写 `README.md`：新增「快速上手」章节（安装之后从哪儿打开 → 日历怎么用 → 记录心情 → 时间线搜索 → 设置），补「常见问题」与设置项说明表。
- 新增 `docs/images/`：`timeline.png`（时间线轨道 + 日历）、`calendar.png`（日历侧栏）、`command-palette.png`（A Timeline 的 5 条命令）、`settings.png`（设置页）、`open-calendar.gif`（功能区图标 → 日历侧栏）、`record-mood.gif`（记心情 → 标签同步到日记 tags）、`search.gif`（搜索筛选 → 清除）。
- GIF 里合成绘制了**鼠标指针 + 点击涟漪**（CUA 走后台输入，真实指针不会动，所以按每个动作的时间点在帧上画）；箭头热区就是点击坐标，涟漪对应该次点击。
- 全部素材来自本地测试库 `a-timeline-test-vault`（Obsidian 1.16.2 + 插件 v0.9.1），用 gdigrab 录屏后 ffmpeg 转 GIF（960 宽 / 10fps）；录制时改动的夹具已 `git checkout` 还原。
- 「本地测试库」一节同步更新：命令改为 `npm run vault:sync` / `npm run vault:verify`，链接 `docs/TEST-VAULT.md`；目录结构补 `tools/vault/`。
### Changed（测试库清理，2027-01-01）

- 清理本地测试库 `a-timeline-test-vault` 里与插件测试**无关的开发脚手架**：删掉 `scripts/`（install-plugin.mjs / verify-vault.mjs / data.default.json）、`package.json`、`README.md`。Obsidian 文件列表里只剩 `Timeline/`（日记 + `timeline-metadata.json`）、`Templates/`、`assets/`、`Outside/`、`.obsidian/`。
- 同步与自检脚本挪进插件仓库 `tools/vault/`（逻辑不变，vault 根目录改为 `../a-timeline-test-vault`，可用 `-- <vault-dir>` 或 `A_TIMELINE_VAULT` 覆盖）；插件仓库 `package.json` 新增 `npm run vault:sync` / `npm run vault:verify`；原测试库 README 归档为 `docs/TEST-VAULT.md` 并改写「更新插件」流程。
- 测试库提交：删除上面三个路径（`npm run vault:verify` 仍 26/26 PASS）。
- 顺手修掉 v0.6.3 那次 UI 测试误输入造成的夹具污染：`Timeline/Daily/2025/12/2025-12-20.md` 正文恢复原句（此前重复插入了 11 行乱码文字，`verify` 检不出但时间线卡片会显示）。

### Added（本地测试库，2026-12-20）

- 在 `D:\dev\obsidian_dev\a-timeline-test-vault` 新建**本地 Obsidian 测试 vault**（独立 git 仓库，仅用于本地开发测试）：
  - `.obsidian/plugins/a-timeline` 预装 v0.2.0 构建产物 + 测试用 `data.json`（`dailyFolder=Timeline/Daily`、`templatePath=Templates/Daily.md`、`metadataPath=Timeline/timeline-metadata.json`）；`community-plugins.json` 预启用插件；`app.json` 设 `safeMode: false`
  - `Timeline/Daily`：13 篇可索引日记（覆盖 frontmatter 日期优先 `2026-12-10.md→12-11`、同日两篇 `2026-12-12`、往年今日 `2025-12-20`/`2024-12-20`、收藏 `favorite`/`star`、封面 wiki 与 markdown 图片、缺日期 `2026-12-18`）+ `ideas.md`/`2026-02-30.md` 跳过夹具 + `Outside/` 目录外反例
  - `Timeline/timeline-metadata.json`：12 条心情记录（五级齐全、连续 3 天 12-18/19/20、有心情无日记的 12-18/12-01）
  - `Templates/Daily.md`、`assets/cover-{sun,forest,ocean,mountain}.svg`
  - `scripts/install-plugin.mjs`（`npm run sync`）、`scripts/verify-vault.mjs`（21 项夹具自检）、`scripts/data.default.json`、`README.md`（测试点与验收清单）
  - 已登记到本机 Obsidian 仓库列表（`obsidian.json` 已备份为 `obsidian.json.bak-20261220`，原有仓库条目未改动）
- **验证**：`node scripts/verify-vault.mjs` 21/21 通过；用插件真实源码模块（esbuild 打包临时脚本）对该 vault 执行 26 项逻辑校验全部通过（索引 13 篇 / 跳过 2 篇、心情 12 条 / 连续 3 天、搜索/筛选/分组/封面/模板展开/创建路径/往年今日）。
- 文档：README 增加「本地测试库」章节；DEVELOPMENT §8 补充测试库流程；TESTING §5 注明手工验收使用该测试库；TEST-REPORT 新增 AT-TR-003 记录。

## [0.2.0] - 2026-12-19

### Added（界面与交互优化）

- **日历视图**：头部月份导航胶囊 + 「今天」「时间线」按钮（图标 + 文字）；月度摘要（`本月 N 篇 · M 天心情`）与五色心情图例；周末底色、今日强调色块、悬停上浮阴影与 focus-visible 焦点环；**完整键盘导航**（方向键移动日期、`PageUp/PageDown` 切月、`Enter/Space` 打开、`M` 记录心情、roving tabindex）；格子 `role="gridcell"` + `aria-label`（日期/今天/篇数/心情）；点击非本月日期改为切换月份；封面色点/色条增加描边，封面格子使用渐变遮罩与白色文字；心情快捷按钮改为图标（`+` / 铅笔）；往年今日改为卡片行（年份胶囊 + 标题 + 摘要 + 箭头，支持键盘打开）；底部键盘提示。
- **时间线视图**：粘性顶栏（标题图标、统计、主按钮「记录今日心情」）；**近 7 天心情趋势条**（可点击某天记录心情、今天高亮）；带搜索图标与清除按钮的搜索框；日期范围/标签/封面控件加字段外壳；心情 chip 悬停描边与选中着色；收藏与清除筛选按钮（清除按钮仅在筛选生效时显示）；带图标的空状态与一键动作（有筛选→清除筛选，无筛选→记录心情）；月份分组标题分隔线与篇数徽标；卡片重排（日期栏竖线、标题/摘要/元信息、右侧封面缩略图）；卡片 hover 上浮阴影与键盘 focus-visible；`role="link"` + `aria-label`。
- **心情弹窗**：标题 + 日期副标题；五级大卡片选项（彩色描边、选中光晕、`aria-pressed`）；8 个预设标签 chips 与输入框双向同步；图标化保存/取消/删除按钮与 footer 分隔线。
- **创建日记弹窗**：日期大标题、提示语、目标路径预览（`file-text` 图标 + `code`）、图标化按钮。
- **设置页**：`setHeading()` 分组标题、顶部简介、心情颜色图例、底部「恢复默认设置」（警告按钮 + Notice，不删除数据）。
- **样式系统**：`.a-tl-view / .a-tl-modal / .a-tl-settings` 共享 CSS 变量（圆角、边框、表面、强调色、阴影）；统一按钮/卡片/焦点/过渡；container query 适配窄侧栏（420px / 300px）；`prefers-reduced-motion` 降级；`color-mix` 着色带 rgba 回退。
- **i18n**：新增 21 个中英文词条（共 128 个）。

### Changed

- `src/views/calendar-view.ts`：重写渲染、键盘导航、月度摘要、图例、aria、非本月点击切月。
- `src/views/timeline-view.ts`：重写布局（粘性顶栏、趋势条、空状态动作、清除按钮显隐、分组计数、卡片结构）。
- `src/modals/mood-modal.ts`、`src/modals/create-note-modal.ts`、`src/settings-tab.ts`：重写。
- `styles.css`：全量重写（约 27.7 KB）。
- 版本号 0.1.0 → 0.2.0（`manifest.json` / `package.json` / `package-lock.json`）；重新构建 `main.js`（109,769 字节）。

### Tests

- 新增 24 个用例：`tests/views.test.ts` 12 → 27（日历 UI 交互 8、时间线 UI 交互 7）；新增 `tests/modals.test.ts` 9 个用例（心情弹窗 7、创建确认弹窗 2）。
- `tests/stubs/obsidian.ts` 的 `Modal` 增加 `contentEl / open / close / onOpen / onClose`。
- 结果：14 个文件 / 212 用例全部通过；`tsc --noEmit` 0 错误；构建成功。

### Docs

- README、DEVELOPMENT、TESTING、TEST-REPORT 同步更新到 v0.2.0。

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

## 开发过程记录（v0.2.0 UI 优化，2026-12-19）

| 时间 | 事项 | 结果 |
| --- | --- | --- |
| 22:02 | 审阅现有视图、弹窗、设置页与样式，列出 UI 优化清单（信息层级、键盘可达性、空状态、响应式、视觉细节） | 确定方案 |
| 22:03 | 重写 `calendar-view.ts`：键盘导航（方向键/PageUp/PageDown/Enter/Space/M）、roving tabindex、月度摘要、图例、aria、非本月点击切月、往年今日卡片 | tsc 通过 |
| 22:03 | 重写 `timeline-view.ts`：粘性顶栏、7 天心情趋势条、搜索清除按钮、清除筛选显隐、空状态动作、分组计数、卡片结构与封面缩略图 | tsc 通过 |
| 22:04 | 重写 `mood-modal.ts`（预设标签 chips、aria-pressed、图标按钮）、`create-note-modal.ts`（路径预览）、`settings-tab.ts`（setHeading、图例、恢复默认） | tsc 通过 |
| 22:04 | 全量重写 `styles.css`：设计变量、统一按钮/卡片、焦点环、容器查询、reduced-motion、color-mix 回退 | 括号配平校验通过 |
| 22:04 | `i18n.ts` 新增 21 个中英文词条（128 个） | 通过 |
| 22:05 | 扩展 Modal 替身；`views.test.ts` 12 → 27；新增 `modals.test.ts`（9 用例） | 14 文件 / 212 用例通过 |
| 22:06 | 版本 0.2.0；`npm run check`（tsc 0 错误 + 212 通过）；`node build.mjs` 生成 `main.js`（109,769 字节） | 通过 |
| 22:07 | 更新 README/DEVELOPMENT/TESTING/TEST-REPORT 并提交 | 完成 |
