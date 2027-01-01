<div align="center">

# 🗓️ A Timeline

**把每天的 Markdown 笔记变成可视化日历、可搜索的时间线与心情记录器。**

Turn a folder of daily notes into a calendar, a searchable timeline and a mood tracker.

[![Version](https://img.shields.io/badge/version-0.9.11-4c8bf5)](https://github.com/codel6i/obsidian-a-timeline/releases)
[![Obsidian](https://img.shields.io/badge/Obsidian-%E2%89%A5%201.7.2-7c3aed?logo=obsidian&logoColor=white)](https://obsidian.md)
[![License](https://img.shields.io/badge/license-MIT-2ea44f)](LICENSE)

[功能](#-功能) · [安装](#-安装) · [使用](#-使用) · [联系](#-联系)

<img src="docs/images/timeline.png" alt="A Timeline 时间线视图" width="100%">

</div>

---

## ✨ 功能

| 模块 | 你能做什么 |
| :--- | :--- |
| 📅 **日历** | 月历格子上看心情色点、封面缩略图、`+1` 多篇角标；`‹ ›` 翻月、「今天」回当月；方向键 / `Enter` / `M` 全键盘操作；底部「往年今日」 |
| 🕰 **时间线** | 按字数起伏的曲线轨道 + 左右交替卡片，一键切回列表；搜索标题 / 正文 / 标签，按日期、心情、收藏、标签、封面筛选 |
| 😊 **心情** | 五级心情 + 8 个预设标签 + 备注；保存时标签自动写进当天笔记的 `tags` |
| 🖼 **Banner** | 内置 28 张 SVG 封面（`a-timeline:<id>`），也支持本地图片 / URL；新建日记可设固定或**随机** banner |
| 📝 **新建日记** | 点日历上的空日期按模板新建，自动建年 / 月子目录 |

## 📦 安装

- **社区插件市场（推荐）**：设置 → 第三方插件 → 浏览 → 搜索 `A Timeline` → 安装 → 启用
- **BRAT**：添加 `codel6i/obsidian-a-timeline`
- **手动**：下载 Release 里的 `main.js`、`manifest.json`、`styles.css`，放进 `<vault>/.obsidian/plugins/a-timeline/` 后启用

## 🚀 使用

**1 · 打开** — 点左侧功能区的日历图标，或 `Ctrl/Cmd + P` 搜 `A Timeline`

<img src="docs/images/open-calendar.gif" alt="从功能区打开日历" width="820">

**2 · 日历** — 点日期打开 / 新建当天日记；格子右下角 `＋` / `✎` 记或改心情

<img src="docs/images/calendar.png" alt="日历侧栏" width="420">

**3 · 记心情** — 五级心情 + 标签 + 备注，标签会同步进当天笔记的 `tags`

<img src="docs/images/record-mood.gif" alt="记录心情" width="820">

**4 · 时间线与搜索** — 搜索标题 / 正文 / 标签，多维筛选；右上角切换「轨道 ⇄ 列表」

<img src="docs/images/search.gif" alt="搜索与筛选" width="820">

**5 · 设置** — 界面语言、每周起始日、日记目录与日期格式、模板、默认 Banner、**心情颜色**、显示开关

<img src="docs/images/settings.png" alt="设置页" width="560">

<details>
<summary>📝 日记笔记约定（属性全部可选，不写也能用）</summary>

只要文件名或 frontmatter 里能看出日期，这篇笔记就会被日历与时间线收进去。下面的属性都可以不写，写了才会生效：

```yaml
---
date: 2026-12-19        # 属于哪一天；不写就从文件名解析
title: 冬日散步          # 标题：显示在侧边栏日历的日期格里，也是时间线卡片的标题
tags: [walk, 生活]      # 标签：时间线「全部标签」筛选与搜索都用它
favorite: true          # 收藏：卡片上出星标，可按「收藏」筛选
cover: assets/cover.jpg # 封面：日历格背景图 + 卡片缩略图
banner: a-timeline:sea  # 封面优先用 banner：内置图 id / ![[x.svg]] / 图片 URL
excerpt: 今日小结        # 自定义卡片摘要；不写就自动取正文前 140 字
---
```

| 属性 | 作用 | 在哪能看到 |
| :--- | :--- | :--- |
| `date` | 这条笔记算哪一天（`2026-12-19` 这类写法；字段名可在设置里改） | 日历格的位置、时间线的月份分组；不写就从文件名解析 |
| `title` | 标题。不写：先用正文第一个 `# 标题`，再退回文件名 | **侧边栏日历的日期格里那行小字**（打开「显示日记摘要」时，就是上图里的「新的一年」）、时间线卡片标题、「往年今日」列表 |
| `tags` | 标签，也认单数 `tag`；正文里的 `#标签` 同样计入 | 时间线「全部标签」下拉与搜索；心情弹窗保存的标签会自动写进这里 |
| `favorite` | 收藏，也认 `starred` / `star` | 卡片标题旁的星标、时间线「收藏」筛选 |
| `cover` | 封面图，也认 `image` / `thumbnail` | 日历格背景（「显示封面图片」开着时）、时间线卡片缩略图 |
| `banner` | 封面，**优先于 `cover`**：`a-timeline:<内置图 id>`、`![[本地图片.svg]]` 或图片 URL | 同上；设置里「新建日记默认 Banner」写的就是它 |
| `excerpt` | 卡片摘要，也认 `summary`；写了就盖过自动摘要 | 时间线卡片摘要、「往年今日」列表 |

> 同一日期格里的那行小字就是当天笔记的 `title`；同一天有多篇时取其中一篇，多出来的篇数用角标 `+1` 标出（可在设置里关掉）。

心情数据存在 `Timeline/timeline-metadata.json`（可在设置里改）；日记正文始终是普通 Markdown，插件不会改它。

</details>

## 💬 联系

有想法或者问题可以通过邮箱沟通：**2537229297@qq.com**

## 🛠 开发

`npm install` → `npm run check` → `npm run build`

架构 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) · 变更 [docs/CHANGELOG.md](docs/CHANGELOG.md) · 测试 [docs/TESTING.md](docs/TESTING.md) / [docs/TEST-REPORT.md](docs/TEST-REPORT.md) · 测试库 [docs/TEST-VAULT.md](docs/TEST-VAULT.md)

---

<div align="center">
<sub>如果这个小插件对你有帮助，欢迎去仓库点个 ⭐</sub>
</div>

MIT License
