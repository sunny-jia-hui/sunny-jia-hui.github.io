#!/usr/bin/env node
/**
 * 生成文章封面（1600×900，SVG + PNG 同时落盘）
 *
 * 用法：
 *   node scripts/make-cover.mjs --slug 2026-12-30-xxx --title "标题" [--date 2026-12-30]
 *        [--issue 1] [--tags "Agent,OpenAI"] [--variant rings|dots|flow|bars]
 * 输出：public/images/<slug>/cover.svg + cover.png
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderSvg } from './render-svg.mjs';

const W = 1600;
const H = 900;

const PALETTES = [
  { a: '#e0583a', b: '#e9a23b' }, // 朱砂 + 琥珀
  { a: '#5e8fd6', b: '#e0583a' }, // 靛蓝 + 朱砂
  { a: '#4f9d7e', b: '#e6c15a' }, // 松绿 + 麦黄
  { a: '#c76bb0', b: '#56a3a6' }, // 紫 + 青
  { a: '#e0583a', b: '#56a3a6' }, // 朱砂 + 青
];

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 粗估文字宽度（em) */
function charWidth(ch) {
  const code = ch.codePointAt(0);
  if (code >= 0x2e80) return 1.0;
  if (/[A-Z]/.test(ch)) return 0.68;
  if (/[a-z]/.test(ch)) return 0.54;
  if (/[0-9]/.test(ch)) return 0.6;
  if (ch === ' ') return 0.3;
  return 0.42;
}

function textWidth(str, fontSize) {
  let w = 0;
  for (const ch of str) w += charWidth(ch);
  return w * fontSize;
}

const NO_LINE_START = '，。、；：？！）》」』”’·,.;:?!)]}';

/** 按最大宽度折行（中文任意处可断，英文按词断，行首避开标点） */
function wrapText(text, fontSize, maxWidth) {
  const lines = [];
  let line = '';
  let width = 0;
  const tokens = [];
  // 把连续的 ASCII 非空白字符合成一个 token，其余（含中文）单字成 token
  let buf = '';
  for (const ch of text) {
    if (/[\x21-\x7e]/.test(ch)) {
      buf += ch;
    } else {
      if (buf) {
        tokens.push(buf);
        buf = '';
      }
      if (ch.trim()) tokens.push(ch);
      else if (ch === ' ') tokens.push(' ');
    }
  }
  if (buf) tokens.push(buf);

  for (const tk of tokens) {
    const tkW = textWidth(tk, fontSize);
    if (line && width + tkW > maxWidth) {
      if (tk.length === 1 && NO_LINE_START.includes(tk)) {
        // 行首禁则：把标点拍在上一行末尾
        line += tk;
        lines.push(line);
        line = '';
        width = 0;
        continue;
      }
      lines.push(line.trimEnd());
      line = '';
      width = 0;
    }
    line += tk;
    width += tkW;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

/** 选一个能把标题塞进 ≤ maxLines 行的字号 */
function fitTitle(title, maxWidth, maxLines = 3) {
  const sizes = [104, 96, 88, 80, 74, 68, 62, 56, 50, 46];
  for (const size of sizes) {
    const lines = wrapText(title, size, maxWidth);
    if (lines.length <= maxLines) return { size, lines };
  }
  // 太长就截断成 3 行，末尾加省略号
  const size = 46;
  const lines = wrapText(title, size, maxWidth).slice(0, maxLines);
  lines[lines.length - 1] = lines[lines.length - 1].slice(0, -1) + '…';
  return { size, lines };
}

/* ---------- 四种右侧插画风格 ---------- */

function artRings(rnd, pal, fx, fy, fw, fh) {
  const cx = fx + fw * (0.35 + rnd() * 0.3);
  const cy = fy + fh * (0.35 + rnd() * 0.3);
  let out = '';
  const count = 8;
  for (let i = count; i >= 1; i--) {
    const r = i * (fw * 0.085);
    const isAccent = i % 3 === 1;
    const color = isAccent ? pal.a : i % 3 === 2 ? pal.b : '#f6f1e6';
    const op = isAccent ? 0.9 : (0.34 - i * 0.025).toFixed(2);
    const sw = isAccent ? 3.5 : 1.6;
    out += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="${color}" stroke-width="${sw}" opacity="${Math.max(op, 0.14)}"/>`;
  }
  // 实心小圆点
  const ang = rnd() * Math.PI * 2;
  const rr = fw * 0.34;
  out += `<circle cx="${(cx + Math.cos(ang) * rr).toFixed(0)}" cy="${(cy + Math.sin(ang) * rr).toFixed(0)}" r="22" fill="${pal.a}"/>`;
  out += `<circle cx="${(cx - Math.cos(ang) * rr * 0.72).toFixed(0)}" cy="${(cy - Math.sin(ang) * rr * 0.72).toFixed(0)}" r="10" fill="${pal.b}"/>`;
  return out;
}

function artDots(rnd, pal, fx, fy, fw, fh) {
  const cols = 12;
  const rows = 13;
  const pad = 56;
  const gapX = (fw - pad * 2) / (cols - 1);
  const gapY = (fh - pad * 2) / (rows - 1);
  const f1 = 0.55 + rnd() * 0.5;
  const f2 = 0.45 + rnd() * 0.5;
  const phase = rnd() * Math.PI * 2;
  let out = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = Math.abs(Math.sin(c * f1 + r * f2 + phase) * Math.cos(r * 0.35 - c * 0.22 + phase));
      const rad = 1.6 + v * 8.5;
      let color = '#f6f1e6';
      let op = 0.22;
      if (v > 0.78) {
        color = pal.a;
        op = 0.95;
      } else if (v > 0.52) {
        color = pal.b;
        op = 0.75;
      }
      const x = fx + pad + c * gapX;
      const y = fy + pad + r * gapY;
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${color}" opacity="${op}"/>`;
    }
  }
  return out;
}

function artFlow(rnd, pal, fx, fy, fw, fh) {
  const lines = 15;
  let out = '';
  for (let i = 0; i < lines; i++) {
    const y0 = fy + (fh / (lines - 1)) * i;
    const bend = (rnd() - 0.5) * 220;
    const bend2 = (rnd() - 0.5) * 220;
    const accent = i === Math.floor(3 + rnd() * (lines - 6)) || i === lines - 1 - Math.floor(2 + rnd() * 4);
    const color = accent ? pal.a : i % 5 === 0 ? pal.b : '#f6f1e6';
    const op = accent ? 0.9 : i % 5 === 0 ? 0.5 : 0.16;
    const sw = accent ? 3 : i % 5 === 0 ? 2 : 1.4;
    out += `<path d="M ${fx - 40} ${y0.toFixed(0)} C ${(fx + fw * 0.32).toFixed(0)} ${(y0 + bend).toFixed(0)}, ${(fx + fw * 0.66).toFixed(0)} ${(y0 + bend2).toFixed(0)}, ${fx + fw + 40} ${y0.toFixed(0)}" fill="none" stroke="${color}" stroke-width="${sw}" opacity="${op}"/>`;
  }
  // 沿线点缀两个圆点
  for (let k = 0; k < 3; k++) {
    const x = fx + fw * (0.2 + rnd() * 0.6);
    const y = fy + fh * (0.15 + rnd() * 0.7);
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(6 + rnd() * 7).toFixed(0)}" fill="${k === 0 ? pal.a : pal.b}" opacity="0.95"/>`;
  }
  return out;
}

function artBars(rnd, pal, fx, fy, fw, fh) {
  const n = 9;
  const pad = 62;
  const gap = (fw - pad * 2) / n;
  const bw = gap * 0.52;
  let out = '';
  for (let i = 0; i < n; i++) {
    const h = fh * (0.18 + rnd() * 0.62);
    const x = fx + pad + i * gap + (gap - bw) / 2;
    const y = fy + fh - pad - h;
    const isAccent = i === n - 2 || rnd() > 0.78;
    const color = isAccent ? pal.a : i % 3 === 0 ? pal.b : '#f6f1e6';
    const op = isAccent ? 0.92 : i % 3 === 0 ? 0.55 : 0.16;
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="10" fill="${color}" opacity="${op}"/>`;
    out += `<circle cx="${(x + bw / 2).toFixed(1)}" cy="${(y - 22).toFixed(1)}" r="${isAccent ? 7 : 3.5}" fill="${isAccent ? pal.b : '#f6f1e6'}" opacity="${isAccent ? 0.95 : 0.35}"/>`;
  }
  // 底线
  out += `<line x1="${fx + pad - 16}" y1="${fy + fh - pad + 14}" x2="${fx + fw - pad + 16}" y2="${fy + fh - pad + 14}" stroke="#f6f1e6" stroke-width="1.5" opacity="0.3"/>`;
  return out;
}

const VARIANTS = { rings: artRings, dots: artDots, flow: artFlow, bars: artBars };
const VARIANT_NAMES = Object.keys(VARIANTS);

/* ---------- 封面 SVG ---------- */

export function coverSvg({ title, date, issue, tags = [], variant, author = 'shaojiahui' }) {
  const seed = hashString(`${title}|${date}`);
  const rnd = mulberry32(seed);
  const pal = PALETTES[seed % PALETTES.length];
  const vname = variant || VARIANT_NAMES[Math.floor(rnd() * VARIANT_NAMES.length)];

  const fx = 948;
  const fy = 140;
  const fw = 560;
  const fh = 600;

  const { size: tSize, lines } = fitTitle(title, 792, 3);
  const lineH = Math.round(tSize * 1.3);
  const blockH = lines.length * lineH;
  const top = 452 - blockH / 2;
  const titleSvg = lines
    .map(
      (ln, i) =>
        `<text x="92" y="${(top + tSize * 0.84 + i * lineH).toFixed(0)}" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-weight="700" font-size="${tSize}" fill="#f6f1e6" letter-spacing="1">${esc(ln)}</text>`,
    )
    .join('\n  ');

  const underlineY = top + blockH + 2;
  const dateStr = String(date).replaceAll('-', '.');

  // 右上角期号
  const issueStr = `No.${String(issue ?? 1).padStart(3, '0')}`;

  // 底部标签 chips（右对齐）
  let chips = '';
  {
    const shown = tags.slice(0, 3).map((t) => `#${t}`);
    const fs = 19;
    const padX = 13;
    const chipH = 36;
    let total = 0;
    const widths = shown.map((t) => textWidth(t, fs) + padX * 2);
    widths.forEach((w) => (total += w + 10));
    total -= 10;
    let cx = 1508 - total;
    shown.forEach((t, i) => {
      chips += `<rect x="${cx.toFixed(0)}" y="778" width="${widths[i].toFixed(0)}" height="${chipH}" rx="18" fill="#ffffff" fill-opacity="0.04" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1"/>`;
      chips += `<text x="${(cx + padX).toFixed(0)}" y="${778 + 25}" font-family="Consolas, Microsoft YaHei, monospace" font-size="${fs}" fill="#cfc6b4">${esc(t)}</text>`;
      cx += widths[i] + 10;
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glowA" cx="78%" cy="18%" r="55%">
      <stop offset="0%" stop-color="${pal.a}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${pal.a}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="8%" cy="96%" r="45%">
      <stop offset="0%" stop-color="${pal.b}" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="${pal.b}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="frameGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#221d17"/>
      <stop offset="100%" stop-color="#161310"/>
    </linearGradient>
    <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="55%" stop-color="#14110e" stop-opacity="0"/>
      <stop offset="100%" stop-color="#14110e" stop-opacity="0.55"/>
    </linearGradient>
    <clipPath id="artClip">
      <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="26"/>
    </clipPath>
  </defs>

  <rect width="${W}" height="${H}" fill="#14110e"/>
  <rect width="${W}" height="${H}" fill="url(#glowA)"/>
  <rect width="${W}" height="${H}" fill="url(#glowB)"/>

  <!-- 背景细网格 -->
  <g opacity="0.05" stroke="#f6f1e6" stroke-width="1">
    ${Array.from({ length: 17 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H}"/>`).join('')}
    ${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="${W}" y2="${i * 100}"/>`).join('')}
  </g>

  <!-- 顶栏 -->
  <rect x="92" y="70" width="14" height="14" rx="3" fill="${pal.a}"/>
  <text x="122" y="85" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-weight="700" font-size="23" fill="#f6f1e6" letter-spacing="2">AI 手记</text>
  <text x="238" y="84" font-family="Consolas, monospace" font-size="17" fill="#8f8676" letter-spacing="3">DAILY AI NOTES</text>
  <text x="1508" y="85" text-anchor="end" font-family="Consolas, monospace" font-size="22" fill="${pal.a}" letter-spacing="1">${issueStr}</text>

  <!-- 标题 -->
  ${titleSvg}
  <rect x="92" y="${underlineY.toFixed(0)}" width="76" height="5" rx="2.5" fill="${pal.a}"/>

  <!-- 右侧插画 -->
  <g clip-path="url(#artClip)">
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#frameGrad)"/>
    ${VARIANTS[vname](rnd, pal, fx, fy, fw, fh)}
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#fadeBottom)"/>
  </g>
  <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="26" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1.5"/>

  <!-- 底部信息 -->
  <text x="92" y="806" font-family="Consolas, monospace" font-size="22" fill="#a89f8d" letter-spacing="1">${esc(dateStr)}</text>
  <text x="248" y="806" font-family="Consolas, monospace" font-size="22" fill="#6f675a">·</text>
  <text x="268" y="806" font-family="Consolas, monospace" font-size="22" fill="#6f675a" letter-spacing="1">${esc(author)}</text>
  ${chips}
</svg>`;
}

export function generateCover(opts) {
  const dir = join('public', 'images', opts.slug);
  mkdirSync(dir, { recursive: true });
  const svgPath = join(dir, opts.svgName || 'cover.svg');
  const pngPath = svgPath.replace(/\.svg$/, '.png');
  const svg = coverSvg(opts);
  writeFileSync(svgPath, svg, 'utf8');
  renderSvg(svg, pngPath);
  return { svgPath, pngPath };
}

/* ---------- CLI ---------- */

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

if (process.argv[1] && process.argv[1].endsWith('make-cover.mjs')) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.slug || !args.title) {
    console.error('用法: node scripts/make-cover.mjs --slug <slug> --title "标题" [--date YYYY-MM-DD] [--issue N] [--tags "a,b"] [--variant rings|dots|flow|bars]');
    process.exit(1);
  }
  const date = args.date || new Date().toISOString().slice(0, 10);
  const issue =
    args.issue ??
    Number(
      // 默认期号 = 已有文章数 + 1
      (await import('node:fs'))
        .readdirSync('src/content/posts')
        .filter((f) => f.endsWith('.md')).length + 1,
    );
  const res = generateCover({
    slug: args.slug,
    svgName: args.svgName,
    title: args.title,
    date,
    issue,
    tags: args.tags ? String(args.tags).split(',').map((s) => s.trim()).filter(Boolean) : [],
    variant: args.variant,
  });
  console.log('✓', res.svgPath);
  console.log('✓', res.pngPath);
}
