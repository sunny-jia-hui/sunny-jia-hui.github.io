/**
 * Giscus 评论配置（基于 GitHub Discussions，无后端）。
 *
 * 启用步骤（一次性，约 2 分钟）：
 * 1. GitHub 仓库 → Settings → General → Features → 勾选 Discussions。
 * 2. 打开 https://github.com/apps/giscus ，点 Install，选这个仓库授权。
 * 3. 打开 https://giscus.app ，填入仓库名 sunny-jia-hui/sunny-jia-hui.github.io，
 *    页面会自动生成 repoId 和 categoryId；把 categoryId 填到下面即可。
 *
 * categoryId 为空时文章页不会渲染评论区（不影响构建）。
 */
export const giscus = {
  repo: 'sunny-jia-hui/sunny-jia-hui.github.io',
  repoId: 'R_kgDOWnfkFQ',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWnfkFc4DOvrp',
};
