# A Timeline 测试库（Vault）说明

> ⚠️ 测试库仅用于 A Timeline 插件的本地开发测试，不要在里面存放真实笔记。里面全部是测试夹具，可随时重置。
> 测试库目录：`D:\dev\obsidian_dev\a-timeline-test-vault`（与插件仓库 `a-timeline` 同级，是独立 git 仓库、无 remote）。
> 自 v0.9.1 起，测试库里**不再放** `scripts/`、`package.json`、`README.md` 等开发脚手架；同步与自检脚本已挪到插件仓库 `tools/vault/`，本文档即原测试库 README 的归档。

- 插件仓库：`D:\dev\obsidian_dev\a-timeline`
- Obsidian 版本：Obsidian 1.5+（本机 `D:\Application\app\Obsidian\Obsidian.exe`）
- 测试夹具锚定日期：**2026-12-20（周六）**（日历里的「今天」、往年今日、连续天数都按这一天设计）
- 日记目录结构：**年/月二级文件夹** —— `Timeline/Daily/<YYYY>/<MM>/<YYYY-MM-DD>.md`
- 插件日期格式：`YYYY/MM/YYYY-MM-DD`（`data.json` 已设置）

## 打开

1. 启动 Obsidian → 左下角「打开其他仓库」→「打开文件夹作为仓库」→ 选择本目录。
   本机已把它登记到 Obsidian 的仓库列表（`%APPDATA%\obsidian\obsidian.json`），启动后直接从仓库切换里选 **a-timeline-test-vault** 即可。
2. 如果提示受限模式：设置 → 第三方插件 → 关闭受限模式 → 启用 **A Timeline**。
   （`.obsidian/community-plugins.json` 已预先启用，插件文件已装好。）
3. 命令面板运行 `A Timeline: 打开日历`（右侧边栏）与 `A Timeline: 打开时间线`（主区域标签页）。

## 更新插件（本地开发循环）

全部在**插件仓库**里执行（脚本在 `tools/vault/`，默认操作同级目录 `../a-timeline-test-vault`）：

```bash
cd D:\dev\obsidian_dev\a-timeline
npm run build         # 生成 main.js
npm run vault:sync    # 复制 main.js / manifest.json / styles.css 到测试库
npm run vault:verify  # 夹具自检（26 项 PASS）
```

- 换 vault 路径：`npm run vault:verify -- <vault-dir>`，或设环境变量 `A_TIMELINE_VAULT`。
- 之后在 Obsidian 里 `Ctrl+R`（Reload app without saving）或停用/启用插件。
- 测试库里只保留：`Timeline/`（日记 + `timeline-metadata.json`）、`Templates/`、`assets/`、`Outside/`、`.obsidian/`（插件与设置）。

## 测试数据说明

```
Timeline/Daily/
├─ 2026/12/  ← 7 篇：2026-12-20、12-19、12-16、12-12、2026-12-12-extra、12-05、12-10
├─ 2026/11/  ← 2026-11-28、2026-11-11
├─ 2026/10/  ← 2026-10-28、2026-10-01
├─ 2025/12/  ← 2025-12-20（往年今日）
├─ 2024/12/  ← 2024-12-20（往年今日）
├─ 2026-02-30.md（非法日期，应跳过）
└─ ideas.md（无日期，应跳过）
```

| 路径（相对 `Timeline/Daily`）                           | 用途                                                                                                   |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `2026/12/2026-12-20.md`                           | 今天：frontmatter `title/date/tags/favorite/excerpt` + 正文 `![[assets/cover-sun.svg]]`，用于日历封面、时间线卡片、收藏筛选 |
| `2026/12/2026-12-19.md`                           | 昨天：`tags: [work, review]`、封面 forest、带有序列表的摘要                                                         |
| `2026/12/2026-12-18.md`                           | **故意缺失**（同目录 `2026/12/`）：测试「点击空日期 → 确认创建 → 自动建年/月目录 → 模板展开」；当日已有心情记录（无日记但有心情点）                       |
| `2026/12/2026-12-16.md`                           | `star: true` 收藏标记、ocean 封面                                                                           |
| `2026/12/2026-12-12.md` + `2026-12-12-extra.md`   | **同日两篇**：测试 `+1` 角标、按路径排序主日记                                                                         |
| `2026/12/2026-12-10.md`                           | 文件名 12-10，但 frontmatter `date: 2026-12-11`：测试「frontmatter 日期优先」                                      |
| `2026/12/2026-12-05.md`                           | 家庭/美食标签                                                                                              |
| `2026/11/2026-11-28.md`                           | Markdown 图片链接 `![...](assets/cover-mountain.svg)` 作封面                                                |
| `2026/11/2026-11-11.md`                           | `favorite: true`，加粗文本（摘要去 Markdown）                                                                  |
| `2026/10/2026-10-28.md` / `2026-10-01.md`         | 更早月份，用于月份分组、加载更多                                                                                     |
| `2025/12/2025-12-20.md` / `2024/12/2024-12-20.md` | **往年今日** 两条（同月同日），用于日历下方「往年今日」                                                                       |
| `2026-02-30.md`                                   | 非法日期 → 不应被索引（跳过）                                                                                     |
| `ideas.md`                                        | 无日期 → 不应被索引（跳过）                                                                                      |
| `Outside/2026-12-01.md`                           | 在日记目录之外 → 不应被索引（验证目录过滤）                                                                              |
| `Timeline/timeline-metadata.json`                 | 12 条心情记录：五级心情齐全、12-18/12-20 有心情无日记、以 12-20 结束连续 3 天（12-18/19/20）                                     |
| `Templates/Daily.md`                              | 模板：`{{title}}` / `{{date}}` 占位符                                                                      |
| `assets/cover-*.svg`                              | 4 张 SVG 封面（sun/forest/ocean/mountain）                                                                |

## 建议的验收点

1. **年/月目录**：文件列表显示 `Timeline/Daily/2026/12/...`、`2026/11/...`、`2025/12/...`；日历/时间线仍能正确索引 13 篇（`ideas.md`、`2026-02-30.md`、`Outside/` 不出现）。
2. **日历**：12-20 今日高亮；12-20/19/16 有封面；12-18 只有心情点没有标题；12-12 有 `+1` 角标；底部出现「往年今日」（2025、2024 两年）。
3. **键盘**：在日历格子上用方向键 / PageUp·PageDown / Enter / M；Tab 焦点环可见。
4. **创建**：点击 2026-12-18 → 确认框显示路径 `Timeline/Daily/2026/12/2026-12-18.md` → 创建后新笔记落在 `2026/12/` 且模板 `{{date}}`/`{{title}}` 被替换为 2026-12-18。
5. **时间线**：搜索 `work`、`#travel`，日期范围 2026-12-01 ~ 2026-12-31，心情「很棒」，收藏、标签、封面筛选；顶部 7 天趋势条的星期文字与圆点完整显示（不再被裁剪/折叠），点击某天可改心情；右上角折叠图标可折叠/展开筛选区（记忆状态）；右上角视图切换图标可在**列表**与**时间线轨道**（居中竖轴 + 左右交替卡片 + 节点 + 居中月份胶囊 + 间隔提示）间切换（记忆状态）；月份分组 2026-12 / 2026-11 / 2026-10 / 2025-12 / 2024-12。
6. **心情弹窗**：五级心情卡片的高度正常（emoji + 标签完整可见）；预设标签 chips 与输入框双向同步；删除/恢复；日历图例与月度摘要数字变化；元数据写入 `Timeline/timeline-metadata.json`。
7. **设置**：切换语言/周起始日；恢复默认设置；导出 JSON/CSV；导入刚导出的 JSON。
8. **非索引**：`ideas.md`、`2026-02-30.md`、`Outside/2026-12-01.md` 不应出现在日历/时间线。

## 年月文件夹图标（CSS snippet）

Obsidian 原生不支持给单个文件夹设置图标，本库用 **CSS snippet** 实现（只影响本测试库，不是插件功能）：

- `.obsidian/snippets/timeline-folder-icons.css`：给 `Timeline/Daily/2026|2025|2024` 年文件夹加日历图标（calendar-days），给月份文件夹（2026/12、2026/11、2026/10、2025/12、2024/12）加 calendar 图标，用 `mask` 着色跟随主题。
- 已在 `.obsidian/appearance.json` 中启用：`"enabledCssSnippets": ["timeline-folder-icons"]`。修改后需 `Ctrl+R` 重载。
- 想换图标：改 CSS 里的 data URI（可换成 lucide 任意 SVG），或安装社区插件 **Iconize** / **Icon Folder** 在界面里可视化设置。
- 想给其他文件夹加图标：参照选择器 `.nav-folder-title[data-path="文件夹/路径"] .nav-folder-title-content::before` 扩展即可。

## 重置

```bash
cd D:\dev\obsidian_dev\a-timeline-test-vault
git status                 # 查看被 Obsidian/插件改动的内容
git checkout -- .          # 还原笔记、心情元数据、设置
```

> 只做本地开发测试：不要在本库放真实笔记，不要把它同步到其他设备。

## 变更记录（测试库）

| 日期         | 变更                                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | 初始化测试库；预装 a-timeline v0.2.0、13 篇日记夹具、心情 12 条、封面 4 张、同步与自检脚本                                                                       |
| 2026-12-20 | 日记迁入**年/月文件夹**（`Timeline/Daily/<YYYY>/<MM>/`），`dateFormat` 改为 `YYYY/MM/YYYY-MM-DD`；同步插件 v0.2.1（修复按钮内容折叠）；verify 脚本升级为递归扫描与年/月结构检查 |
| 2026-12-20 | 新增 `.obsidian/snippets/timeline-folder-icons.css` 并启用（年/月文件夹自定义图标）；verify 增加 snippet 检查（共 23 项）；同步插件 v0.2.2（「今天」按钮提示与高亮脉冲） |
| 2026-12-20 | 同步插件 v0.2.3：修复时间线粘性顶栏上方空白 / 滚动卡片穿透（覆盖 Obsidian `.view-content` 内边距优先级）；verify 的样式检查同步扩展 |
| 2026-12-20 | 同步插件 v0.3.0：时间线顶栏可折叠（右上角 chevron 图标，状态记忆在 localStorage）；verify 样式检查扩展 |
| 2026-12-20 | 同步插件 v0.3.1：折叠时连同标题/统计/记录按钮一起收起，只保留「筛选已折叠」提示 + 展开图标；verify 样式检查扩展 |
| 2026-12-20 | 同步插件 v0.3.2：时间线顶栏标题行与右侧按钮垂直居中对齐，两按钮统一 32px 高；统计行移到 header 下方 |
| 2026-12-20 | 同步插件 v0.3.3：顶栏「记录今日心情」「折叠」及日历「今天」「时间线」改为原生风格纯图标按钮（无边框、hover 高亮，tooltip 提示） |
| 2026-12-20 | 同步插件 v0.3.4：时间线顶栏两个图标按钮尺寸/样式与日历顶栏图标统一（28×28、svg 16px，去掉 32px 定制） |
| 2026-12-20 | 同步插件 v0.4.0：时间线视图新增**时间线轨道模式**（顶栏图标切换 列表 ⇄ 时间线，竖直时间轴 + 节点 + 月份标记 + 间隔提示，状态记忆） |
| 2026-12-20 | 同步插件 v0.4.1：时间线轨道整体右移（轨道容器 `padding-left: 24px`），不再紧贴左边缘 |
| 2026-12-20 | 同步插件 v0.5.0：时间线轨道改为**居中交替**布局（轴线居中、卡片左右交替、月份/间隔为居中胶囊，最大宽度 900px，窄容器回落单列） |
| 2026-12-20 | 同步插件 v0.5.1：字体绑定 Obsidian 界面字体（`.a-tl-view`/`.a-tl-modal` 用 `var(--font-interface)`，input/select/textarea 继承，无硬编码字体） |
| 2026-12-20 | 同步插件 v0.6.0：时间线轨道改为**按字数起伏的曲线**（节点偏移 = f(字数)，SVG 平滑贝塞尔；ResizeObserver 重绘；verify 样式检查加 `.a-tl-rail-curve`） |
| 2026-12-20 | 同步插件 v0.6.1：曲线改为竖直切线的三次 Hermite（光滑 S 形）；节点中列 80px 不再压日期文字 |
| 2026-12-20 | 同步插件 v0.6.2：月份/间隔胶囊改为跟随曲线偏移（`--a-tl-label-shift`），不再把曲线拽回中线 |
| 2026-12-20 | 同步插件 v0.6.3：按社区审核意见修复（样式改 `setCssProps`/`setCssStyles`、`createEl`/`createSvg`、`minAppVersion` → 1.7.2） |
| 2026-12-20 | 同步插件 v0.6.4：设置页 UI 优化（二选一分段控件、胶囊图例、导入按钮+隐藏 file input） |
| 2026-12-21 | 同步插件 v0.6.5：修复点击日历日期时重复打开同一篇日记（已有 leaf 就 revealLeaf，不再新开 tab） |
| 2027-01-01 | 同步插件 v0.9.1：审查修复 6 项（MoodStore 订阅 / 切语言 layout / 模板 banner / active file / fresh frontmatter / tag 单数） |
| 2026-12-24 | 同步插件 v0.9.0：心情标签 ↔ 日记 tags 同步（保存心情把标签写进当天笔记 tags） |
| 2026-12-21 | 同步插件 v0.8.5：字号统一到 Obsidian `--font-ui-*` 变量 + 字重变量 |
| 2026-12-21 | 同步插件 v0.8.4：近 7 天心情条英文星期改横向（去 vertical-rl），卡片 max-width 66px |
| 2026-12-21 | 同步插件 v0.8.3：近 7 天心情条星期标签改英文（Sun/Mon/…） |
| 2026-12-21 | 同步插件 v0.8.2：近 7 天心情卡片收窄（max-width 52px）+ 星期字号加大 |
| 2026-12-21 | 同步插件 v0.8.1：近 7 天心情条改矩形卡片（左竖排星期 / 右表情） |
| 2026-12-21 | 同步插件 v0.8.0：内置 SVG banner 8 → 28 张（新增 20 张风景渐变） |
| 2026-12-21 | 同步插件 v0.7.0：Banner 支持（`banner:` frontmatter → 日历缩略图）、内置 8 张 SVG banner、设置页默认 Banner + 图库；fixture 加 2 条 banner；verify 26 PASS |
| 2027-01-01 | 清理与插件测试无关的开发脚手架：删除 `scripts/`、`package.json`、`README.md`（说明文档归档到插件仓库 `docs/TEST-VAULT.md`）；同步/自检脚本挪到插件仓库 `tools/vault/`，命令改为 `npm run vault:sync` / `npm run vault:verify` |
| 2027-01-01 | 顺便修掉 v0.6.3 那次 UI 测试误输入留下的夹具污染：`2025/12/2025-12-20.md` 正文恢复了原句（重复插入的乱码文字删掉） |
| 2027-01-01 | 同步插件 v0.9.2：新建日记「随机 Banner」（defaultBanner 下拉新增「随机」）；实机验证后夹具与 data.json 已还原 |
| 2027-01-01 | 同步插件 v0.9.3：心情颜色可自定义（默认改「绿→红」）；实机验证后 data.json 已还原 |
| 2027-01-01 | 同步插件 v0.9.4：心情颜色实时生效（筛选 chip 色点 / `onExternalSettingsChange`）+ 设置页原地更新；实机验证后 data.json 已还原为用户自己的状态 |
| 2027-01-01 | 同步插件 v0.9.5：卡片摘要清洗（任务列表方括号 / 表格 / 分割线 / 重复标题）；实机验证后未改动夹具 |
| 2027-01-01 | 同步插件 v0.9.6：下拉框统一、Banner 图库折叠、导入不重建设置页；本轮未做实机 UI 验证（用户正在操作电脑） |
