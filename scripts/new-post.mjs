#!/usr/bin/env node
/**
 * 新建一篇每日博客：生成 md 骨架 + 封面图（SVG + PNG）
 *
 * 用法：
 *   node scripts/new-post.mjs --slug "agents-set-goals" --title "标题"
 *        [--desc "一句话摘要"] [--tags "Agent,思考"] [--date 2026-12-30]
 *        [--variant rings|dots|flow|bars] [--cover-only]
 * 产出：
 *   src/content/posts/<date>-<slug>.md
 *   public/images/<date>-<slug>/cover.{svg,png}
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { generateCover } from './make-cover.mjs';

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      out[key] = next && !next.startsWith('--') ? (i++, next) : true;
    }
  }
  return out;
}

function todayLocal() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const args = parseArgs(process.argv.slice(2));
if (!args.slug || !args.title) {
  console.error(
    '用法: node scripts/new-post.mjs --slug <slug> --title "标题" [--desc "..."] [--tags "a,b"] [--date YYYY-MM-DD] [--variant rings|dots|flow|bars] [--cover-only]',
  );
  process.exit(1);
}

const date = String(args.date || todayLocal());
const slug = String(args.slug)
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '');
if (!slug) {
  console.error('slug 只能包含字母、数字、连字符');
  process.exit(1);
}

const id = `${date}-${slug}`;
const postPath = join('src', 'content', 'posts', `${id}.md`);
const imgDir = join('public', 'images', id);
const tags = args.tags
  ? String(args.tags)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : [];
const desc = args.desc ? String(args.desc) : '';

mkdirSync(imgDir, { recursive: true });

// 期号 = 已有文章数（不算今天这篇）+ 1
const existing = existsSync('src/content/posts')
  ? readdirSync('src/content/posts').filter((f) => f.endsWith('.md') && f !== `${id}.md`).length
  : 0;
const issue = existing + 1;

if (!args['cover-only']) {
  if (existsSync(postPath)) {
    console.error(`文章已存在：${postPath}（想只重做封面请加 --cover-only）`);
    process.exit(1);
  }
  const tagYaml = JSON.stringify(tags);
  const md = `---
title: ${JSON.stringify(String(args.title))}
date: ${date}
description: ${JSON.stringify(desc)}
tags: ${tagYaml}
cover: /images/${id}/cover.png
---

TODO：正文占位。写完后删掉这一行和下面的提示。

<!--
写作提醒：
1. 开头用具体场景/问题切入，别写"最近…火了"。
2. 2~4 个 ## 小标题，结尾落在自己的判断上。
3. 引用的事实先搜索核实。
4. 至少一张正文配图（fig-1.svg → fig-1.png），用下面的格式插入：
<figure>
  <img src="/images/${id}/fig-1.png" alt="配图说明" />
  <figcaption>图 1：配图说明</figcaption>
</figure>
-->
`;
  writeFileSync(postPath, md, 'utf8');
  console.log('✓', postPath);
}

const res = generateCover({
  slug: id,
  title: String(args.title),
  date,
  issue,
  tags,
  variant: args.variant,
});
console.log('✓', res.svgPath);
console.log('✓', res.pngPath);
console.log(`\n文章 id：${id}（期号 No.${String(issue).padStart(3, '0')}）`);
console.log(`正文配图目录：${imgDir}`);
