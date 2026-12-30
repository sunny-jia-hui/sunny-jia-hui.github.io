# AI 手记 — 个人 AI 博客

每天一篇 AI 相关博客（Astro 静态站，部署产物在 `dist/`）。
文章在 `src/content/posts/YYYY-MM-DD-<slug>.md`，配图在 `public/images/YYYY-MM-DD-<slug>/`。

## 常用命令

- 新建文章 + 自动生成封面：`node scripts/new-post.mjs --slug <slug> --title "<标题>" --tags "a,b" --desc "<一句话摘要>"`
- 只重做封面：`node scripts/new-post.mjs --slug <slug> --title "<标题>" --cover-only [--variant rings|dots|flow|bars]`
- 渲染配图目录下所有 SVG → PNG：`node scripts/render-svg.mjs public/images/<文章id>`（第二参数可指定输出宽度）
- 构建验证：`npm run build`
- 本地预览：`npm run dev`（默认 http://localhost:4321）

每日写稿流程见 `.claude/commands/daily-post.md`（`/daily-post` 调用的就是它）。

---

## 写作风格（每篇必读）

**目标**：读起来像一个真实的 AI 从业者晚上回家随手敲出来的笔记，不是 AI 写的公众号文章。

### 必须做到

1. **第一人称，有具体的抓手**：一个具体场景、一次真实试用、一个数字、一个踩过的坑。细节要落地（"我照着官方 demo 复现的时候，第三步就卡住了"），不要停在"随着 AI 的发展……"。
2. **有明确观点**：文章要回答"我怎么看"。可以犹豫、可以两边不讨好，但必须有立场。至少有一两句让人想点头或者想反驳的话。
3. **像人写的不完美**：长短句交错，允许口语（"说实话""我一开始也这么觉得"），允许跑题一小段、自嘲一句，结尾不一定升华，可以戛然而止。
4. **以段落为主**：少用 bullet list；小标题 2~4 个，别每个都工整对仗、别都是四字词。
5. **中文为主，术语保留英文原词**（agent、token、context、prompt、tool use……），不要生硬翻译。
6. **观点和情绪大胆写**（那是博客的灵魂）；**事实和数字不要编**——引用新闻/数据前先 WebSearch 核实，正文里自然提来源即可，文末可附参考链接。

### 禁止（AI 腔）

- "在当今时代 / 随着……的发展 / 让我们一起 / 总而言之 / 综上所述 / 值得注意的是 / 不得不说 / 赋能 / 颠覆 / 重塑 / 生态位 / 席卷"
- 排比句、"不是…而是…"反复用、每段开头一个加粗小标题
- 工整的"首先/其次/最后""一方面/另一方面"
- 空洞正确的话（"AI 是一把双刃剑""我们要理性看待"）
- 破折号、感叹号、emoji 滥用
- 每个要点都写成 bullet list
- 标题党式的"深度解析""全解析""一文读懂"

### 篇幅

- 正文 1200~2200 字（不含代码/图片），阅读 4~7 分钟。
- 一篇只讲透一个点，别贪多。宁可小而真，不要大而空。

### Frontmatter 约定

```yaml
---
title: "..."
date: 2026-12-30          # 文章日期（决定排序和期号）
description: "一句话摘要，40 字以内"
tags: ["Agent", "OpenAI"]  # 2~3 个
cover: /images/2026-12-30-<slug>/cover.png
---
```

## 配图规范

每篇文章必须：**1 张封面 + 1~2 张正文配图**，缺图不许交稿。

### 封面
- 用 `scripts/new-post.mjs` 或 `scripts/make-cover.mjs` 自动生成（1600×900，深色编辑风格，右侧为抽象插画，四种 variant：rings / dots / flow / bars）。
- 封面不想要默认 variant 时可指定 `--variant` 换一种。
- 封面只放标题，不需要提"由脚本生成"。

### 正文配图
- 手写 SVG，放在 `public/images/<文章id>/` 下（`fig-1.svg`、`fig-2.svg`……），再用 `node scripts/render-svg.mjs <目录>` 渲染成同名 PNG，正文引用 PNG。
- 画布 1600×900；**浅色纸面风格**，与站点色调一致：
  - 背景 `#fffdf8`，主文字 `#1d1a16`，次级文字 `#5a544a`，强调色 `#c8452d`，辅助色 `#e9a23b` / `#4fa3a0`，细线 `#e3ddd0`
  - 字体统一 `font-family="Microsoft YaHei"`；代码/数字可用 `font-family="Consolas"`
- 内容必须来自正文：概念关系图 / 时间线 / 对比卡片 / 简单柱状图 / 流程图。**不要纯装饰**。
- 技术注意：
  - 不要用 `<foreignObject>`（resvg 不渲染 HTML）
  - 文字手工折行；中文按 1 字宽 ≈ 字号估算，留足边距（左右 ≥ 80px）
  - 坐标不用写死到像素级，但别让元素贴边或重叠
- 渲染后用 **Read 工具打开 PNG 看图检查**：文字有无溢出、重叠、截断、错位，配色是否协调。有问题改 SVG 重渲染。
- 正文插入格式：

```html
<figure>
  <img src="/images/<文章id>/fig-1.png" alt="配图说明" />
  <figcaption>图 1：配图说明</figcaption>
</figure>
```
