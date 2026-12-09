# 尼康云创色彩方案 · Nikon Imaging Cloud Recipes

浏览、筛选、收藏尼康云创（Nikon Imaging Cloud）公开的创作者色彩方案。非官方项目。

Next.js 16 · Tailwind CSS 4 · shadcn/ui（Base UI）· Motion · next-themes · zod · Vitest

## 常用命令

```bash
pnpm dev       # 本地开发 http://localhost:3000
pnpm scrape    # 抓取最新方案，写入 src/data/recipes.json（约 2 分钟）
pnpm import:serbanjpg  # 从 src/static/offline 导入第三方 NP3（需 macOS 的 sips 压缩图片）
pnpm test      # 单元测试
pnpm build     # 生产构建
```

## 数据从哪来

只用官网公开页面本身调用、无需登录的两个接口：

- `GET https://api.user.ir.imagingcloud.nikon.com/info/creator`：创作者及其方案列表
- `GET https://api.user.ir.imagingcloud.nikon.com/publicrecipe/{owner}/{id}`：单个方案的参数、EXIF、说明

`scripts/fetch-recipes.ts` 用 zod 校验接口返回，并读取每张样片 JPEG 的头部来获得尺寸，以便瀑布流提前占位、不跳版。失败超过 10% 时不会覆盖已有数据。
`.github/workflows/scrape.yml` 每天 09:17（北京时间）运行一次，方案有变化才提交。

## 样片

官方样片地址带 CloudFront 签名，**约 1 小时过期**，所以不存储。
`/api/thumb/[owner]/[id]` 会实时换取签名地址并代理图片，返回长缓存头（浏览器 1 天、CDN 30 天）。
上游接口单次要 1–7 秒，部署在带 CDN 的平台上（如 Vercel）后，每张图只有第一次访问会慢。

## 第三方滤镜

"第三方滤镜"分类收录 SerbanJPG（Mihai Șerban）的 37 个 `.NP3` 方案，来源是 serbanjpg.com 帖子的离线副本。导入后离线副本已不在仓库里；要重新导入，把它放回 `src/static/offline` 再运行 `pnpm import:serbanjpg`。
`scripts/import-serbanjpg.ts` 会解析帖子、按方案挑选样片（压缩到 1000px 后放进 `public/third-party/`）、复制 NP3，并生成 `src/data/third-party.json`；中文简介写在 `scripts/serbanjpg-meta.ts`。
照片与 NP3 版权归原作者，仅供个人使用。

## 目录

```text
scripts/fetch-recipes.ts        每日抓取脚本（Node 直接运行 TS）
src/data/recipes.json           抓取结果
src/lib/recipes/                数据转换、筛选/分组、展示逻辑（含测试）
src/hooks/                      useRecipeFilters（URL 状态）、useWishlist（localStorage）
src/components/recipes/         瀑布流、卡片、详情、工具栏、待装清单
src/app/api/thumb/              样片代理
```

筛选、排序、分组和当前打开的方案都保存在 URL 里，可以直接分享链接。
