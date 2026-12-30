/** 把 frontmatter 的日期格式化为 2026.12.30（按 UTC 取，避免时区把日期拨偏） */
export function fmtDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

/** 粗略估算中文阅读时长：中文 380 字/分钟，英文单词 220 词/分钟 */
export function readingMinutes(body: string | undefined): number {
  if (!body) return 1;
  const cjk = (body.match(/[㐀-鿿豈-﫿]/g) ?? []).length;
  const words = (body.replace(/[㐀-鿿豈-﫿]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 380 + words / 220));
}
