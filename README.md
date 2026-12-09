# 尼康云创色彩方案 · Nikon Imaging Cloud Recipes

浏览、筛选、收藏尼康云创（Nikon Imaging Cloud）公开的创作者色彩方案。非官方项目。

Next.js 16 · Tailwind CSS 4 · shadcn/ui（Base UI）· Motion · next-themes · zod · Vitest

## 常用命令

```bash
pnpm dev       # 本地开发 http://localhost:3000
pnpm scrape    # 抓取最新方案，写入 src/data/recipes.json（约 2 分钟）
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
