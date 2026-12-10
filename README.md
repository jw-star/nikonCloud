# 尼康云创色彩方案 · Nikon Imaging Cloud Recipes

浏览、筛选、收藏尼康云创（Nikon Imaging Cloud）公开的创作者色彩方案。非官方项目。

Next.js 16 · Tailwind CSS 4 · shadcn/ui（Base UI）· Motion · next-themes · zod · Vitest

## 常用命令

```bash
pnpm dev       # 本地开发 http://localhost:3000
pnpm scrape    # 抓取最新方案，写入 src/data/recipes.json（约 2 分钟）
pnpm import:serbanjpg  # 从 src/static/offline 导入第三方 NP3（需 macOS 的 sips 压缩图片）
pnpm import:scott      # 在线抓取 Scott Tucker 的 NP3 与样片（需 curl 与 sips）
pnpm import:blair      # 在线抓取 Blair Maynes 的 NP3 与样片（需 curl 与 sips）
pnpm import:official-np3  # 从 GitHub shouryan01/Nikon-Recipes 匹配官方配方的 NP3（scrape 新增方案后重跑）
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

"第三方滤镜"分类按来源各存一份数据，`src/lib/third-party/dataset.ts` 合并后按发布时间倒序展示；来源只在卡片和详情里标注。

| 来源 | 数量 | 数据 | 导入脚本 / 中文简介 |
| --- | --- | --- | --- |
| SerbanJPG（Mihai Șerban） | 37 | `src/data/third-party/serbanjpg.json` | `scripts/import-serbanjpg.ts` / `scripts/serbanjpg-meta.ts` |
| Scott Tucker | 10 | `src/data/third-party/scott-tucker.json` | `scripts/import-scott-tucker.ts` / `scripts/scott-tucker-meta.ts` |
| Blair Maynes | 7 | `src/data/third-party/blair-maynes.json` | `scripts/import-blair-maynes.ts` / `scripts/blair-maynes-meta.ts` |

- SerbanJPG 来自 serbanjpg.com 的离线副本，副本已不在仓库里；要重新导入，把它放回 `src/static/offline` 再运行 `pnpm import:serbanjpg`。
- Scott Tucker 通过 Squarespace 的 `?format=json` 在线读取博客文章，只取画廊里的样片（不含参考图和对比图），NP3 从文章里的 Dropbox 链接下载。同一篇文章的多个版本共用样片。
- Blair Maynes 的配方页每个方案是「标题图 + 3 张样片 + 更多样片页 + Google Drive 下载」，脚本跳过写着方案名的标题图，NP3 通过 Google Drive 的直接下载地址获取。页面没有发布日期，用页面的更新时间。
- 作者只在自己网站上发放 NP3 时（例如要填邮箱订阅），把数据里的 `download.kind` 设为 `external`：本站只收录样片和介绍，下载按钮跳转到作者页面。
- 联网抓取的公共逻辑（curl、压缩样片）在 `scripts/lib/remote-import.ts`。
- 样片压缩到 1000px 后放进 `public/third-party/<来源>/`。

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

## 许可证

代码以 [MIT](LICENSE) 许可证开源。MIT 许可证只覆盖本仓库的代码，不覆盖以下内容：

- 尼康云创的色彩方案、样片与参数（`src/data/recipes.json`），版权归尼康及各位创作者所有；
- 官方配方的 NP3 文件（`public/official-np3/`），取自 [shouryan01/Nikon-Recipes](https://github.com/shouryan01/Nikon-Recipes)，版权归尼康及各位创作者所有；
- 第三方滤镜的样片与 NP3 文件（`public/third-party/`），版权归各自作者所有，仅供个人使用。

如果你是上述内容的作者并希望移除，请提 issue。
