import { defineConfig } from 'astro/config';

// GitHub Pages 用户站：仓库名需为 <你的GitHub用户名>.github.io
// 如果 GitHub 用户名不是 shaojiahui，把下面的域名一起改掉（影响 RSS/sitemap/分享卡片）
export default defineConfig({
  site: 'https://sunny-jia-hui.github.io',
  markdown: {
    shikiConfig: { wrap: true },
  },
});
