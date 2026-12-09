"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, DownloadIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatFileSize, translateSettings } from "@/lib/third-party/filter";
import type { ThirdPartyDownload, ThirdPartyRecipe } from "@/lib/third-party/types";
import { PhotoImage } from "./PhotoImage";

interface ThirdPartyDetailProps {
  recipe: ThirdPartyRecipe | null;
  onClose: () => void;
}

export function ThirdPartyDetail({ recipe, onClose }: ThirdPartyDetailProps) {
  return (
    <Dialog open={recipe !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-6xl md:grid-cols-[1.4fr_1fr]"
      >
        {recipe && (
          <>
            {/* Keyed so the viewer starts at the first photo for every recipe. */}
            <GalleryViewer key={recipe.id} recipe={recipe} />
            <div className="relative min-h-0 min-w-0">
              <DetailPanel recipe={recipe} />
              <DialogClose
                aria-label="关闭"
                className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-popover/85 text-muted-foreground ring-1 ring-border/70 backdrop-blur-md transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
              >
                <XIcon className="size-4" />
              </DialogClose>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function GalleryViewer({ recipe }: { recipe: ThirdPartyRecipe }) {
  const photos = recipe.gallery.length > 0 ? recipe.gallery : [recipe.cover];
  const [index, setIndex] = useState(0);
  const photo = photos[index];

  return (
    <div className="flex min-h-0 min-w-0 flex-col bg-neutral-950">
      <div className="flex max-h-[40vh] min-h-0 flex-1 items-center justify-center md:max-h-[calc(92vh-5.5rem)]">
        <PhotoImage
          image={photo}
          alt={`${recipe.name} 样片 ${index + 1}，由 ${recipe.author} 拍摄`}
          fit="contain"
          priority
          className="max-h-[inherit] w-full bg-neutral-950"
        />
      </div>
      {photos.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto p-2 [scrollbar-width:thin]" role="group" aria-label="样片">
          {photos.map((thumb, i) => (
            <button
              key={thumb.src}
              type="button"
              aria-label={`第 ${i + 1} 张样片`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "h-12 shrink-0 overflow-hidden rounded-sm ring-1 transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-white md:h-16",
                i === index ? "opacity-100 ring-white" : "opacity-50 ring-transparent hover:opacity-90",
              )}
              style={{ aspectRatio: thumb.width / thumb.height }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny thumbnail of a static image already sized for the web. */}
              <img src={thumb.src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const PRIMARY_BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none";

function DownloadButton({ download }: { download: ThirdPartyDownload }) {
  if (download.kind === "external") {
    return (
      <a href={download.url} target="_blank" rel="noopener noreferrer" className={PRIMARY_BUTTON}>
        <ArrowUpRightIcon className="size-4" />
        去作者官网领取 NP3
      </a>
    );
  }
  return (
    <a href={download.url} download={download.name} className={PRIMARY_BUTTON}>
      <DownloadIcon className="size-4" />
      下载 NP3
      <span className="font-mono text-[11px] opacity-60">{formatFileSize(download.size)}</span>
    </a>
  );
}

const SECTION_HEADING = "text-xs tracking-[0.2em] text-muted-foreground uppercase";

function DetailPanel({ recipe }: { recipe: ThirdPartyRecipe }) {
  const settings = translateSettings(recipe.settings);

  return (
    <div className="flex max-h-[52vh] flex-col gap-7 overflow-y-auto p-6 md:max-h-[92vh] md:p-8">
      <header className="flex flex-col gap-3 pr-10">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">
          {recipe.isMono ? "黑白" : "彩色"} · {recipe.seriesTitle}
        </p>
        <DialogTitle className="font-sans text-4xl leading-[1.05] font-semibold tracking-[-0.02em]">{recipe.name}</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-foreground/85">{recipe.summary}</DialogDescription>
        <p className="text-xs text-muted-foreground">
          来自{" "}
          <a
            href={recipe.site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {recipe.site.name}
          </a>
          {recipe.author !== recipe.site.name && ` · 作者 ${recipe.author}`} · 发布于 {recipe.publishedAt}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <DownloadButton download={recipe.download} />
        {recipe.sourceUrl && recipe.sourceUrl !== recipe.download.url.split("#")[0] && (
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            查看原文 <ArrowUpRightIcon className="size-4" />
          </a>
        )}
      </div>

      {recipe.details.length > 0 && (
        <section aria-labelledby="tp-details-heading" className="flex flex-col gap-3">
          <h3 id="tp-details-heading" className={SECTION_HEADING}>
            方案介绍
          </h3>
          <div className="flex flex-col gap-3 text-sm leading-relaxed text-foreground/85">
            {recipe.details.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}

      {settings.length > 0 && (
        <section aria-labelledby="tp-settings-heading" className="flex flex-col gap-3">
          <h3 id="tp-settings-heading" className={SECTION_HEADING}>
            推荐相机设置
          </h3>
          <dl className="divide-y divide-border rounded-md border border-border text-sm">
            {settings.map((setting) => (
              <div key={setting.label} className="flex justify-between gap-4 px-3 py-2">
                <dt className="text-muted-foreground">{setting.label}</dt>
                <dd className="text-right font-mono text-xs leading-5">{setting.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-muted-foreground">这些设置不保存在 NP3 里，需要在相机上单独调整。</p>
        </section>
      )}

      {recipe.tips.length > 0 && (
        <section aria-labelledby="tp-tips-heading" className="flex flex-col gap-3">
          <h3 id="tp-tips-heading" className={SECTION_HEADING}>
            拍摄建议
          </h3>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/85">
            {recipe.tips.map((tip) => (
              <li key={tip} className="relative pl-4 before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-signal">
                {tip}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="tp-install-heading" className="flex flex-col gap-2">
        <h3 id="tp-install-heading" className={SECTION_HEADING}>
          导入相机
        </h3>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/85 marker:text-muted-foreground">
          {recipe.download.kind === "file" ? (
            <li>
              把 <code className="font-mono text-xs">{recipe.download.name}</code> 放进存储卡的{" "}
              <code className="font-mono text-xs">/NIKON/CUSTOMPC/</code> 文件夹（卡插在卡槽 1）。
            </li>
          ) : (
            <li>
              {recipe.download.note}把其中的 NP3 文件放进存储卡的 <code className="font-mono text-xs">/NIKON/CUSTOMPC/</code>{" "}
              文件夹（卡插在卡槽 1）。
            </li>
          )}
          <li>相机：照片拍摄菜单 → 管理优化校准 → 加载/保存 → 复制到相机。</li>
          <li>选择 C-1～C-9 中的一个槽位。适用于 Zf、Z6III、Z5II、Z50II 等支持 Flexible Color 的机型。</li>
        </ol>
      </section>

      {(recipe.intro || recipe.excerpt) && (
        <section aria-labelledby="tp-intro-heading" className="flex flex-col gap-2">
          <h3 id="tp-intro-heading" className={SECTION_HEADING}>
            系列简介 · {recipe.seriesTitle}
          </h3>
          {recipe.intro && <p className="text-sm leading-relaxed text-foreground/85">{recipe.intro}</p>}
          {recipe.excerpt && (
            <details className="group text-xs text-muted-foreground">
              <summary className="cursor-pointer list-none underline-offset-4 select-none hover:text-foreground hover:underline [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">显示英文原文</span>
                <span className="hidden group-open:inline">收起英文原文</span>
              </summary>
              <p lang="en" className="mt-2 leading-relaxed">
                {recipe.excerpt}
              </p>
            </details>
          )}
        </section>
      )}

      <footer className="mt-auto border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        照片与配方版权归 {recipe.author === recipe.site.name ? `${recipe.author} ` : `${recipe.author}（${recipe.site.name}）`}所有，仅供个人使用。
      </footer>
    </div>
  );
}
