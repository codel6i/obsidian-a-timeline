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

---

### 变更记录（本文件）

| 日期 | 修改 | 说明 |
| --- | --- | --- |
| 2026-12-19 | 创建本报告 | 记录 v0.1.0 首轮/复测结果与缺陷修复 |
| 2026-12-19 | 追加 AT-TR-002 | 记录 v0.2.0 UI 优化：212 用例通过、构建 109,769 字节、无失败 |
