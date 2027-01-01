# A Timeline

> 把每天的 Markdown 笔记变成**可视化日历**、**可搜索的时间线**和**心情记录器**。  
> Turn a folder of daily notes into a calendar, a searchable timeline and a mood tracker.

![A Timeline](docs/images/timeline.png)

## 功能

- **日历** — 月历网格 + 心情色点 + 封面缩略图 + 同日多篇角标 + 「往年今日」；方向键 / Enter / M 键盘操作。
- **时间线** — 按字数起伏的曲线轨道 + 左右交替卡片，可切列表、搜索、按日期 / 心情 / 收藏 / 标签 / 封面筛选。
- **心情记录** — 五级心情 + 标签 + 备注；保存后标签自动写进当天笔记的 `tags`。
- **Banner** — 内置 28 张 SVG 封面，`banner: a-timeline:<id>` 即可；新建日记可设固定或**随机** banner。
- **新建日记** — 点日历上的空日期按模板创建，支持 `YYYY/MM/YYYY-MM-DD` 这类嵌套路径。

## 安装

1. **社区插件市场（推荐）**：设置 → 第三方插件 → 浏览 → 搜索 `A Timeline` → 安装 → 启用。
2. **手动**：把 `main.js`、`manifest.json`、`styles.css` 放进 `<vault>/.obsidian/plugins/a-timeline/`，再在「第三方插件」里启用。
3. **BRAT**：添加 `codel6i/obsidian-a-timeline`。

## 使用

**1. 打开** — 点左侧功能区的日历图标，或 `Ctrl/Cmd + P` 搜 `A Timeline`。

![从功能区打开日历](docs/images/open-calendar.gif)

![命令面板里的 A Timeline 命令](docs/images/command-palette.png)

**2. 日历** — 点日期打开 / 新建当天日记；格子右下角 ＋ / ✎ 记录或修改心情；`‹ 月份 ›` 翻月，「今天」回到当月。

![日历](docs/images/calendar.png)

**3. 记录心情** — 五级心情 + 标签 + 备注；保存后标签会写进当天笔记的 `tags`。

![记录心情](docs/images/record-mood.gif)

**4. 时间线与搜索** — 搜索标题 / 正文 / 标签，按日期范围、心情、收藏、标签、封面筛选；右上角切换「轨道 ⇄ 列表」。

![搜索](docs/images/search.gif)

**5. 设置** — 界面语言、每周起始日、日记目录、日期格式、模板、默认 Banner、显示开关、导入导出。

![设置](docs/images/settings.png)

### 日记笔记约定（全部可选）

```yaml
---
date: 2026-12-19        # 也可由文件名识别
title: 冬日散步
tags: [walk, 生活]
favorite: true
cover: assets/cover.jpg
banner: a-timeline:sea  # 内置图 id / ![[x.svg]] / 图片 URL
excerpt: 今日小结
---
```

心情数据存在 `Timeline/timeline-metadata.json`（可在设置里改）；日记正文是普通 Markdown，插件不会改正文。

## 联系

有想法或者问题可以通过邮箱沟通：**2537229297@qq.com**

## 开发

`npm install` → `npm run check`（tsc + 270 个用例）→ `npm run build`。  
架构 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) · 变更 [docs/CHANGELOG.md](docs/CHANGELOG.md) · 测试 [docs/TESTING.md](docs/TESTING.md) / [docs/TEST-REPORT.md](docs/TEST-REPORT.md) · 测试库 [docs/TEST-VAULT.md](docs/TEST-VAULT.md)

MIT License
