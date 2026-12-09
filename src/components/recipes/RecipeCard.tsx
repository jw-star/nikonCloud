"use client";

import { cn } from "cn";
import { motion } from "motion/react";
import { TONE_LABEL } from "@/lib/recipes/filter";
import { TONE_SWATCH } from "@/lib/recipes/presentation";
import type { Recipe } from "@/lib/recipes/types";
import { RecipeImage } from "./RecipeImage";
import { WishlistButton } from "./WishlistButton";

interface RecipeCardProps {
  recipe: Recipe;
  isSaved: boolean;
  onOpen: (id: string) => void;
  onToggleSaved: (id: string) => void;
  priority?: boolean;
}

export function RecipeCard({ recipe, isSaved, onOpen, onToggleSaved, priority }: RecipeCardProps) {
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
        <RecipeImage
          recipe={recipe}
          priority={priority}
          className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.015]"
        />

        {/* Caption: always visible; a short gradient keeps it legible on bright photos. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-10 text-white">
          <span className="text-sm leading-snug font-medium tracking-[-0.01em] sm:text-[15px]">{recipe.title}</span>
          <span className="flex items-center gap-1.5 truncate text-[11px] text-white/80">
            <span className={cn("size-2 rounded-full", TONE_SWATCH[recipe.tone])} aria-hidden />
            {TONE_LABEL[recipe.tone]} · {recipe.creatorName}
          </span>
        </div>
      </button>

      <WishlistButton
        isSaved={isSaved}
        onToggle={() => onToggleSaved(recipe.id)}
        title={recipe.title}
        className={cn(
          "absolute top-2 right-2 size-8 transition-opacity duration-300",
          !isSaved && "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100",
        )}
      />
    </motion.article>
  );
}
