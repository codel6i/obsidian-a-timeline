# 测试报告 — A Timeline

> 报告编号：AT-TR-001 · 版本：v0.1.0 · 执行日期：2026-12-19（Asia/Shanghai）
> 相关文档：[TESTING](./TESTING.md) · [CHANGELOG](./CHANGELOG.md) · [DEVELOPMENT](./DEVELOPMENT.md)

## 1. 环境

| 项 | 值 |
| --- | --- |
| 操作系统 | Windows（工作区 `D:\dev\obsidian_dev\a-timeline`） |
| Node.js | v22.22.1 |
| npm | 10.9.4（registry: npmmirror） |
| TypeScript | 5.9.3 |
| Vitest | 3.2.7（jsdom 26.1.0 用于视图测试） |
| esbuild | 0.25.12 |
| obsidian 类型包 | 1.16.0（运行时由 Vitest alias 到 `tests/stubs/obsidian.ts`） |
| yaml | 2.9.1（仅测试 stub 解析 frontmatter 用） |

## 2. 执行结果（最近一次，2026-12-19 21:26）

| 检查项 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | ✅ 0 错误 |
| 单元 + 视图测试 | `npx vitest run` | ✅ 13 个文件 / 188 个用例全部通过（约 1.6s） |
| 构建 | `node build.mjs` | ✅ 产出 `main.js`，91,219 字节 |
| Git | `git commit` | ✅ 4b8a291 `feat: 实现 A Timeline 插件的日历、时间线与心情记录` |

### 2.1 用例统计

| 测试文件 | 用例数 | 结果 |
| --- | ---: | --- |
| tests/date-utils.test.ts | 27 | ✅ |
| tests/calendar-grid.test.ts | 14 | ✅ |
| tests/note-index.test.ts | 36 | ✅ |
| tests/timeline-filters.test.ts | 19 | ✅ |
| tests/mood-store.test.ts | 25 | ✅ |
| tests/mood-stats.test.ts | 14 | ✅ |
| tests/mood-export.test.ts | 9 | ✅ |
| tests/create-note.test.ts | 9 | ✅ |
| tests/settings.test.ts | 9 | ✅ |
| tests/i18n.test.ts | 6 | ✅ |
| tests/paths.test.ts | 6 | ✅ |
| tests/util.test.ts | 2 | ✅ |
| tests/views.test.ts（jsdom） | 12 | ✅ |
| **合计** | **188** | **✅ 188 通过 / 0 失败 / 0 跳过** |

## 3. 首轮执行与缺陷修复记录（2026-12-19）

### 3.1 首轮（12 个文件，174 用例，169 通过 / 5 失败）

| # | 失败用例 | 现象 | 根因 | 修复 | 复测 |
| --- | --- | --- | --- | --- | --- |
| 1 | date-utils > pattern formatting > leaves non-token text untouched | `formatDateByPattern(date, 'Daily [YYYY-MM-DD]')` 得到 `19aily [2026-12-19]` | 简单 token 正则把 `Daily` 的 `D` 当成日期 token；且不支持 `[literal]` | `src/date-utils.ts` 新增 `tokenizePattern`（支持 `[literal]` 转义），用于格式化与解析两处 | ✅ 通过 |
| 2 | date-utils > filename parsing > parses nested date formats | `parseDateFromFileName('2026-12-19', 'YYYY/MM/YYYY-MM-DD')` 得 `null` | 模式含目录段，仅用 basename 匹配不可能命中 | `src/note-index.ts` 增加 `relativePath` 优先匹配；`src/plugin.ts` 组装 `NoteSource` 时传相对路径；`src/paths.ts` 新增 `relativeToFolder`；测试改为相对路径用例 | ✅ 通过 |
| 3 | date-utils > display helpers > labels nearby days relatively | 昨天被标成「明天」 | `relativeDayLabel` 中 `diff = target - today` 方向写反 | 修正符号：-1 昨天、+1 明天（中英文同步） | ✅ 通过 |
| 4 | date-utils > display helpers > handles month boundaries for relative labels | 同上 | 同上 | 同上 | ✅ 通过 |
| 5 | note-index > markdown helpers > counts CJK characters and latin words | `countWords('你好 hello world')` 期望 6 实际 4 | 测试期望值写错（2 个汉字 + 2 个拉丁词 = 4） | 修正测试期望为 4 | ✅ 通过 |

**首轮复测**：12 个文件 / 176 用例全部通过。

### 3.2 第二轮（新增 tests/views.test.ts，12 用例，1 通过 / 11 失败）

| 现象 | 根因 | 修复 | 复测 |
| --- | --- | --- | --- |
| 11 个视图用例报 `ReferenceError: createDiv is not defined` | 视图代码使用 Obsidian 提供的全局 `createDiv` 帮助函数，测试垫片只 patch 了原型方法，没有安装全局函数 | `tests/setup/obsidian-dom.ts` 在 jsdom 环境下安装全局 `createEl/createDiv/createSpan`；`tests/stubs/obsidian.ts` 的 `ItemView` 提供 `contentEl`；原型垫片补 `createSpan` | ✅ 12/12 通过 |

**第二轮复测**：13 个文件 / 188 用例全部通过；`tsc --noEmit` 0 错误；`node build.mjs` 成功。

### 3.3 静态检查中修正的类型问题

| 位置 | 问题 | 修复 |
| --- | --- | --- |
| `src/mood-stats.ts` `averageMood` | `reduce` 初值 `0` 被推断为 `MoodScore`，`number` 不能赋值 | 将 `values` 显式声明为 `number[]` |
| `tests/setup/obsidian-dom.ts` `createDiv` | `this.createEl` 命中 Obsidian 全局类型重载，`unknown` 参数不兼容 | 以局部结构类型断言调用 |
| `src/plugin.ts` | `registerEvent(this.moods.onChange(...))`：`onChange` 返回的是取消订阅函数而非 `EventRef` | 改为直接调用 `this.moods.onChange(...)` |

## 4. 手工验收记录

> 手工验收清单见 [TESTING.md §5](./TESTING.md#5-手工验收清单真实-obsidian-环境)。当前尚未在真实 Obsidian 实例中执行，状态：**待执行（Not Run）**。

| 编号 | 状态 | 备注 |
| --- | --- | --- |
| M1 安装 | ⬜ 待执行 | |
| M2 命令 | ⬜ 待执行 | |
| M3 日历 | ⬜ 待执行 | |
| M4 索引 | ⬜ 待执行 | |
| M5 日期解析 | ⬜ 待执行 | |
| M6 打开/新建 | ⬜ 待执行 | |
| M7 心情 | ⬜ 待执行 | |
| M8 时间线 | ⬜ 待执行 | |
| M9 往年今日 | ⬜ 待执行 | |
| M10 设置 | ⬜ 待执行 | |
| M11 导入导出 | ⬜ 待执行 | |
| M12 封面 | ⬜ 待执行 | |
| M13 移动端/窄窗口 | ⬜ 待执行 | |

## 5. 结论

- 自动化检查全部通过：类型检查 0 错误，188/188 用例通过，构建成功。
- 开发过程中首轮 5 个逻辑缺陷与第二轮 11 个测试环境问题均已修复并复测通过（见 §3）。
- 未覆盖部分（真实 Obsidian 宿主行为、设置页与弹窗 DOM、手机端）已列入手工验收清单，待在真实 vault 中执行后补充记录。
- 未收集代码覆盖率（后续可用 `vitest --coverage` 补充）。

## 6. 后续运行记录模板

```markdown
### 报告编号：AT-TR-00X · 日期：YYYY-MM-DD · 版本：vX.Y.Z

- 环境：Node __ / TypeScript __ / Vitest __ / esbuild __
- `npm run typecheck`：__ 错误
- `npm test`：__ 文件 / __ 用例，__ 通过 / __ 失败（耗时 __）
- `npm run build`：main.js __ 字节
- 新增/修改用例：__
- 失败用例与修复：__
- 手工验收补充：__
```

## 7. 追加执行记录

### 报告编号：AT-TR-002 · 日期：2026-12-19 22:06 · 版本：v0.2.0（UI 优化）

- 环境：同 §1（Node 22.22.1 / TypeScript 5.9.3 / Vitest 3.2.7 / esbuild 0.25.12）。
- `npx tsc --noEmit`：✅ 0 错误
- `npx vitest run`：✅ 14 个文件 / 212 个用例全部通过（约 1.8s）
- `node build.mjs`：✅ `main.js` 109,769 字节（v0.1.0 为 91,219 字节）
- CSS 括号配平检查：✅ 通过

#### 用例变化

| 测试文件 | v0.1.0 | v0.2.0 | 变化 |
| --- | ---: | ---: | --- |
| tests/views.test.ts（jsdom） | 12 | 27 | +15（日历 UI 交互 8、时间线 UI 交互 7） |
| tests/modals.test.ts（jsdom，新增） | 0 | 9 | +9（MoodModal 7、CreateNoteModal 2） |
| 其他 12 个文件 | 176 | 176 | 0 |
| **合计** | **188** | **212** | **+24** |

#### 本轮失败与修复

| 阶段 | 现象 | 处理 | 结果 |
| --- | --- | --- | --- |
| 源码改写后 `tsc --noEmit` | 0 错误 | — | ✅ 通过 |
| 既有 188 用例回归（改写后） | 0 失败 | 保留既有 DOM 类名与文案契约（如 `.a-tl-icon-btn` 仅用于上月/下月按钮） | ✅ 通过 |
| 新增 24 用例（views + modals） | 首轮 0 失败 | 为 `tests/stubs/obsidian.ts` 的 `Modal` 增加 `contentEl / open / close / onOpen / onClose` 后直接通过 | ✅ 通过 |

#### 手工验收

- 手工清单新增 M14（键盘导航）、M15（趋势条）、M16（弹窗预设标签/路径预览/设置恢复默认）；**状态仍为待执行（Not Run）**，需在真实 Obsidian vault 中确认视觉与宿主行为。

## 8. 本地测试库验证（AT-TR-003）

- 日期：2026-12-20 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault` · 插件版本：v0.2.0
- 目的：为插件建立只用于本地开发的 Obsidian 测试 vault，并用插件真实逻辑验证夹具与功能数据链路。

### 8.1 夹具自检（`npm run verify` / `node scripts/verify-vault.mjs`）

结果：✅ **21/21 通过**（0 失败）。覆盖：插件 manifest/main.js/styles.css 存在且内容匹配、`community-plugins.json` 启用、插件设置指向夹具目录、15 个日记文件 → 13 篇索引 + 2 篇跳过（`ideas.md`、`2026-02-30.md`）、`2026-12-12` 同日两篇、frontmatter 日期优先（`2026-12-10.md → 2026-12-11`）、`2026-12-18` 空缺可创建、往年今日 2 条、4 个封面链接可解析、`Outside/` 目录外文件、模板占位符、12 条心情记录（日期合法、score/labels/note 合法、五级齐全、连续 3 天、有心情无日记的 12-18）。

### 8.2 插件真实逻辑校验（esbuild 打包临时脚本，导入 src 模块读取 vault）

结果：✅ **26/26 通过**（0 失败）。摘要：

| 检查组 | 结果 |
| --- | --- |
| 设置归一化、索引 rebuild | 13 indexed / 2 skipped |
| 同日多篇排序、frontmatter 日期优先、跳过文件 | 通过 |
| 标题/摘要/收藏/标签/封面/字数 | 通过（收藏 3、封面 4、封面文件均存在、标签含 work/travel/life） |
| 心情元数据解析、连续天数、分布 | 12 条、连续 3 天、五级分布 `{-2:2,-1:1,0:2,1:4,2:3}` |
| 搜索/筛选 | `work`→3、`#travel`→3、12 月范围→7、心情 2→3、收藏→3、封面 with→4 / without→9、`work`+心情 1→12-19、`火锅`→12-05 |
| 月分组 | 2026-12:7 / 2026-11:2 / 2026-10:2 / 2025-12:1 / 2024-12:1 |
| 往年今日、创建路径、模板展开 | 2025-12-20 & 2024-12-20；`Timeline/Daily/2026-12-18.md` 不存在；`{{date}}`/`{{title}}` 替换为 2026-12-18 |

### 8.3 未执行项

- 未在 Obsidian GUI 中实际打开该测试库（已登记到本机仓库列表并备份 `obsidian.json`）；界面渲染/点击/拖拽等交互仍按 §5 手工清单在测试库中人工确认。
- 测试库已独立 git 管理（commit `47471a8` init + gitattributes），插件产物同步后需重新 `npm run sync`。

## 9. UI 修复与测试库年/月目录（AT-TR-004）

- 日期：2026-12-20 · 版本：v0.2.1 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 9.1 问题

- 测试库实机截图显示：时间线顶部「共 13 条记录 / 连续记录 3 天 + 近 7 天心情」区域（红框）内容被折叠 —— 星期文字被裁剪。根因：Obsidian 全局 `button { height: var(--input-height); white-space: nowrap; }` 限制了我们多行自定义按钮（`.a-tl-trend-day`、`.a-tl-mood-option` 等）的高度。
- 需求：测试库日记目录改为**年文件夹/月文件夹**（`Timeline/Daily/<YYYY>/<MM>/`）。

### 9.2 修复 / 变更

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 按钮高度重置 | `:where(.a-tl-view, .a-tl-modal) button { height: auto; min-height: 0; white-space: normal; box-shadow: none; text-shadow: none; font-family: inherit; line-height: 1.4; text-transform: none; letter-spacing: normal; }`（零特异性，不覆盖单类尺寸） | `styles.css` |
| 单行按钮 nowrap | `.a-tl-btn` / `.a-tl-mood-chip` / `.a-tl-favorite-toggle` / `.a-tl-clear-btn` / `.a-tl-label-chip` / `.a-tl-mood-option-label` | `styles.css` |
| CSS 回归测试 | 新增 `tests/styles.test.ts`（4 用例） | `tests/styles.test.ts` |
| 版本 / 构建 | 0.2.0 → 0.2.1；`main.js` 109,769 字节；同步到测试库 | `manifest.json` / `package.json` / `main.js` |
| 测试库目录 | 笔记迁入 `Timeline/Daily/<YYYY>/<MM>/`（2026/12:7、2026/11:2、2026/10:2、2025/12:1、2024/12:1）；`dateFormat` → `YYYY/MM/YYYY-MM-DD`；新建 12-18 路径 → `Timeline/Daily/2026/12/2026-12-18.md` | 测试库 |
| 夹具自检 | `verify-vault.mjs` 升级为递归扫描 + 相对路径日期解析 + 年/月结构检查，22 项 | 测试库 `scripts/` |
| 清理 | 删除手动测试产生的根目录空文件 `2026-12-20.md` | 测试库 |

### 9.3 执行结果（2026-12-20）

| 检查项 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | ✅ 0 错误 |
| 测试 | `npx vitest run` | ✅ 15 个文件 / 216 个用例通过（新增 styles 4） |
| 构建 | `node build.mjs` | ✅ `main.js` 109,769 字节 |
| 测试库夹具自检 | `cd ../a-timeline-test-vault && npm run verify` | ✅ 22/22 通过 |
| 插件逻辑（嵌套年/月目录） | esbuild 临时脚本导入 `src` 模块读取 vault | ✅ 14/14 通过：索引 13 / 跳过 2；`2026/12/2026-12-20.md`；`2025/12`、`2024/12` 往年今日；`2026-12-10.md→12-11`；收藏 3 / 封面 4；心情 12 / 连续 3；筛选工作=3、#travel=3、心情2=3、收藏=3、封面=4、12月=7、work+心情1=12-19；分组 7/2/2/1/1；创建路径 `Timeline/Daily/2026/12/2026-12-18.md`；模板展开成功 |

### 9.4 待人工确认

- 测试库所在 Obsidian 进程在修复期间处于运行状态：需 `Ctrl+R`（Reload app without saving）或停用/启用 **A Timeline** 以加载 v0.2.1 与新的 `dateFormat` 设置，然后确认趋势条星期文字与心情弹窗选项不再折叠、年/月目录索引正常。

## 10. 「今天」按钮增强与文件夹图标（AT-TR-005）

- 日期：2026-12-20 · 版本：v0.2.2 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 10.1 背景

- 用户提问 1：「今天」按钮有什么用。答：从其它月份/年份**回到当前月份并聚焦今天的日期格**；本轮增强可见反馈（tooltip + 图标 + 今天格子 0.9s 脉冲）。
- 用户提问 2：能否自定义年月文件夹的 icon。答：Obsidian 原生不支持单文件夹图标；测试库用 **CSS snippet** 实现（`.nav-folder-title[data-path="..."] .nav-folder-title-content::before` + lucide SVG mask），也可用社区插件 Iconize / Icon Folder。

### 10.2 变更

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 今天按钮 | 加 `calendar-check` 图标、`title`/`aria-label` = `回到今天（YYYY年M月D日）`、`.a-tl-today-btn` 类 | `src/views/calendar-view.ts`、`src/i18n.ts`（`cal.todayTooltip`） |
| 今天脉冲 | `goToday()` 渲染后给今天格子加 `is-today-pulse`，900ms 后移除；`@keyframes a-tl-today-pulse`；reduced-motion 同时禁用 animation | `src/views/calendar-view.ts`、`styles.css` |
| 测试 | 新增 1 个 CalendarView 用例（今天按钮提示/回月/脉冲/聚焦/定时移除）→ 共 15 文件 / **217** 用例 | `tests/views.test.ts` |
| 文件夹图标 | `.obsidian/snippets/timeline-folder-icons.css`（年：calendar-days；月：calendar），`appearance.json` 启用 `enabledCssSnippets` | 测试库 |
| 测试库校验 | `verify-vault.mjs` 增加 snippet 检查，共 **23 项**；同步插件 v0.2.2 | 测试库 |
| 文档 | CHANGELOG 0.2.2、README、TESTING（M18、计数）、本报告 | 插件仓库 |

### 10.3 执行结果（2026-12-20 10:51）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 217 用例通过 |
| `node build.mjs` | ✅ `main.js` 110,477 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过（新增文件夹图标 snippet 检查） |
| 测试库同步 | ✅ a-timeline v0.2.2 已安装 |

### 10.4 待人工确认

- 在 Obsidian 中 `Ctrl+R` 重载：点「今天」看脉冲与提示；文件浏览器中年/月文件夹显示日历图标（若未显示，检查 设置 → 外观 → CSS 代码片段 → `timeline-folder-icons` 是否启用）。

## 11. 修复时间线粘性顶栏上方空白 / 卡片穿透（AT-TR-006）

- 日期：2026-12-20 · 版本：v0.2.3 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 11.1 现象与根因

- 截图显示：时间线未滚动时，「时间线」标题上方有一段空白（红框）；向下滚动后，卡片内容从顶栏上方透出（红框）。
- 根因：Obsidian `.workspace-leaf-content .view-content { padding: var(--size-4-3) ...; }`（特异性 0,2,0）覆盖插件 `.a-tl-view`（0,1,0）的 padding → 滚动容器保留 12px 顶部内边距；sticky 顶栏不能越过包含块 content box 上界，停在滚动口下方 12px。

### 11.2 修复

| 文件 | 内容 |
| --- | --- |
| `styles.css` | 新增 `.workspace-leaf-content .view-content.a-tl-view { padding: 10px 12px 28px; }` 与 `.workspace-leaf-content .view-content.a-tl-view.a-tl-timeline-view { padding-top: 0; }` |
| `tests/styles.test.ts` | 新增回归用例（+1 → 5，套件总计 218）：规则存在、`padding-top: 0`、顶栏 `position: sticky; top: 0` |
| 测试库 | 同步 v0.2.3；`verify-vault.mjs` 样式检查加入该规则，仍 23/23 通过 |

### 11.3 执行结果（2026-12-20 10:54）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 218 用例通过 |
| `node build.mjs` | ✅ `main.js` 110,477 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 11.4 待人工确认

- Obsidian 中 `Ctrl+R` 重载后：时间线顶部不再有空白；向下滚动时卡片不会出现在顶栏上方（顶栏贴住滚动口、背景不透明）；日历视图左右/上下内边距为 12/10/28。

## 12. 时间线顶栏可折叠（AT-TR-007）

- 日期：2026-12-20 · 版本：v0.3.0 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 12.1 需求

- 在时间线顶部区域（红框：标题 + 统计 + 趋势条 + 搜索/筛选）右侧添加可折叠的 icon，让用户折叠筛选区以腾出更多列表空间。

### 12.2 实现

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 折叠按钮 | `.a-tl-collapse-btn.a-tl-icon-btn`（chevron-up / chevron-down），`aria-expanded`、`aria-label`/`title` = `折叠筛选区` / `展开筛选区` | `src/views/timeline-view.ts`、`src/i18n.ts` |
| 折叠区域 | 趋势条 + 筛选区包进 `.a-tl-tl-collapsible`；折叠时根节点加 `.is-topbar-collapsed`，仅隐藏该区域（标题、统计、记录按钮保留） | `src/views/timeline-view.ts`、`styles.css` |
| 状态记忆 | `localStorage['a-timeline:timeline-topbar-collapsed']`；`onOpen` 自动恢复，存储异常时回退内存 | `src/views/timeline-view.ts` |
| 测试 | views +2（折叠/展开与记忆、恢复）；styles 补充折叠类与规则断言 | `tests/views.test.ts`、`tests/styles.test.ts` |
| 测试库 | 同步 v0.3.0；verify 样式检查加入折叠规则，仍 23/23 | 测试库 |

### 12.3 执行结果（2026-12-20 10:56）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / **220** 用例通过 |
| `node build.mjs` | ✅ `main.js` 112,258 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 12.4 待人工确认

- `Ctrl+R` 重载后：时间线右上角出现 chevron 按钮；点击折叠趋势条与筛选区、再次点击展开；刷新后折叠状态保留。

## 13. 折叠时一并收起标题/统计/记录按钮（AT-TR-008）

- 日期：2026-12-20 · 版本：v0.3.1 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 13.1 背景

- 用户反馈红框（时间线顶栏的标题 + 统计 + 「记录今日心情」+ 折叠图标）：折叠后这部分仍然占着两行，需要折叠时一起收起。

### 13.2 实现

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 折叠态隐藏标题区 | `.is-topbar-collapsed .a-tl-tl-heading`、`.is-topbar-collapsed .a-tl-tl-actions .a-tl-primary-btn { display: none }` | `styles.css` |
| 折叠提示 | header 内新增 `.a-tl-tl-collapsed-hint`（默认隐藏，折叠时显示「筛选已折叠」+ `list-filter` 图标；新词条 `timeline.collapsedHint`） | `src/views/timeline-view.ts`、`src/i18n.ts` |
| 紧凑条 | 折叠时 topbar 上下 padding 4px、header 居中、折叠按钮 margin-top 0 | `styles.css` |
| 测试 | views 折叠用例补提示断言；styles 补 heading/hint 规则断言 | `tests/` |
| 测试库 | 同步 v0.3.1；verify 样式检查扩展，仍 23/23 | 测试库 |

### 13.3 执行结果（2026-12-20 10:59）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 220 用例通过 |
| `node build.mjs` | ✅ `main.js` 112,659 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 13.4 待人工确认

- `Ctrl+R` 重载后：点折叠 → 只显示「筛选已折叠」+ 向下箭头的一行；再点展开恢复完整顶栏。

## 14. 修复时间线顶栏标题与按钮不齐（AT-TR-009）

- 日期：2026-12-20 · 版本：v0.3.2 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 14.1 现象与测量

- 截图红框：左侧「时间线」标题行与右侧「记录今日心情」+ 折叠按钮不在同一水平中心（标题文字 y≈115–138，center≈127；按钮内容 y≈127–142，center≈134.5）。
- 两个按钮高度不一致：记录按钮约 33–36px，折叠按钮 28px（icon-btn），`align-items: flex-start` 顶对齐导致底边参差。

### 14.2 修复

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 标题行与按钮同行居中 | `.a-tl-timeline-summary` 移出 `.a-tl-tl-heading` 成独立行；`.a-tl-timeline-header { align-items: center; margin-bottom: 2px }`；`.a-tl-tl-actions { align-items: center }` | `src/views/timeline-view.ts`、`styles.css` |
| 按钮等高 | 记录按钮与折叠按钮共用 `height: 32px; box-sizing: border-box; margin-top: 0`；折叠按钮 `width: 32px; padding: 0`；记录按钮上下 padding 0 | `styles.css` |
| 统计行布局 | `.a-tl-timeline-summary { margin: 0 0 8px }`；折叠态隐藏 `.a-tl-timeline-summary` | `styles.css` |
| 回归测试 | views 断言 summary 不在 header 内而在 topbar 下；styles 新增对齐用例（221 通过） | `tests/` |
| 测试库 | 同步 v0.3.2；verify 23/23 | 测试库 |

### 14.3 执行结果（2026-12-20 11:02）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / **221** 用例通过 |
| `node build.mjs` | ✅ `main.js` 112,658 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 14.4 待人工确认

- `Ctrl+R` 重载后：标题「时间线」与右侧两按钮垂直居中对齐、两按钮同高；统计行在下方单独一行；折叠/展开仍正常。

## 15. 按钮改回 Obsidian 原生风格纯图标（AT-TR-010）

- 日期：2026-12-20 · 版本：v0.3.3 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 15.1 背景

- 用户指出：参考 Obsidian 原生图标（左上角折叠/新建/搜索/书签等均是无边框纯图标），不要自创带边框的文字按钮；「记录今日心情」这类操作直接用 icon 即可，不要黑边框。

### 15.2 改动

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 时间线「记录今日心情」 | 去掉文字与 `.a-tl-btn-primary`，改为 `a-tl-icon-btn a-tl-record-mood-btn` + `smile-plus` 图标，aria-label/title = 记录今日心情 | `src/views/timeline-view.ts` |
| 时间线折叠按钮 | 删除边框/背景规则，与记录按钮共用 `.a-tl-tl-actions .a-tl-icon-btn` 32×32、svg 18px、透明背景、hover 高亮 | `styles.css` |
| 日历「今天」「时间线」 | 改为纯图标按钮（`calendar-check` / `list`，`.a-tl-today-btn` / `.a-tl-open-timeline-btn`），保留 aria-label/title；删除文字按钮样式与窄容器隐藏规则 | `src/views/calendar-view.ts`、`styles.css` |
| 测试 | views 断言纯图标（无 textContent、有 aria-label）与类名；styles 断言 `.a-tl-tl-actions .a-tl-icon-btn` 32×32 + border:none | `tests/` |
| 测试库 | 同步 v0.3.3；verify 23/23 | 测试库 |

### 15.3 执行结果（2026-12-20 11:06）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 221 用例通过 |
| `node build.mjs` | ✅ `main.js` 112,401 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 15.4 待人工确认

- `Ctrl+R` 重载后：时间线右上角为两个无边框图标（🙂+ / chevron），hover 高亮、tooltip 显示「记录今日心情」「折叠筛选区」；日历右上角「今天」「时间线」也变为无边框图标。

## 16. 时间线顶栏图标按钮与日历图标按钮统一（AT-TR-011）

- 日期：2026-12-20 · 版本：v0.3.4 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 16.1 背景

- 用户截图对比：左侧红框（时间线顶栏「记录今日心情」+ 折叠图标）比右侧红框（日历顶栏「今天」+「时间线」图标）更大（截图实测约 40px vs 35px 物理像素，对应 CSS 32px vs 28px），要求按右边的修改。

### 16.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 去掉时间线图标放大 | 删除 `.a-tl-tl-actions .a-tl-icon-btn` 的 `width/height: 32px`、svg `18px` 及重复的 hover/color 规则，复用基础 `.a-tl-icon-btn`（28×28、svg 16px、圆角 7px） | `styles.css` |
| 保留分组 | `.a-tl-tl-actions { display:flex; flex:0 0 auto; align-items:center; gap:2px }` | `styles.css` |
| 测试 | styles 断言基础 28×28 且无 tl-actions 覆盖；views 记录按钮断言 `a-tl-icon-btn` 类 | `tests/` |
| 测试库 | 同步 v0.3.4；verify 23/23 | 测试库 |

### 16.3 执行结果（2026-12-20 11:21）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 221 用例通过 |
| `node build.mjs` | ✅ `main.js` 112,401 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 16.4 待人工确认

- `Ctrl+R` 重载后：时间线右上角两个图标与日历右上角两个图标大小一致（28px 按钮 / 16px 图标）、hover 效果一致。

## 17. 时间线轨道视图（AT-TR-012）

- 日期：2026-12-20 · 版本：v0.4.0 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 17.1 需求

- 用户确认「时间线形态 按照你的说法来实现」：在时间线页新增可切换的**真正时间线轨道**视图（竖直时间轴 + 节点 + 月份标记 + 间隔提示），默认仍为列表，状态记忆。

### 17.2 实现

| 项 | 内容 | 文件 |
| --- | --- | --- |
| `daysBetween` | 两个 ISO 日期之间的绝对天数（UTC 计算） | `src/date-utils.ts` |
| 视图模式 | `viewMode: 'list' \| 'timeline'`；`localStorage['a-timeline:timeline-view-mode']`；`setViewMode/applyModeState`；`.a-tl-mode-btn`（`git-commit-vertical` ⇄ `layout-list`，aria-label/aria-pressed） | `src/views/timeline-view.ts` |
| 轨道渲染 | `renderRailList`：`.a-tl-timeline-rail` → `.a-tl-rail-group`（月节点 `.a-tl-rail-month` + 标签 + 篇数）→ `.a-tl-rail-item`（`.a-tl-rail-axis` 连线 + `.a-tl-rail-node` 节点；`.a-tl-rail-head` 日期行；`.a-tl-card--rail` 卡片）→ 间隔 ≥2 天插入 `.a-tl-rail-gap`（「间隔 N 天」） | `src/views/timeline-view.ts`、`styles.css` |
| i18n | `timeline.timelineAria`、`switchToTimeline`、`switchToList`、`gapDays`（132 → 136） | `src/i18n.ts` |
| 测试 | date-utils +1（`daysBetween`）；views +2（轨道切换/结构/间隔/节点/筛选/点击、恢复与切回列表）；styles rail 类名与 `.a-tl-card--rail .a-tl-card-date` | `tests/` |
| 测试库 | 同步 v0.4.0；verify 样式检查加入 rail 规则，仍 23/23 | 测试库 |

### 17.3 执行结果（2026-12-20 11:25）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / **224** 用例通过 |
| `node build.mjs` | ✅ `main.js` 117,405 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 17.4 待人工确认

- `Ctrl+R` 重载后：时间线右上角出现第三个图标（竖轴图标），点击切到轨道模式：查看竖线、月份分段、节点（12-20 心情色、12-19 今天高亮）、间隔提示、卡片点击；再点切回列表；刷新后模式保留。

## 18. 时间线轨道右移（AT-TR-013）

- 日期：2026-12-20 · 版本：v0.4.1 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 18.1 现象

- 用户反馈：轨道模式的时间线太贴近左边缘（内容区 12px padding 后紧接 28px 轨道列，线心距窗口左边缘约 26px）。

### 18.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 轨道缩进 | `.a-tl-timeline-rail { padding-left: 24px; }`（保留 `margin-top: 4px`） | `styles.css` |
| 回归测试 | styles 断言 rail 规则包含 `padding-left: 24px` | `tests/styles.test.ts` |
| 测试库 | 同步 v0.4.1；verify 23/23 | 测试库 |

### 18.3 执行结果（2026-12-20 11:27）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 224 用例通过 |
| `node build.mjs` | ✅ `main.js` 117,405 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 18.4 待人工确认

- `Ctrl+R` 重载后观察轨道模式：轴线、月份节点、日期与卡片整体右移，距离左边缘不再贴边。

## 19. 时间线轨道改为居中交替（AT-TR-014）

- 日期：2026-12-20 · 版本：v0.5.0 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 19.1 背景

- 用户反馈：左对齐竖轴 + 通栏卡片「违和、太宽」，建议把时间线放中间。

### 19.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 轨道容器 | `max-width: 900px; margin: 4px auto 0; position: relative`；中线 `.a-tl-timeline-rail::before { left: 50% }`；去掉 `padding-left: 24px` | `styles.css` |
| 交替布局 | `.a-tl-rail-item` 改三列网格 `minmax(0,1fr) 32px minmax(0,1fr)`；节点列居中；`is-left` / `is-right` 交替（按月重置）；`.a-tl-rail-item.is-left .a-tl-rail-head { flex-direction: row-reverse }` | `src/views/timeline-view.ts`、`styles.css` |
| 居中胶囊 | 月份标签 `.a-tl-rail-month-label` 与间隔 `.a-tl-rail-gap-label` 居中，带背景遮住中线；节点/圆点并入胶囊 | `src/views/timeline-view.ts`、`styles.css` |
| 窄容器 | `@container (max-width: 560px)` 回落单列（轴线 left 14px、卡片在右、日期行恢复正序） | `styles.css` |
| 测试 | views 断言左右交替；styles 断言居中/中线/交替/容器查询 | `tests/` |
| 测试库 | 同步 v0.5.0；verify 23/23 | 测试库 |

### 19.3 执行结果（2026-12-20 11:31）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / 224 用例通过 |
| `node build.mjs` | ✅ `main.js` 117,334 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 19.4 待人工确认

- `Ctrl+R` 重载后看轨道模式：竖轴居中、卡片左右交替、卡片宽度为半栏（最大 900px 居中）；月份胶囊与「间隔 N 天」在轴中间；把面板拉窄到 ≤560px 会回落单列。

## 20. 字体统一为 Obsidian 界面字体（AT-TR-015）

- 日期：2026-12-20 · 版本：v0.5.1 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 20.1 背景

- 用户要求插件字体与软件系统/界面字体一致，能被主体插件应用。核查：Obsidian body 用 `font-family: var(--font-interface)`；我们的视图片段没有 `font-family` 覆盖（继承应生效），但 `input`/`select`/`textarea` 没有继承声明（Obsidian 全局只给 `select` 设了字体，文本输入走浏览器默认字体），且未显式绑定 `--font-interface`。

### 20.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 视图/弹窗绑定界面字体 | `.a-tl-view`、`.a-tl-modal` 加 `font-family: var(--font-interface)` | `styles.css` |
| 表单控件继承 | `:where(.a-tl-view, .a-tl-modal) :is(input, select, textarea) { font-family: inherit; font-size: inherit; letter-spacing: normal; text-transform: none; }` | `styles.css` |
| 字体取值核查 | 全部 `font-family` 只有 `var(--font-interface)` / `inherit`，无硬编码字体 | `styles.css` |
| 测试 | styles 新增字体用例（fonts 取值白名单、视图/弹窗绑定、控件继承）→ 7 用例，总数 225 | `tests/styles.test.ts` |
| 测试库 | 同步 v0.5.1；verify 23/23 | 测试库 |

### 20.3 执行结果（2026-12-20 11:35）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 15 文件 / **225** 用例通过 |
| `node build.mjs` | ✅ `main.js` 117,334 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 20.4 待人工确认

- `Ctrl+R` 重载后，在 Obsidian 设置→外观→字体里换界面字体，插件视图、弹窗、搜索框、日期输入的字体会跟着变。

## 21. 按字数起伏的曲线时间线（AT-TR-016）

- 日期：2026-12-20 · 版本：v0.6.0 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 21.1 需求

- 用户：时间线不要直线，要按每篇日记字数多少设计成曲线。

### 21.2 实现

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 节点偏移 | `railNodeShift(wordCount, maxWords, side)`：`40 × (0.2 + 0.8 × √(words/maxWords))`，右正左负，封顶 `RAIL_CURVE_MAX_SHIFT = 40` | `src/rail-curve.ts` |
| 平滑曲线 | `buildSmoothPath(points)` Catmull-Rom → cubic Bezier | `src/rail-curve.ts` |
| 绘制 | `scheduleRailCurve()`（rAF）+ `drawRailCurve()`（getBoundingClientRect 量锚点、插 `<svg class="a-tl-rail-curve"><path>`）；`ResizeObserver` 重绘 | `src/views/timeline-view.ts` |
| 样式 | 删除 `.a-tl-timeline-rail::before` 直线；`.a-tl-rail-curve` 绝对定位 z-index 0；`.a-tl-rail-node { transform: translateX(var(--a-tl-node-shift, 0px)); transition: transform .2s }`；`.a-tl-rail-item { position:relative; z-index:1 }`；窄容器 `transform:none` | `styles.css` |
| 测试 | 新增 `tests/rail-curve.test.ts`（4）；views 轨道用例设定字数并断言节点偏移 `40px`/`-26px`；styles 断言曲线/偏移规则、无 `::before` | `tests/` |
| 测试库 | 同步 v0.6.0；verify 样式检查加入 `.a-tl-rail-curve`，23/23 | 测试库 |

### 21.3 执行结果（2026-12-20 11:38）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 16 文件 / **229** 用例通过 |
| `node build.mjs` | ✅ `main.js` 121,122 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 21.4 待人工确认

- `Ctrl+R` 重载后切轨道模式：曲线应随着字数多的条目（如 12-20 的 59 字、12-19 的 65 字）向外鼓，字数少的（20 字左右）贴近中线；拉伸窗口宽度/侧栏后曲线自动重画。

## 22. 曲线光滑化 + 节点不再压字（AT-TR-017）

- 日期：2026-12-20 · 版本：v0.6.1 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 22.1 现象（用户截图红框）

- 曲线在节点处有折角/拐点，不光滑。
- 节点向右/左偏移后压住了日期行文字（如「2026年12月20日」「2026年12月19日」「间隔 3 天」被截断）。

### 22.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 光滑路径 | `buildSmoothPath` 改三次 Hermite（锚点竖直切线）：`C x1 (y1+dy) x2 (y2-dy) x2 y2`，`dy = max(1,(y2-y1)/3)` → C1 连续 S 曲线 | `src/rail-curve.ts` |
| 中列加宽 | `.a-tl-rail-item { grid-template-columns: minmax(0,1fr) 80px minmax(0,1fr) }`（±40px 偏移后仍有 ~6px 余量） | `styles.css` |
| 测试 | rail-curve 断言精确路径 + 竖直切线 + 2 段 C；styles 断言 80px 中列 | `tests/` |
| 测试库 | 同步 v0.6.1；verify 23/23 | 测试库 |

### 22.3 执行结果（2026-12-20 11:43）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 16 文件 / 229 用例通过 |
| `node build.mjs` | ✅ `main.js` 120,917 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 22.4 待人工确认

- `Ctrl+R` 重载后：曲线应为柔和的 S 形（节点处竖直、无折角），节点与日期文字不再重叠。

## 23. 月份/间隔胶囊跟随曲线（AT-TR-018）

- 日期：2026-12-20 · 版本：v0.6.2 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 23.1 现象（用户截图红框）

- 「间隔 3 天」「间隔 4 天」两个胶囊在轴心当锚点，把曲线每次拽回中心，造成局部拐弯不自然。用户：不要被它们影响，胶囊位置也可以适当偏移。

### 23.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 曲线锚点 | `drawRailCurve()` 只用 `.a-tl-rail-node`（+首尾端点）作锚点，胶囊不参与 | `src/views/timeline-view.ts` |
| 胶囊跟随 | 新增 `curvePointAt(points, y)`（smoothstep `x1+(x2−x1)(3t²−2t³)`）；重画时清空 `--a-tl-label-shift` → 量布局中心 → 写入差值 | `src/rail-curve.ts`、`src/views/timeline-view.ts` |
| 样式 | `.a-tl-rail-month-label` / `.a-tl-rail-gap-label` 加 `transform: translateX(var(--a-tl-label-shift, 0px)); transition: transform .2s ease`；窄容器禁用 | `styles.css` |
| 测试 | rail-curve 新增 `curvePointAt` 用例（+1 → 5）；styles 断言 label shift 规则 | `tests/` |
| 测试库 | 同步 v0.6.2；verify 23/23 | 测试库 |

### 23.3 执行结果（2026-12-20 11:46）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 16 文件 / **230** 用例通过 |
| `node build.mjs` | ✅ `main.js` 121,971 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 23.4 待人工确认

- `Ctrl+R` 重载后：曲线在节点之间应连贯摆动；「间隔 N 天」和月份胶囊会偏到曲线所在位置，不再拽直曲线。

## 24. 按社区目录审核意见修复（AT-TR-019）

- 日期：2026-12-20 · 版本：v0.6.3 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 24.1 审核反馈（community.obsidian.md → A Timeline → Reviews → Source code）

| 级别 | 规则 | 位置 | 说明 |
| --- | --- | --- | --- |
| Error | `obsidianmd/no-static-styles-assignment` | `src/download.ts:8` | 直接写 `anchor.style.display = 'none'` |
| Error | `obsidianmd/no-unsupported-api` | `src/plugin.ts:359,364` | `workspace.revealLeaf()` @since 1.7.2 > minAppVersion 1.5.0 |
| Warning | `obsidianmd/prefer-create-el` | `src/download.ts:5` | 用 `document.createElement` 而不是 `createEl` |

### 24.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 下载锚点 | `createEl('a', { cls: 'a-tl-download-anchor' })` + CSS `.a-tl-download-anchor { display: none; }` | `src/download.ts`、`styles.css` |
| 全部直写样式 | `style.setProperty` → `setCssProps`；`style.backgroundColor/backgroundImage =` → `setCssStyles`；`style.removeProperty` → `setCssProps({ ...: '' })`（共 15 处，src 下 0 处直写） | `src/modals/mood-modal.ts`、`src/settings-tab.ts`、`src/views/calendar-view.ts`、`src/views/timeline-view.ts` |
| SVG 创建 | `document.createElementNS` → `rail.createSvg('svg', …)` / `svg.createSvg('path')` | `src/views/timeline-view.ts` |
| minAppVersion | `1.5.0` → `1.7.2`（revealLeaf @since 1.7.2） | `manifest.json` |
| 测试垫片 | `setCssProps` / `setCssStyles` 补进 jsdom 原型 | `tests/setup/obsidian-dom.ts` |
| 测试 | styles 主 UI 类名加 `a-tl-download-anchor` | `tests/styles.test.ts` |
| 测试库 | 同步 v0.6.3；verify 23/23 | 测试库 |

### 24.3 执行结果（2026-12-20 12:25）

| 检查项 | 结果 |
| --- | --- |
| `grep` 直写样式 / `document.createElement` | ✅ 0 命中 |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 16 文件 / 230 用例通过 |
| `node build.mjs` | ✅ `main.js` 121,900 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 24.4 待人工确认

- 升版本 0.6.3 后已在 GitHub 打 tag/Release，回到 community.obsidian.md 的 entry 页面点「Check for new releases」重新触发审核。

## 25. 设置页 UI 优化（AT-TR-020）

- 日期：2026-12-20 · 版本：v0.6.4 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 25.1 背景

- 用户截图红框标出设置页 4 处：
  1. 「每周起始日」原生下拉（周一/周日）
  2. 「日历心情样式」原生下拉（色点/色条）
  3. 「心情颜色图例」5 色图例
  4. 「导入心情备份」浏览器原生「选择文件 / 未选择任何文件」控件

- 另确认：`D:\AME\日记` 里笔记没有按年月拆文件夹**不是插件 bug**——是安装时按该库原有平铺结构把 `dateFormat` 设成了 `YYYY-MM-DD`（插件用同一项设置既解析日期也决定新建笔记路径）。改为 `YYYY/MM/YYYY-MM-DD` 并把 3 篇笔记移进 `Calendar/Daily/2026/12/` 即可；设置界面要 Ctrl+R 重载后才显示新值。

### 25.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 分段控件 | 新增 `segmented(...)` 助手（`.a-tl-segmented` + `.a-tl-segment`，`is-active`/`aria-pressed`，点击保存并 `display()`）；「每周起始日」「日历心情样式」改用分段控件；心情样式带 `.a-tl-segment-preview.is-dot/.is-bar` | `src/settings-tab.ts`、`styles.css` |
| 图例 | `.a-tl-legend-chip` 胶囊样式 + `--a-tl-mood-color` 变量 + `.a-tl-legend-dot` 10px | `src/settings-tab.ts`、`styles.css` |
| 导入 | `<input type=file>` 隐藏，新增「选择备份文件…」按钮（`upload` 图标）与 `.a-tl-import-file` 文件名状态；新 i18n `settings.importChoose` / `settings.importNoFile` | `src/settings-tab.ts`、`src/i18n.ts`、`styles.css` |
| 测试 | 新增 `tests/settings-tab.test.ts`（3）；obsidian 桩补 `PluginSettingTab`/`Setting` 全套组件 | `tests/` |
| 测试库 | 同步 v0.6.4；verify 23/23 | 测试库 |

### 25.3 执行结果（2026-12-20 12:44）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 17 文件 / **233** 用例通过 |
| `node build.mjs` | ✅ `main.js` 123,476 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 25.4 待人工确认

- 真库 `D:\AME\日记` 已覆盖安装 v0.6.4（只换 main.js/manifest/styles，保留 data.json）；Ctrl+R 后看设置页 4 处是否已优化，且「日期格式」显示为 `YYYY/MM/YYYY-MM-DD`。

## 26. 修复重复打开同一篇日记（AT-TR-021）

- 日期：2026-12-21 · 版本：v0.6.5 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 26.1 现象与原因

- 用户：已打开 `2026-12-21` 的笔记标签，点右侧日历的 21 号又新开一个相同文件的标签。
- 原因：`ATimelinePlugin.openFile` 无条件 `workspace.getLeaf('tab')` + `leaf.openFile`，不检查该文件是否已打开。

### 26.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 纯函数 | `findLeafForFile(leaves, path)` 按 `leaf.view.file.path` 找已打开 leaf | `src/workspace-utils.ts` |
| openFile | 先 `getLeavesOfType('markdown')` 查找；命中 → `await workspace.revealLeaf(leaf)`；未命中 → `getLeaf('tab')` + `openFile` | `src/plugin.ts` |
| 测试 | 新增 `workspace-utils.test.ts`（3）与 `plugin-open.test.ts`（2） | `tests/` |
| 测试库 | 同步 v0.6.5；verify 23/23 | 测试库 |

### 26.3 执行结果（2026-12-21 19:44）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 19 文件 / **238** 用例通过 |
| `node build.mjs` | ✅ `main.js` 123,881 字节 |
| 测试库 `npm run verify` | ✅ 23/23 通过 |

### 26.4 待人工确认

- 真库 `D:\AME\日记` 覆盖安装 v0.6.5，Ctrl+R 后按「先开 2026-12-21 → 再点日历 21 号」验证不再重复开标签；点未打开日期仍新开标签。

## 27. Banner 支持 + 内置 SVG 图库 + 日历缩略图（AT-TR-022）

- 日期：2026-12-21 · 版本：v0.7.0 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 27.1 需求

- 能显示 `banner`（含 SVG）→ 日历右栏用**缩略图**展示；
- 插件**内置一批 SVG**（不写进仓库文件夹）；
- 用起来方便（选择、移除、设为新日记默认）。

### 27.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 内置图库 | 8 张 SVG（sea/sunrise/mountain/forest/starry/sakura/clouds/night），`a-timeline:<id>` → inline data URL | `src/builtin-banners.ts` |
| 封面解析 | `extractCover` 优先 `banner`（`![[x.svg]]` / URL / `a-timeline:<id>`），再 cover/image/thumbnail/正文首图；`resolveCoverUrl` 先解析内置引用 | `src/note-index.ts`、`src/plugin.ts` |
| frontmatter 写入 | 新 `setFrontmatterField`（增/改/删，空块自动移除）；`setEntryBanner` 写文件 → `reindexFile` | `src/frontmatter.ts`、`src/plugin.ts` |
| 弹窗/入口 | `BannerModal`（网格 + 当前项 + 移除）；命令 `选择内置 Banner…`；`file-menu` 右键菜单 | `src/modals/banner-modal.ts`、`src/plugin.ts` |
| 日历缩略图 | 复用 `.a-tl-cal-cell.has-cover` background-image；banner 解析成功后自动显示 | `src/views/calendar-view.ts`（无需改） |
| 默认 Banner | `settings.defaultBanner`（`normalizeSettings` → `canonicalBannerRef`）；`buildDefaultDailyNoteContent(date, banner)` | `src/settings.ts`、`src/types.ts`、`src/create-note.ts` |
| 设置页 | 新「Banner」分组：默认 Banner 下拉 + 8 张内置图库预览 | `src/settings-tab.ts`、`styles.css` |
| i18n | +23 条（138 → 161） | `src/i18n.ts` |
| 测试 | 新增 3 个文件（12 用例）+ 3 个既有文件各 +1 | `tests/` |
| 测试库 | banner 夹具 2 条 + verify 3 条（23 → 26 PASS） | 测试库 |

### 27.3 执行结果（2026-12-21 19:56）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 22 文件 / **253** 用例通过 |
| `node build.mjs` | ✅ `main.js` 140,649 字节 |
| 测试库 `npm run verify` | ✅ 26/26 通过 |
| 构建产物 | 含 `a-timeline:` 前缀与 `data:image/svg+xml;charset=utf-8,`；样式含 `.a-tl-banner-grid`/`.a-tl-banner-thumb`/`.a-tl-banner-gallery` |

### 27.4 待人工确认

- 真库 `D:\AME\日记` 覆盖安装 v0.7.0，Ctrl+R 后：右键笔记 →「选择内置 Banner…」选一张 → 右侧日历对应日期格出现缩略图；再点可移除。
- 手写 `banner: "![[xxx.svg]]"`（Banners 插件写法）同样应生效。

## 28. 内置 SVG banner 扩容到 28 张（AT-TR-023）

- 日期：2026-12-21 · 版本：v0.8.0 · 测试库：`D:\dev\obsidian_dev\a-timeline-test-vault`

### 28.1 需求

- 用户：再增加 20 张左右，前提是「好看美观优雅」。

### 28.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 新增 20 张 SVG | aurora / dusk / desert / meadow / waves / autumn / winter / rain / nebula / peach / lavender / canyon / glacier / mist / candy / ink / bamboo / cosmos / rainbow / coral（800×400，渐变 + 简洁几何/剪影，无文字） | `src/builtin-banners.ts`（`svg()` 包装） |
| i18n | 20 组中英名称（161 → 181 词条） | `src/i18n.ts` |
| 测试 | `builtin-banners.test.ts` 断言 28 张 + zh/en 名称；新增 `builtin-banners-svg.test.ts`（DOMParser XML 合法） | `tests/` |
| README | 内置 banner 清单改为 28 张 | `README.md` |

### 28.3 执行结果（2026-12-21 20:05）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 23 文件 / **254** 用例通过 |
| `node build.mjs` | ✅ `main.js` 156,371 字节 |
| 测试库 `npm run verify` | ✅ 26/26 |

### 28.4 待人工确认

- Banner 弹窗/设置图库可见 28 张缩略图且都正常渲染；抽 2-3 张写入后日历缩略图显示正常。

## 29. 近 7 天心情条改矩形卡片（AT-TR-024）

- 日期：2026-12-21 · 版本：v0.8.1

### 29.1 需求

- 用户：顶栏「近 7 天心情」的圆圈样式改成**矩形框**——左边竖排星期（周 / 一），右边表情。

### 29.2 修改（`styles.css`）

| 选择器 | 改动 |
| --- | --- |
| `.a-tl-trend-day` | 竖排 → 横排（`flex-direction: row`），加边框 `var(--a-tl-border)`、圆角 6px、`min-height: 36px`、`background: var(--a-tl-surface)`；hover 边框/底色；`is-today` 保持主题色描边 + 淡高亮 |
| `.a-tl-trend-weekday` | `writing-mode: vertical-rl` + `text-orientation: upright`（竖排），`letter-spacing: 0.06em` |
| `.a-tl-trend-dot` | 24×24、`border-radius: 6px`、无心情 = 1px 虚线空框；`has-mood` 仍用 `--a-tl-mood-color` 浅底 + 内描边 |
| 窄容器 | `@container (max-width: 420px)` 里隐藏 `.a-tl-trend-weekday`，卡片 padding 收紧 |

### 29.3 执行结果（2026-12-21 20:08）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 错误 |
| `npx vitest run` | ✅ 23 文件 / 254 用例通过 |
| `node build.mjs` | ✅ `main.js` 156,371 字节（CSS 改动不影响 JS） |
| 测试库 `npm run verify` | ✅ 26/26 |

### 29.4 待人工确认

- 时间线顶栏「近 7 天心情」7 个矩形卡片：左竖排星期、右表情；今天描边高亮。

## 30. 近 7 天心情卡片收窄 + 星期字体加大（AT-TR-025）

- 日期：2026-12-21 · 版本：v0.8.2

### 30.1 反馈

- 用户：矩形框太宽、星期字太小，「现在太难看了」。

### 30.2 修改（`styles.css`）

| 选择器 | 0.8.1 → 0.8.2 |
| --- | --- |
| `.a-tl-trend-day` | 加 `max-width: 52px`（flex 不再把它拉到 ~90px）、`min-height: 34px`、`padding: 4px 5px`、`gap: 5px` |
| `.a-tl-trend-weekday` | `font-size: 0.62em → 0.8em`、`font-weight: 500`、`letter-spacing: 0.02em` |
| `.a-tl-trend-dot` | `border-radius: 5px`、`font-size: 14px` |

### 30.3 执行结果（2026-12-21 20:14）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / 254 用例通过 |
| `node build.mjs` | ✅ `main.js` 156,371 字节（CSS-only） |
| 测试库 `npm run verify` | ✅ 26/26 |

## 31. 近 7 天心情条改用英文星期（AT-TR-026）

- 日期：2026-12-21 · 版本：v0.8.3

### 31.1 反馈

- 用户：中文「周/一」竖排不好看，「算了改成英语的周一等的单词」。

### 31.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 标签文字 | `renderTrend` 固定 `weekdayName(point.date, 'en')` → Sun/Mon/Tue/Wed/Thu/Fri/Sat（中英界面一致） | `src/views/timeline-view.ts` |
| 样式 | `.a-tl-trend-weekday` 去掉 `text-orientation: upright`（英文按 vertical-rl 旋转 90°），字号 0.78em | `styles.css` |
| 测试 | `views.test.ts` 断言 7 天 weekdays 为 `['Sun',…,'Sat']` | `tests/views.test.ts` |

### 31.3 执行结果（2026-12-21 20:17）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / 254 用例通过 |
| `node build.mjs` | ✅ `main.js` 156,371 字节 |
| 测试库 `npm run verify` | ✅ 26/26 |

## 32. 英文星期改为横向显示（AT-TR-027）

- 日期：2026-12-21 · 版本：v0.8.4

### 32.1 反馈

- 用户：英文星期不要竖排，「显示成横的」。

### 32.2 修改（`styles.css`）

| 选择器 | 改动 |
| --- | --- |
| `.a-tl-trend-weekday` | 删除 `writing-mode: vertical-rl`（保留字号 0.78em / weight 500）→ 横向 |
| `.a-tl-trend-day` | `max-width: 52px → 66px` |

### 32.3 执行结果（2026-12-21 20:18）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / 254 用例通过 |
| `node build.mjs` | ✅ `main.js` 156,371 字节（CSS-only） |
| 测试库 `npm run verify` | ✅ 26/26 |

## 33. 字体排版对齐 Obsidian 字号体系（AT-TR-028）

- 日期：2026-12-21 · 版本：v0.8.5

### 33.1 反馈

- 用户：插件字体与 Obsidian 不一致，而且难看。

### 33.2 排查

- 字体族已是 `var(--font-interface)`（v0.5.1），观察 `appearance.json` 未设自定义字体，`--font-interface` 与 `--font-text` 同为 `--font-default` → 族是一致的。
- 问题在**字号体系**：styles.css 里有 57 处 `0.62em~1.6em` 的随意 em 字号（换算约 9~24px，普遍小于 Obsidian UI 的 12/13/15px），字重也散落 500/600/700。

### 33.3 修改（`styles.css`）

| 原 em | 新 token | 处数 |
| --- | --- | --- |
| 0.62–0.74em | `var(--font-ui-smaller)` (12px) | 16 |
| 0.76–0.88em | `var(--font-ui-small)` (13px) | 30 |
| 0.9–1.08em | `var(--font-ui-medium)` (15px) | 7 |
| 1.15–1.3em | `var(--font-ui-large)` (20px) | 2 |
| 1.5 / 1.6em | `calc(var(--font-ui-large) * 1.1 / 1.2)` | 2 |

- `font-weight` 500/600/700 → `var(--font-medium)` / `var(--font-semibold)` / `var(--font-bold)`（28 处）。
- `.a-tl-view` / `.a-tl-modal` 显式 `font-size: var(--font-ui-medium)`。
- `.a-tl-trend-day` max-width 66 → 70px。

### 33.4 执行结果（2026-12-21 20:24）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / 254 用例通过 |
| `node build.mjs` | ✅ `main.js` 156,371 字节（CSS-only） |
| 测试库 `npm run verify` | ✅ 26/26 |

## 34. 心情标签与日记 tags 关联（AT-TR-029）

- 日期：2026-12-24 · 版本：v0.9.0

### 34.1 需求

- 用户（截图）：心情弹窗里的 8 个标签 chips（工作/学习/……）希望「和 md 文档关联到一起，显示到 tags 中」→ 保存心情时把标签同步进当天笔记的 `tags` frontmatter。

### 34.2 修改

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 标签工具 | `frontmatterTagList` / `labelsToTags` / `mergeMoodTags`（保留无关 tag、只增删心情标签） | `src/note-index.ts` |
| frontmatter 列表写入 | `setFrontmatterList`（块列表，替换 inline/块形态；空列表删除字段） | `src/frontmatter.ts` |
| 同步入口 | `syncMoodLabelsToNote(date, prev, next)` → `vault.read` → `setFrontmatterList('tags')` → `vault.modify` → `reindexFile` | `src/plugin.ts` |
| 弹窗 | 保存/删除记录后调用同步；新增提示文案 `mood.tagsHint`（i18n 182） | `src/modals/mood-modal.ts`、`src/i18n.ts`、`styles.css` |
| 测试 | note-index +3、frontmatter +4、modals 断言同步调用 | `tests/` |

### 34.3 执行结果（2026-12-24 19:35）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / **261** 用例通过 |
| `node build.mjs` | ✅ `main.js` 160,815 字节 |
| 测试库 `npm run verify` | ✅ 26/26 |

### 34.4 待人工确认

- 真库 `D:\AME\日记` 覆盖安装 v0.9.0，Ctrl+R 后在 2026-12-24 心情弹窗里选「工作」「学习」保存 → 笔记属性 tags 出现这两项且保留 工作日/努力/up；取消一个再保存 → 只删对应的那个。

## 35. 代码审查修复 6 项（AT-TR-030）

- 日期：2027-01-01 · 版本：v0.9.1

### 35.1 审查发现 → 修复

| # | 问题 | 修复 | 文件 |
| --- | --- | --- | --- |
| 1 | `reloadMoodStore()` 新建 MoodStore 后 `onDataChange` 订阅丢失 | `moods.onChange` 移进 `initMoodStore()`；`reloadMoodStore` 去掉重复 emit | `src/plugin.ts` |
| 2 | 切语言后时间线静态文案不更新 | `renderedLanguage` + `refresh()` 里 `buildLayout()` 重建 | `src/views/timeline-view.ts` |
| 3 | 模板覆盖默认 Banner | 新 `withDefaultBanner()`：模板无 `banner:` 时补 | `src/create-note.ts`、`src/plugin.ts` |
| 4 | 同日多篇笔记写错对象 | 优先 active file，否则 `getByDate(date)[0]` | `src/plugin.ts` |
| 5 | 用 metadataCache 旧 frontmatter | 不再传 cache frontmatter，用 content 解析 | `src/plugin.ts` |
| 6 | 只认 `tags` 不认 `tag` | 新增 `tagFieldKey()`，两个都认并写回原字段 | `src/note-index.ts`、`src/plugin.ts` |

### 35.2 执行结果（2027-01-01 11:36）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / **266** 用例通过 |
| `node build.mjs` | ✅ `main.js` 161,535 字节 |
| 测试库 `npm run verify` | ✅ 26/26 |

### 35.4 测试库实机验证（2027-01-01 via CUA / Obsidian 1.16.2）

在 Obsidian 里打开 `a-timeline-test-vault`（插件 v0.9.1），walk through：

| 步骤 | 结果 |
| --- | --- |
| 日历 → 2027-01-01 → 确认框「创建日记」 | ✅ 生成 `Timeline/Daily/2027/01/2027-01-01.md`（模板内容：title/date/tags: []） |
| 时间线「记录心情」→ 选「工作」「学习」+「不错」→ 保存 | ✅ 笔记 frontmatter 变 `tags:\n  - 工作\n  - 学习`；卡片出现 `#工作 #学习`；日历格出现心情点；统计「本月 1 篇 · 1 天心情」 |
| 再开弹窗取消「工作」→ 保存 | ✅ tags 只剩 `学习`，mood record labels 同步为 `[学习]` |
| 设置 → A Timeline → 界面语言 改 English | ✅ 时间线视图立刻全英文（Timeline / Last 7 days / Search title… / Awful..Great / Favorites only / 3 days apart）；侧栏 tab 标题需重开 tab（Obsidian 的 display text 缓存） |
| 清理 | 删掉 2027-01-01 笔记、`git checkout` 回 data.json / timeline-metadata.json → `verify` 26/26、git status 干净 |

### 35.3 另：v0.9.0 补推

- 之前代理(`127.0.0.1:7897`)不可用导致 `91f2e80`(0.9.0) 未推；本轮直连可用后已 `git push`（a3f993c..91f2e80）+ tag `0.9.0` + GitHub Release `A Timeline 0.9.0`。
- 备注：本机 `~/.gitconfig` 里 `http.https://github.com/.proxy=http://127.0.0.1:7897` 仍在；本次用 `git -c http.https://github.com/.proxy= ...` 临时绕过，直连即可。

## 36. 新建日记「随机 Banner」（AT-TR-031）

- 日期：2027-01-01 · 版本：v0.9.2

### 36.1 需求与实现

| 项 | 内容 | 文件 |
| --- | --- | --- |
| 需求 | 新建日记时随机给一张内置 SVG banner | 设置项 `defaultBanner` 新增哨兵值 `random` |
| 随机函数 | `randomBuiltinBanner(random = Math.random)`：越界/异常 RNG 也落回合法 id；`resolveDefaultBanner(setting, random)` 把 `random` 哨兵解析成 `a-timeline:<id>` | `src/builtin-banners.ts` |
| 设置归一化 | `normalizeSettings` 保留 `random`（大小写/首尾空白不敏感），其他未知 banner 值照旧回落为空 | `src/settings.ts` |
| 创建日记 | `createDailyNote` 用 `resolveDefaultBanner(this.settings.defaultBanner)`，模板里已有 `banner:` 的仍优先（`withDefaultBanner`） | `src/plugin.ts` |
| 设置页 | 「新建日记默认 Banner」下拉在「无」后新增「随机（每次新建随机一张内置 banner）」，共 30 项（无 + random + 28 张） | `src/settings-tab.ts` |
| i18n | 新增 `settings.defaultBannerRandom`，更新 `settings.defaultBannerDesc`（zh/en，183 词条） | `src/i18n.ts` |

### 36.2 执行结果（2027-01-01 12:38）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / **270** 用例通过（+4） |
| `node build.mjs` | ✅ `main.js` 162,706 字节 |
| 测试库 `npm run vault:sync` + `npm run vault:verify` | ✅ 26/26 |

### 36.3 测试库实机验证（2027-01-01 via CUA / Obsidian 1.16.2 + 插件 v0.9.2）

| 步骤 | 结果 |
| --- | --- |
| 设置 → A Timeline → Banner → 「新建日记默认 Banner」下拉 | ✅ 出现第 2 项「随机（每次新建随机一张内置 banner）」，描述也更新成「…选「随机」则每篇随机挑一张」 |
| 选中「随机」 | ✅ `data.json` 写入 `"defaultBanner": "random"` |
| 日历 2026年12月 → 点 2026-12-18（缺日记）→ 确认框 → 创建 | ✅ 生成 `Timeline/Daily/2026/12/2026-12-18.md`，frontmatter 多了 `banner: "a-timeline:clouds"` |
| 再点 2026-12-17 → 创建 | ✅ 生成 `2026-12-17.md`，`banner: "a-timeline:ink"`（与上一篇不同 → 确实每次随机） |
| 清理 | 删掉两篇新建日记、`git checkout` 回 `data.json`（`defaultBanner` 恢复为未设置）→ `npm run vault:verify` 26/26、`git status` 干净 |

## 37. 心情颜色自定义（issue #1）（AT-TR-032）

- 日期：2027-01-01 · 版本：v0.9.3

### 37.1 需求（GitHub issue #1，caomei2015）

| 点 | 内容 |
| --- | --- |
| 核心 | 五级心情颜色可由用户自行设置 |
| 默认 | 改成「绿 → 红」：很糟=绿、不好=浅绿、一般=灰、不错=橙、很棒=红 |
| 生效范围 | 图例（设置页 + 日历头）、日历色点 / 色条、心情弹窗卡片外框；以及所有用心情色的地方（时间线筛选 chip / 趋势点 / 轨道节点 / 卡片 pill） |

### 37.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/mood.ts` | `DEFAULT_MOOD_COLORS`（新默认 绿→红）、`normalizeHexColor`、`normalizeMoodColors`、`moodColor(score, colors?)` |
| `src/types.ts` | `MoodColorMap` + `TimelineSettings.moodColors` |
| `src/settings.ts` | 默认值 + `normalizeSettings` 合并/校验 |
| `src/settings-tab.ts` | 「心情颜色」5 个取色器 + hex + 「恢复默认颜色」 |
| `src/views/calendar-view.ts` / `timeline-view.ts` / `modals/mood-modal.ts` | 全部改用 `settings.moodColors` |
| `src/i18n.ts` / `styles.css` | 4 个新词条（187 条）；`.a-tl-mood-colors*` 样式 |

### 37.3 执行结果（2027-01-01 13:05）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / **274** 用例通过（+4） |
| `node build.mjs` | ✅ `main.js` 166,425 字节 |
| 测试库 `npm run vault:sync` + `npm run vault:verify` | ✅ 26/26 |

### 37.4 测试库实机验证（Obsidian 1.16.2 + v0.9.3）

| 步骤 | 结果 |
| --- | --- |
| 装 0.9.3 → 打开日历 2026年12月 | ✅ 默认配色已换成绿→红：12-20（很棒）红点、12-19 / 12-18（不错）橙点、12-16（一般）灰点、12-1（很糟）绿点；头部 5 色图例同色 |
| 设置 → A Timeline → 数据 →「心情颜色」 | ✅ 5 个取色器（很糟 #2e9d5b / 不好 #7cb342 / 一般 #9aa0a6 / 不错 #e8913a / 很棒 #d9534f）+「恢复默认颜色」按钮 |
| 把 `moodColors['2']` 改成 `#0000ff`（写进 data.json 后重载） | ✅ 头部图例第 5 个点变蓝、日历 12-20 的色点变蓝（其余等级不变） |
| 清理 | `git checkout` 还原 `data.json` → `verify` 26/26、vault 干净 |

---

### 变更记录（本文件）

| 日期 | 修改 | 说明 |
| --- | --- | --- |
| 2026-12-19 | 创建本报告 | 记录 v0.1.0 首轮/复测结果与缺陷修复 |
| 2026-12-19 | 追加 AT-TR-002 | 记录 v0.2.0 UI 优化：212 用例通过、构建 109,769 字节、无失败 |
| 2026-12-20 | 追加 AT-TR-003 | 记录本地测试库创建与验证：夹具自检 21/21、插件逻辑校验 26/26 |
| 2026-12-20 | 追加 AT-TR-004 | v0.2.1：修复按钮高度折叠、测试库年/月目录、216 用例通过、夹具自检 22/22、逻辑校验 14/14 |
| 2026-12-20 | 追加 AT-TR-005 | v0.2.2：「今天」按钮提示/脉冲（217 用例通过）、测试库文件夹图标 snippet、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-006 | v0.2.3：修复时间线粘性顶栏上方空白/穿透（view-content padding 优先级），218 用例通过 |
| 2026-12-20 | 追加 AT-TR-007 | v0.3.0：时间线顶栏可折叠（chevron 图标 + localStorage 记忆），220 用例通过、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-008 | v0.3.1：折叠时一并收起标题/统计/记录按钮，仅留提示 + 展开图标；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-009 | v0.3.2：修复顶栏标题与按钮不齐、按钮等高 32px；221 用例通过、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-010 | v0.3.3：顶栏/日历操作改为原生风格纯图标按钮（无边框、hover 高亮、tooltip）；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-011 | v0.3.4：时间线顶栏图标按钮尺寸与日历图标统一（28×28 / svg 16px）；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-012 | v0.4.0：新增时间线轨道视图（列表⇄轨道切换、竖轴/节点/月份/间隔、记忆）；224 用例通过、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-013 | v0.4.1：时间线轨道整体右移（rail padding-left: 24px）；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-014 | v0.5.0：时间线轨道改居中交替布局（最大 900px、左右交替、居中胶囊、窄容器单列）；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-015 | v0.5.1：字体统一绑定 Obsidian 界面字体（`var(--font-interface)`），表单控件继承；225 用例通过、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-016 | v0.6.0：时间线轨道改按字数起伏的 SVG 曲线（节点偏移 ±40px 封顶）；16 文件 / 229 用例、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-017 | v0.6.1：曲线改为竖直切线的三次 Hermite（光滑 S 形）＋中列加宽 80px 避免节点压字；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-018 | v0.6.2：月份/间隔胶囊不再锚定曲线，改为跟随曲线偏移；230 用例通过、verify 23/23 |
| 2026-12-20 | 追加 AT-TR-019 | v0.6.3：按社区审核意见修样式赋值 / minAppVersion / createEl；verify 23/23 |
| 2026-12-20 | 追加 AT-TR-020 | v0.6.4：设置页 UI 优化（分段控件 / 胶囊图例 / 导入按钮）；17 文件 / 233 用例、verify 23/23 |
| 2026-12-21 | 追加 AT-TR-021 | v0.6.5：修重复打开同一篇日记（已有 leaf 用 revealLeaf）；19 文件 / 238 用例、verify 23/23 |
| 2026-12-21 | 追加 AT-TR-022 | v0.7.0：Banner 支持 + 内置 8 张 SVG + 日历缩略图 + 默认 banner；22 文件 / 253 用例、verify 26/26 |
| 2026-12-21 | 追加 AT-TR-023 | v0.8.0：内置 banner 扩容到 28 张（新增 20 张）；23 文件 / 254 用例、verify 26/26 |
| 2026-12-21 | 追加 AT-TR-024 | v0.8.1：近 7 天心情条改矩形卡片（左竖排星期 + 右表情）；23 文件 / 254 用例、verify 26/26 |
| 2026-12-21 | 追加 AT-TR-025 | v0.8.2：心情卡片收窄到 max-width 52px + 星期字号 0.62→0.8em；verify 26/26 |
| 2026-12-21 | 追加 AT-TR-026 | v0.8.3：近 7 天心情条星期标签改英文（Sun…Sat）；verify 26/26 |
| 2026-12-21 | 追加 AT-TR-027 | v0.8.4：英文星期改横向（去掉 vertical-rl），卡片 max-width 66px；verify 26/26 |
| 2026-12-21 | 追加 AT-TR-028 | v0.8.5：字号统一到 Obsidian --font-ui-* 变量 + 字重变量；verify 26/26 |
| 2027-01-01 | 追加 AT-TR-042 | v0.9.13：心情看板免滚动（日历周行按实测自适应 72 → 最低 48px）+ 去掉「心情统计」标题行、折叠 icon 移到下拉行右侧（只折叠统计内容）；25 文件 / 332 用例、verify 26/26、实机验证 |
| 2027-01-01 | 追加 AT-TR-041 | v0.9.12：日历侧边栏心情看板（默认展开、范围 / 标签下拉、三项指标、占比条、五行分布、空状态、点击行筛选、颜色联动）；25 文件 / 324 用例、verify 26/26、实机验证 |
| 2027-01-01 | 追加 AT-TR-040 | v0.9.11：近 7 天心情条单格再放宽（76→88px，内边距 8→10px，估算渲染 93→110px）；纯样式，24 文件 / 290 用例、verify 26/26 |
| 2027-01-01 | 追加 AT-TR-039 | v0.9.10：近 7 天心情条单格收紧留白（96→76px，内边距 9→8px）；纯样式，24 文件 / 290 用例、verify 26/26、实机验证 |
| 2027-01-01 | 追加 AT-TR-038 | v0.9.9：默认 Banner 下拉按 widthRatio=1/3 缩小（294→92px），菜单保持自然宽度并夹紧在视口内；24 文件 / 290 用例、verify 26/26、实机验证 |
| 2027-01-01 | 追加 AT-TR-037 | v0.9.8：近 7 天心情条单格加宽（70→96px，emoji 24→28px）；纯样式，24 文件 / 287 用例、verify 26/26、实机验证 |
| 2027-01-01 | 追加 AT-TR-036 | v0.9.7：下拉菜单与触发器等宽（隐藏副本撑宽 + 滚动条补偿）；24 文件 / 287 用例、verify 26/26、实机验证 |
| 2027-01-01 | 追加 AT-TR-035 | v0.9.6：全插件下拉框统一为自定义 Dropdown、Banner 图库默认折叠、导入后不再重建设置页；24 文件 / 285 用例、verify 26/26 |
| 2027-01-01 | 追加 AT-TR-034 | v0.9.5：卡片摘要去掉任务列表方括号 / 表格 / 分割线 / 重复标题；23 文件 / 279 用例、verify 26/26 |
| 2027-01-01 | 追加 AT-TR-033 | v0.9.4：心情颜色实时生效（chip 色点 / 外部改 data.json 重载）+ 设置页不再跳回顶部；23 文件 / 276 用例、verify 26/26 |
| 2027-01-01 | 追加 AT-TR-032 | v0.9.3：心情颜色可自定义（issue #1）；默认改绿→红；23 文件 / 274 用例、verify 26/26 |
| 2027-01-01 | 追加 AT-TR-031 | v0.9.2：新建日记「随机 Banner」（RANDOM_BANNER_VALUE / randomBuiltinBanner / resolveDefaultBanner）；23 文件 / 270 用例、verify 26/26、实机两篇随机到 clouds 与 ink |
| 2027-01-01 | 追加 AT-TR-030 | v0.9.1：审查修复 6 项（MoodStore 订阅 / 切语言 layout / 模板 banner / active file / fresh frontmatter / tag 单数）；23 文件 / 266 用例、verify 26/26 |
| 2026-12-24 | 追加 AT-TR-029 | v0.9.0：心情标签同步到日记 tags（mergeMoodTags / setFrontmatterList / syncMoodLabelsToNote）；23 文件 / 261 用例、verify 26/26 |

## 38. 心情颜色实时生效 + 设置页不跳回顶部（AT-TR-033）

- 日期：2027-01-01 · 版本：v0.9.4

### 38.1 现象（用户反馈）

| 现象 | 原因 |
| --- | --- |
| 改完心情颜色，图例和日历没跟着变 | 时间线筛选 chip 的 `--a-tl-mood-color` 在 `buildLayout()` 里写死一次，之后改设置不会重写；外部改 `data.json` 也没有任何重载入口 |
| 筛选 chip 平时看不出颜色 | CSS 只在 `:hover` / `.is-active` 用到 `--a-tl-mood-color` |
| 近 7 天心情条颜色几乎看不见 | 底色 `color-mix` 只有 20%、描边 55% |
| 设置页选完颜色点空白处退出后，回到页面顶部 | 每次 `change` 都 `.then(() => this.display())`，整页重建导致滚动位置丢失 |

### 38.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/views/timeline-view.ts` | 新增 `syncMoodColors()`，在 `refresh()` 开头重写全部筛选 chip 的颜色；chip 内加色点 `.a-tl-mood-chip-dot` |
| `src/plugin.ts` | 新增 `onExternalSettingsChange()`：重读 `data.json`、归一化、变化则 `emitDataChange()` |
| `src/settings-tab.ts` | 去掉 `display()` 重建，改成 `applyMoodColors()` 原地更新图例 chip / 取色器 / hex |
| `styles.css` | `.a-tl-mood-chip-dot`、`.a-tl-mood-chip-label`；趋势格边框与圆点改用更浓的心情色 |

### 38.3 执行结果（2027-01-01 13:45）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / **276** 用例通过（+2） |
| `node build.mjs` | ✅ `main.js` 168,584 字节 |
| 测试库 `npm run vault:sync` + `npm run vault:verify` | ✅ 26/26（在干净克隆上自检；工作副本里有用户自己新增的 `2027/01/2027-01-01.md` 与 1 条心情，属预期外内容） |
| 实机（Obsidian 1.16.2） | ✅ 不重载直接把 `moodColors['2']` 改成 `#00a0ff`：日历头图例第 5 点、时间线「很棒」chip 色点、12-20 轨道节点与卡片 pill 同时变蓝；还原后重载恢复用户自己的 `#a21144` |

## 39. 卡片摘要里的 Markdown 记号（AT-TR-034）

- 日期：2027-01-01 · 版本：v0.9.5

### 39.1 现象（用户反馈）

- 时间线卡片摘要显示 `2027-01-31 今日三件事 [ ] [ ] [ ] 小结`：正文里的空待办 `- [ ]` 把方括号留在了摘要里。

### 39.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/note-index.ts` | `stripMarkdown()` 增加：任务列表记号、表格分隔行 / 竖线、水平分割线、`~~~` 代码块、HTML 注释、脚注引用、`1)` 有序列表；新增 `dropLeadingTitleHeading()`，`extractExcerpt()` 接收可选标题；frontmatter `excerpt` / `summary` 也做清洗 |
| `tests/note-index.test.ts` | +3 用例 |

### 39.3 执行结果（2027-01-01 13:55）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 23 文件 / **279** 用例通过（+3） |
| `node build.mjs` | ✅ `main.js` 169,372 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机（Obsidian 1.16.2） | ✅ 2027-01-31 / 2027-01-01 / 2026-12-31 三张卡片摘要由 `2027-01-01 今日三件事 [ ] [ ] [ ] 小结` 变成 `今日三件事 小结` |

## 40. 下拉框统一 + Banner 图库折叠 + 导入不重建（AT-TR-035）

- 日期：2027-01-01 · 版本：v0.9.6

### 40.1 需求（用户反馈）

| 需求 | 实现 |
| --- | --- |
| 所有选择框 / 下拉框统一成参考图的样式 | 新增 `src/dropdown.ts`，替换全部原生 `<select>` 与分段按钮（共 6 处） |
| Banner 图库可折叠 | 28 张缩略图收进 `<details>`，默认折叠，状态记 `localStorage` |
| 点导入 / 导出会退出设置页 | 导入：选完文件只原地刷新统计，不再整页重建。导出：根因是 `<a download>` 落在设置窗口上触发 `pagehide` → Modal 关闭；**经用户确认保持现状不改**（仍走浏览器下载，在设置页点导出会关掉设置窗口，属已知限制） |

### 40.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/dropdown.ts`（新增） | `Dropdown` 组件：触发器 + `body` 浮层菜单、图标 / 对勾、选中底色、外部点击与 `Esc` 关闭、自动上下翻转、滚动跟随 |
| `src/views/timeline-view.ts` | 标签 / 封面两个原生 `<select>` → `Dropdown`；日期框加日历图标；`onClose` / `buildLayout` 里销毁浮层 |
| `src/settings-tab.ts` | 语言 / 每周起始日 / 默认 Banner / 日历心情样式 → `Dropdown`（分段按钮移除）；图库折叠；导入后原地更新统计 |
| `styles.css` | 移除 `.a-tl-select` 与分段按钮样式，新增 `.a-tl-dropdown*`、`.a-tl-banner-details*`、`.a-tl-field-icon` |
| `tests/dropdown.test.ts`（新增） | 4 例 |

### 40.3 执行结果（2027-01-01 14:25）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 24 文件 / **285** 用例通过（+6） |
| `node build.mjs` | ✅ `main.js` 176,962 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 全仓库原生 `<select>` / `addDropdown` / 分段按钮残留 | ✅ 0 处 |
| 实机（Obsidian 1.16.2） | ⚠️ 未做：用户正在操作这台电脑，UI 自动化输入被判定为冲突而拒绝；窗口也处于最小化状态 |

## 41. 下拉菜单与触发器等宽（AT-TR-036）

- 日期：2027-01-01 · 版本：v0.9.7

### 41.1 现象（用户反馈）

- 展开的下拉菜单比触发器宽（约 160px 起），两边对不齐。

### 41.2 过程

| 尝试 | 结果 |
| --- | --- |
| 菜单宽度 = 触发器宽度 | 等宽了，但 120px 的触发器把文字截成「全…」「#…」 |
| 行内文字允许折行 | 折成「#fa / mily」，更难看 |
| JS 测量最宽选项文字 + 固定余量 | 仍偏窄（漏算了菜单面板内边距），还是截断 |
| **隐藏副本撑宽（最终）** | 控件宽度 = 最宽选项行的自然宽度，菜单跟随触发器，文字完整 |

### 41.3 实现

| 文件 | 改动 |
| --- | --- |
| `src/dropdown.ts` | 新增隐藏副本 `.a-tl-dropdown-sizer`（每次 `setOptions` 重建）；`fitToMenu()` 在打开后按滚动条溢出量加宽；`close()` 还原行内宽度 |
| `styles.css` | `.a-tl-dropdown { display: inline-block; width: max-content; max-width: 320px }`；副本 `padding: 0 10px`（对应菜单面板内边距）；行文字 `white-space: nowrap` + 省略号 |

### 41.4 执行结果（2027-01-01 15:14）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 24 文件 / **287** 用例通过（+2） |
| `node build.mjs` | ✅ `main.js` 178,198 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机（Obsidian 1.16.2，测试库已重载） | ✅ 「全部标签」9 行、「全部封面」3 行菜单左右边缘与触发器对齐，文字全部完整显示 |

## 42. 近 7 天心情条单格加宽（AT-TR-037）

- 日期：2027-01-01 · 版本：v0.9.8

### 42.1 需求（用户反馈）

- 「近 7 天心情」的单格太窄，放大一些。

### 42.2 实现

| 选择器 | 改动 |
| --- | --- |
| `.a-tl-trend-day` | `max-width: 70px → 96px`、`min-height: 34px → 40px`、`padding: 4px 5px → 5px 9px`、`gap: 5px → 7px` |
| `.a-tl-trend-dot` | `24px → 28px`，圆角 `5px → 6px`，字号 `14px → 16px` |
| `.a-tl-trend-days` | `gap: 5px → 6px` |

### 42.3 执行结果（2027-01-01 15:20）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 24 文件 / **287** 用例通过（纯样式改动） |
| `node build.mjs` | ✅ `main.js` 178,198 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机（Obsidian 1.16.2，测试库已重载） | ✅ 单格约 90px → 96px、emoji 24px → 28px，7 格仍排在一行 |

## 43. 默认 Banner 下拉缩小到自然宽度的 1/3（AT-TR-038）

- 日期：2027-01-01 · 版本：v0.9.9

### 43.1 需求（用户反馈）

- 设置页「新建日记默认 Banner」的下拉太宽（被最长选项撑到约 294px），改成现在的三分之一。

### 43.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/dropdown.ts` | `DropdownConfig.widthRatio`；`applyWidth()` 先量自然宽度再按比例定宽（隐藏面板时重试）；`naturalWidth()` 让菜单在触发器变窄时仍按自然宽度展开；`position()` 增加视口夹紧（留 8px 边距）；触发器补 `title` |
| `src/settings-tab.ts` | 「新建日记默认 Banner」传 `widthRatio: 1 / 3` |

### 43.3 执行结果（2027-01-01 15:31）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 24 文件 / **290** 用例通过（+3） |
| `node build.mjs` | ✅ `main.js` 179,908 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机（Obsidian 1.16.2，测试库已重载） | ✅ 触发器约 294px → 92px；展开后 30 项菜单完整落在设置窗口内，长选项只略截断 |

## 44. 近 7 天心情条单格收紧两侧留白（AT-TR-039）

- 日期：2027-01-01 · 版本：v0.9.10

### 44.1 现象（用户反馈）

- v0.9.8 把单格放宽后（最大 96px），实测渲染约 118px，「Sat + emoji」居中、两侧留白过多。

### 44.2 实现

| 选择器 | 改动 |
| --- | --- |
| `.a-tl-trend-day` | `max-width: 96px → 76px`、`padding: 5px 9px → 5px 8px`、`gap: 7px → 6px` |

### 44.3 执行结果（2027-01-01 15:52）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 24 文件 / **290** 用例通过（纯样式改动） |
| `node build.mjs` | ✅ `main.js` 179,908 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机（Obsidian 1.16.2，测试库已重载） | ✅ 单格约 118px → 76px，内容贴近边框，7 格仍排在一行 |

## 45. 近 7 天心情条单格再放宽（AT-TR-040）

- 日期：2027-01-01 · 版本：v0.9.11

### 45.1 现象（用户反馈）

- v0.9.10 收到 76px 后实测渲染约 93px，用户反馈仍偏窄。

### 45.2 实现

| 选择器 | 改动 |
| --- | --- |
| `.a-tl-trend-day` | `max-width: 76px → 88px`、`padding: 5px 8px → 5px 10px`（gap 6px、min-height 40px、emoji 28px 不变） |

### 45.3 执行结果（2027-01-01 15:58）

| 检查项 | 结果 |
| --- | --- |
| `npx tsc --noEmit` / `vitest run` | ✅ 24 文件 / **290** 用例通过（纯样式改动） |
| `node build.mjs` | ✅ `main.js` 179,908 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机（Obsidian 1.16.2） | ⚠️ 未做：用户正在操作这台电脑，UI 自动化输入被判定为冲突而拒绝。按 content-box 估算渲染宽度约 93px → 110px（v0.9.8 时为 118px） |

## 46. 心情看板（AT-TR-041）

- 日期：2027-01-01 · 版本：v0.9.12

### 46.1 需求

1. 心情看板默认展开；
2. 参考设计图实现（侧边栏心情统计面板、标签下拉展开态、空状态）；
3. 看板进度条颜色与心情 emoji 设置的颜色联动。

### 46.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/mood-board.ts`（新增） | `resolveMoodRange`（本月 / 近 30 天 / 近 90 天 / 本年 / 全部）、`moodLabelOptions`（范围内各标签天数）、`filterMoodRecords`（范围 + 标签）、`buildMoodBoard`（分布 / 平均 / 连续天数）、`formatMoodAverage`、`averageFaceScore` |
| `src/mood-faces.ts`（新增） | 五级心情的线性 SVG 脸谱，`stroke="currentColor"`，颜色由外层元素的心情色决定 |
| `src/views/calendar-view.ts` | 工具栏柱状图按钮（激活态 `is-active`）；`renderMoodBoard()` 渲染标题 / 两个下拉 / 三项指标 / 占比条 / 五行分布 / 空状态 / 底部提示；重绘前销毁旧下拉 |
| `src/views/timeline-view.ts` | `filterByMood(score)`：只保留该心情的日记 |
| `src/plugin.ts` | `openTimelineFilteredByMood(score)` |
| `src/dropdown.ts` | `DropdownOption.meta`：菜单行右侧附加文字 |
| `src/types.ts` / `src/settings.ts` / `src/settings-tab.ts` | `showMoodBoard`（默认 `true`）+ 设置页开关 |
| `src/i18n.ts` | 新增 22 个中英文词条（zh / en 均为 209 个键） |
| `styles.css` | 看板样式 + `.a-tl-icon-btn.is-active`；分布行与标题按钮用 `.a-tl-view` 前缀提高特异性 |

### 46.3 实机验证（Obsidian 1.16.2，测试库）

| 项 | 结果 |
| --- | --- |
| 默认展开 + 位置 | ✅ 看板在日历提示语下方、往年今日之前；工具栏柱状图按钮为淡紫底紫图标 |
| 本月（测试库 12 月 14 天） | ✅ 记录天数 14 天 / 平均心情 +0.3 / 连续记录 7 天；分布 2-3-1-5-3 → 14% 21% 7% 36% 21% |
| 占比条比例 | ✅ 五段实测 1 : 1.5 : 0.5 : 2.5 : 1.5（对应 2 / 3 / 1 / 5 / 3 天） |
| 分布条长度 | ✅ 相对满条 40% / 60% / 20% / 100% / 60% |
| 标签下拉展开态 | ✅ 触发器紫边、箭头朝上、菜单与触发器等宽左对齐、选中项淡紫底 + 对勾、其余项右侧显示天数（#工作 3 / #休息 2 / #家庭 1 / #美食 1 / #阅读 1） |
| 标签筛选 | ✅ 选「#工作」→ 3 天 / -0.7 / 1-1-0-1-0，各 33% |
| 范围切换 | ✅ 「近 30 天」→ 14 天 / +0.5 / 1-3-1-6-3（与元数据手算一致） |
| 空状态 | ✅ 翻到没有记录的 2027-02：虚线框 + 图标 + 两行文案，两个下拉仍可用 |
| 颜色联动 | ✅ 「很棒」的分布条与占比条为 `rgb(162, 17, 68)` = 测试库自定义 `#a21144`（非默认红） |
| 折叠 / 展开 | ✅ 工具栏按钮与看板标题都能折叠；按钮标签在「隐藏心情看板 / 显示心情看板」间切换 |
| 点击行筛选时间线 | ✅ 点「不错」行 → 时间线「共 5 条记录」，对应心情 chip 激活并出现「清除筛选」 |

### 46.4 执行结果（2027-01-01 17:12）

| 检查项 | 结果 |
| --- | --- |
| `npm run check` | ✅ 25 文件 / **324** 用例通过 |
| `node build.mjs` | ✅ `main.js` 196,322 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机 | ✅ 见 46.3 |

### 46.5 备注

- 实机验证时通过工具栏按钮折叠 / 展开过看板，插件因此把 `showMoodBoard: true` 写进了测试库的 `data.json`（默认值；该文件本来就有未提交改动，本轮没有提交它）。
- 设置页「导出心情记录」点完仍会关闭设置窗口，属已知限制（见 AT-TR-035），本轮未改。
- 实机验证过程中误点开过测试库的 2026-12-16 笔记标签页，已关闭；未改动任何夹具文件。

## 47. 心情看板免滚动 + 折叠 icon（AT-TR-042）

- 日期：2027-01-01 · 版本：v0.9.13

### 47.1 需求

1. 侧边栏一眼看完整块心情统计，不用向下滚动；
2. 去掉「心情统计」标题行，折叠 icon 放到「近 30 天 / 全部标签」这一行右侧。

### 47.2 实现

| 文件 | 改动 |
| --- | --- |
| `src/views/calendar-view.ts` | 删掉看板标题行；`.a-tl-board-controls` 末尾加折叠 icon（`a-tl-board-collapse`，`margin-left: auto`）；统计内容包进 `.a-tl-board-body`，折叠只隐藏它（根节点 `.is-collapsed`，状态存 `localStorage`）；新增 `fitCalendar()` / `scheduleFit()` 与 `MIN_CELL = 48` / `MAX_CELL = 72`，按实测溢出迭代收缩 `--a-tl-cal-cell-h`，在视图容器、`.status-bar`、字体就绪时重算 |
| `styles.css` | `.a-tl-cal-cell { min-height: var(--a-tl-cal-cell-h, 72px) }`，窄容器 `min(…, 58px / 46px)`；看板整体收紧间距；`.is-collapsed` 隐藏 body |
| `src/i18n.ts` | 删除 `moodBoard.title`，新增 `moodBoard.collapse` / `moodBoard.expand` |
| `tests/views.test.ts` | 45 → 53：新增 `CalendarView mood board fitting` 7 条 + 折叠 2 条（jsdom 桩按 `--a-tl-cal-cell-h` 实时算矩形） |
| `tests/styles.test.ts` | 8（补折叠与自适应变量断言） |

### 47.3 实机（Obsidian 1.16.2 测试库，125% 缩放，窗口 1920×1020）

| 项 | 结果 |
| --- | --- |
| 一屏看全 | ✅ 看板最后一行（点击提示）在状态条胶囊上方，侧栏**无滚动条** |
| 周行高度 | ✅ 由 72px 收缩到约 62px（5 行合计省下约 50px） |
| 标题行 | ✅ 已去掉，分隔线仍在 |
| 折叠 icon | ✅ 在「本月 / 全部标签」行最右侧；点一下统计收起（下拉行与 icon 保留、箭头朝下、格子恢复 72px），再点展开恢复 |
| 滚动不影响 | ✅ 用内容坐标测量，侧栏滚到底再触发重算也不会误判成「放得下」 |

### 47.4 执行结果（2027-01-01 18:17）

| 检查项 | 结果 |
| --- | --- |
| `npm run check` | ✅ 25 文件 / **332** 用例通过 |
| `node build.mjs` | ✅ `main.js` 201,061 字节 |
| 测试库 `npm run vault:sync` + 干净克隆 `verify-vault` | ✅ 26/26 |
| 实机 | ✅ 见 47.3 |

### 47.5 备注

- 状态条（`.status-bar`）浮在内容之上，且其胶囊晚于视图渲染：`fitCalendar()` 取整棵子树的最顶边，并用 `MutationObserver` 监听它，胶囊出现 / 变化后重算 —— 否则最后一行会被盖住。
- 本轮改动提交在 **`dev` 分支**；`master` 仍停在 `bc538b5`（v0.9.12）。
- 未打 tag、未发 Release；issue #1 未回复；导出功能保持现状。
