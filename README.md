# AI 手记 — 每日 AI 博客

每天一篇 AI 博客：有观点、有配图、像手敲的。Astro 静态站，构建产物在 `dist/`，可直接丢到 GitHub Pages / Vercel / Netlify / 任意静态托管。

## 快速开始

```bash
npm install
npm run dev      # 本地预览 http://localhost:4321
npm run build    # 构建到 dist/
```

## 每天写一篇

**方式 A：手动（推荐）** —— 在 Claude Code 里进入本目录，敲：

```
/daily-post
```

流程：选题（读 `topics.md` + 搜最近 AI 热点）→ 建稿+生成封面 → 写 1200~2200 字正文 → 画 1~2 张正文配图并看图自检 → `npm run build` 验证 → 更新 `topics.md`。写作风格与配图规范都在 `CLAUDE.md` 里，会自动生效。

**方式 B：定时自动** —— 注册 Windows 计划任务，每天固定时间自动写：

```powershell
# 默认每天 21:30，可加 -At "09:00" 改时间
powershell -ExecutionPolicy Bypass -File scripts\install-daily-task.ps1
```

需要 Claude Code 有可用登录态，或在项目根目录建 `.env.daily`（一行 `ANTHROPIC_AUTH_TOKEN=xxx`，已被 `.gitignore` 忽略）。日志在 `logs/daily-YYYY-MM-DD.log`。卸载加 `-Remove`。

**方式 C：手动但只做一部分** ——

```bash
# 只新建一篇骨架 + 封面
node scripts/new-post.mjs --slug "topic-slug" --title "文章标题" --tags "Agent,思考" --desc "一句话摘要"
# 配图 SVG 画好后渲染 PNG
node scripts/render-svg.mjs public/images/2026-12-30-topic-slug
```

## 目录结构

```
src/content/posts/        文章（YYYY-MM-DD-slug.md，Markdown）
public/images/<文章id>/   封面 cover.{svg,png} + 正文配图 fig-*.{svg,png}
scripts/
  new-post.mjs            新建文章骨架 + 自动封面
  make-cover.mjs          封面生成器（4 种插画风格：rings / dots / flow / bars）
  render-svg.mjs          SVG → PNG（resvg，无浏览器依赖，中文字体已配好）
  install-daily-task.ps1  注册/卸载 Windows 每日计划任务
  run-daily.ps1           计划任务调用入口
.claude/commands/daily-post.md   每日写稿流程（/daily-post）
CLAUDE.md                 写作风格 + 配图规范（Claude 每次都会读）
topics.md                 选题库
```

## 上线：GitHub Pages

1. 确认 `astro.config.mjs` 里的 `site` 是 `https://<你的GitHub用户名>.github.io`（目前按 `sunny-jia-hui` 填的）。
2. 在 GitHub 新建 **Public** 仓库，名字叫 `<你的GitHub用户名>.github.io`（例如 `sunny-jia-hui.github.io`）。
3. 本地推送：

   ```bash
   git remote add origin https://github.com/<用户名>/<用户名>.github.io.git
   git push -u origin main
   ```

4. 打开仓库 **Settings → Pages → Build and deployment → Source**，选 **GitHub Actions**（只需设一次）。
5. 等 Actions 里的 `Deploy to GitHub Pages` 跑完（约 1 分钟），访问 `https://<用户名>.github.io`。

之后每次 `git push`（包括每天写完博客 `git add -A && git commit && git push`）都会自动构建上线。

已自带：RSS（`/rss.xml`）、sitemap（`/sitemap.xml`）、robots.txt、404 页、分享卡片（og:image）、canonical、BlogPosting 结构化数据。

上线前想改的：

- `src/data/site.ts`：站点名 / 作者名 / 简介
- `src/pages/about.astro`：关于页正文
