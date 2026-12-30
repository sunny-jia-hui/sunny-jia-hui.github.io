#!/usr/bin/env node
/**
 * SVG → PNG 渲染工具（@resvg/resvg-js，无需浏览器）
 *
 * 用法：
 *   node scripts/render-svg.mjs <文件.svg | 目录> [输出宽度px]
 * 目录模式：把目录下所有 *.svg 渲染成同名 .png（不传宽度则保持 SVG 原尺寸）。
 */
import { Resvg } from '@resvg/resvg-js';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const FONT_CANDIDATES = [
  // Windows
  'C:/Windows/Fonts/NotoSerifSC-VF.ttf',
  'C:/Windows/Fonts/NotoSansSC-VF.ttf',
  'C:/Windows/Fonts/msyh.ttc',
  'C:/Windows/Fonts/msyhbd.ttc',
  'C:/Windows/Fonts/msyhl.ttc',
  'C:/Windows/Fonts/simhei.ttf',
  'C:/Windows/Fonts/STKAITI.TTF',
  'C:/Windows/Fonts/STZHONGS.TTF',
  'C:/Windows/Fonts/georgia.ttf',
  'C:/Windows/Fonts/georgiab.ttf',
  'C:/Windows/Fonts/consola.ttf',
  'C:/Windows/Fonts/consolab.ttf',
  // macOS
  '/System/Library/Fonts/PingFang.ttc',
  '/System/Library/Fonts/Supplemental/Songti.ttc',
  // Linux
  '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
  '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',
];

const fontFiles = FONT_CANDIDATES.filter((f) => existsSync(f));

/** 把 SVG 字符串渲染成 PNG 文件 */
export function renderSvg(svg, outPath, width) {
  const resvg = new Resvg(svg, {
    fitTo: width ? { mode: 'width', value: Number(width) } : { mode: 'original' },
    font: {
      fontFiles,
      loadSystemFonts: true,
      defaultFontFamily: 'Microsoft YaHei',
    },
  });
  writeFileSync(outPath, resvg.render().asPng());
  return outPath;
}

function main() {
  const target = process.argv[2];
  const width = process.argv[3];
  if (!target || !existsSync(target)) {
    console.error('用法: node scripts/render-svg.mjs <文件.svg|目录> [输出宽度px]');
    process.exit(1);
  }
  const st = statSync(target);
  const files = st.isDirectory()
    ? readdirSync(target)
        .filter((f) => extname(f).toLowerCase() === '.svg')
        .map((f) => join(target, f))
    : [target];
  for (const f of files) {
    const out = f.replace(/\.svg$/i, '.png');
    renderSvg(readFileSync(f, 'utf8'), out, width);
    console.log('✓', out);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
