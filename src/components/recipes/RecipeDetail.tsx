"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, DownloadIcon, XIcon } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { TEXTURE_LABEL, TONE_LABEL, cameraLabel, textureOf } from "@/lib/recipes/filter";
import { TONE_SWATCH, officialRecipeUrl, formatDate, paramRows, whiteBalanceLabel } from "@/lib/recipes/presentation";
import type { Creator, OfficialNp3File, Recipe } from "@/lib/recipes/types";
import { formatFileSize } from "@/lib/third-party/filter";
import { ParamBars } from "./ParamBars";
import { RecipeImage } from "./RecipeImage";
import { WishlistButton } from "./WishlistButton";

interface RecipeDetailProps {
  recipe: Recipe | null;
  creator: Creator | undefined;
  /** The recipe's NP3 file, when one is available. */
  np3File: OfficialNp3File | undefined;
  isSaved: boolean;
  onToggleSaved: (id: string) => void;
  onClose: () => void;
}

export function RecipeDetail({ recipe, creator, np3File, isSaved, onToggleSaved, onClose }: RecipeDetailProps) {
  return (
    <Dialog open={recipe !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-6xl md:grid-cols-[1.4fr_1fr]"
      >
        {recipe && (
          <>
            <div className="flex max-h-[45vh] items-center justify-center bg-neutral-950 md:max-h-[92vh]">
              <RecipeImage recipe={recipe} fit="contain" priority className="max-h-[inherit] w-full bg-neutral-950" />
            </div>
            {/* The close button lives on the panel, outside its scroller, so it stays put while the details scroll. */}
            <div className="relative min-h-0">
              <DetailPanel recipe={recipe} creator={creator} np3File={np3File} isSaved={isSaved} onToggleSaved={onToggleSaved} />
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

interface DetailPanelProps {
  recipe: Recipe;
  creator: Creator | undefined;
  np3File: OfficialNp3File | undefined;
  isSaved: boolean;
  onToggleSaved: (id: string) => void;
}

function DetailPanel({ recipe, creator, np3File, isSaved, onToggleSaved }: DetailPanelProps) {
  const { shot } = recipe;
  const exposure = [shot.focalLength, shot.fNumber && `f/${shot.fNumber}`, shot.exposureTime && `${shot.exposureTime}s`, shot.iso && `ISO ${shot.iso}`]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <div className="flex max-h-[47vh] flex-col gap-7 overflow-y-auto p-6 md:max-h-[92vh] md:p-8">
      <header className="flex flex-col gap-3 pr-8">
        <p className="flex items-center gap-2 text-xs tracking-wide text-muted-foreground uppercase">
          <span className={cn("size-2 rounded-full", TONE_SWATCH[recipe.tone])} aria-hidden />
          {TONE_LABEL[recipe.tone]} · {TEXTURE_LABEL[textureOf(recipe)]} · {recipe.base}
        </p>
        <DialogTitle className="font-sans text-4xl leading-[1.05] font-semibold tracking-[-0.02em]">{recipe.title}</DialogTitle>
        <DialogDescription render={<div />} className="flex items-center gap-3">
          {creator?.avatar && (
            // eslint-disable-next-line @next/next/no-img-element -- small remote avatar, not worth optimizing.
            <img src={creator.avatar} alt="" width={32} height={32} className="size-8 rounded-full object-cover" loading="lazy" />
          )}
          <span className="flex flex-col">
            <span className="text-sm text-foreground">{recipe.creatorName}</span>
            {creator?.position && <span className="text-xs text-muted-foreground">{creator.position}</span>}
          </span>
        </DialogDescription>
      </header>

      <div className="flex flex-wrap gap-2">
        {np3File && (
          <a
            href={np3File.url}
            download={np3File.name}
            aria-label={`下载 ${recipe.title} 的 NP3 文件`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <DownloadIcon className="size-4" />
            下载 NP3
            <span className="font-mono text-[11px] opacity-60">{formatFileSize(np3File.size)}</span>
          </a>
        )}
        <WishlistButton variant="solid" isSaved={isSaved} onToggle={() => onToggleSaved(recipe.id)} title={recipe.title} />
        <a
          href={officialRecipeUrl(recipe.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
        >
          去尼康云创安装 <ArrowUpRightIcon className="size-4" />
        </a>
      </div>

      <section aria-labelledby="params-heading" className="flex flex-col gap-4">
        <h3 id="params-heading" className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
          优化校准参数
        </h3>
        <ParamBars rows={paramRows(recipe.params, recipe.base)} />
      </section>

      <section aria-labelledby="shot-heading" className="flex flex-col gap-2">
        <h3 id="shot-heading" className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
          样片信息
        </h3>
        <p className="text-sm">
          {cameraLabel(shot.camera)} <span className="text-muted-foreground">+</span> {shot.lens || "未知镜头"}
        </p>
        {exposure && <p className="font-mono text-xs whitespace-pre text-muted-foreground">{exposure}</p>}
        {shot.whiteBalance && <p className="text-xs text-muted-foreground">白平衡 {whiteBalanceLabel(shot.whiteBalance)}</p>}
      </section>

      {recipe.description && (
        <section aria-labelledby="note-heading" className="flex flex-col gap-2">
          <h3 id="note-heading" className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
            创作者说明
          </h3>
          <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85">
            {recipe.description.replace(/^创作者的说明\s*/, "")}
          </p>
        </section>
      )}

      <footer className="mt-auto border-t border-border pt-4 text-xs text-muted-foreground">
        发布于 {formatDate(recipe.publicDate)}
      </footer>
    </div>
  );
}
