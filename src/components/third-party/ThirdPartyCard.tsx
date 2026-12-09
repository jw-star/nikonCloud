"use client";

import { ArrowUpRightIcon, DownloadIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ThirdPartyRecipe } from "@/lib/third-party/types";
import { PhotoImage } from "./PhotoImage";

interface ThirdPartyCardProps {
  recipe: ThirdPartyRecipe;
  onOpen: (id: string) => void;
  priority?: boolean;
}

export function ThirdPartyCard({ recipe, onOpen, priority }: ThirdPartyCardProps) {
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="group relative mb-3 break-inside-avoid"
    >
      <button
        type="button"
        onClick={() => onOpen(recipe.id)}
        className="relative block w-full overflow-hidden rounded-md text-left shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_32px_-18px_rgb(0_0_0/0.35)] outline-none focus-visible:ring-3 focus-visible:ring-ring/70"
        aria-label={`查看 ${recipe.name}`}
      >
        <PhotoImage
          image={recipe.cover}
          alt={`${recipe.name} 样片，由 ${recipe.author} 拍摄`}
          priority={priority}
          className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.015]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-10 text-white">
          <span className="text-sm leading-snug font-medium tracking-[-0.01em] sm:text-[15px]">{recipe.name}</span>
          <span className="truncate text-[11px] text-white/80">
            {recipe.isMono ? "黑白" : "彩色"} · {recipe.seriesTitle} · {recipe.site.name}
          </span>
        </div>
      </button>

      {/* Quick download without opening the detail view; external packs open the author's page. */}
      <a
        href={recipe.download.url}
        {...(recipe.download.kind === "file"
          ? { download: recipe.download.name, "aria-label": `下载 ${recipe.name} 的 NP3 文件` }
          : { target: "_blank", rel: "noopener noreferrer", "aria-label": `去作者官网领取 ${recipe.name} 的 NP3 文件` })}
        className="absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/15 backdrop-blur-md transition-[opacity,background-color] duration-300 hover:bg-black/70 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/70 focus-visible:outline-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
      >
        {recipe.download.kind === "file" ? <DownloadIcon className="size-4" /> : <ArrowUpRightIcon className="size-4" />}
      </a>
    </motion.article>
  );
}
