"use client";

import { cn } from "cn";
import { useCallback, useState } from "react";
import { settledImageState } from "@/lib/recipes/image-state";
import { TONE_SWATCH, thumbUrl } from "@/lib/recipes/presentation";
import type { Recipe } from "@/lib/recipes/types";

const FALLBACK_ASPECT = 3 / 2;
/** Upstream occasionally times out; retry once with a cache-busting query. */
const MAX_RETRIES = 1;

interface RecipeImageProps {
  recipe: Recipe;
  className?: string;
  /** "cover" fills a fixed aspect box (grid); "contain" shows the full frame (detail). */
  fit?: "cover" | "contain";
  priority?: boolean;
}

type LoadState = "loading" | "loaded" | "error";

export function aspectOf(recipe: Pick<Recipe, "width" | "height">): number {
  return recipe.width && recipe.height ? recipe.width / recipe.height : FALLBACK_ASPECT;
}

/**
 * Sample photo with a reserved aspect box (no layout shift) and a typographic
 * fallback when the official signed URL can't be resolved.
 */
export function RecipeImage({ recipe, className, fit = "cover", priority = false }: RecipeImageProps) {
  const [state, setState] = useState<LoadState>("loading");
  const [attempt, setAttempt] = useState(0);
  const src = attempt === 0 ? thumbUrl(recipe) : `${thumbUrl(recipe)}?retry=${attempt}`;

  const handleLoad = useCallback(() => setState("loaded"), []);
  const handleError = useCallback(
    () => (attempt < MAX_RETRIES ? setAttempt(attempt + 1) : setState("error")),
    [attempt],
  );
  // Cached / eager images can finish before hydration attaches onLoad, which
  // would leave them invisible at opacity 0. Check once the element mounts.
  const syncSettledState = useCallback(
    (node: HTMLImageElement | null) => {
      const settled = node ? settledImageState(node) : null;
      if (settled === "loaded") handleLoad();
      else if (settled === "error") handleError();
    },
    [handleLoad, handleError],
  );

  return (
    <div
      className={cn("relative overflow-hidden bg-muted", className)}
      style={fit === "cover" ? { aspectRatio: aspectOf(recipe) } : undefined}
    >
      {state !== "loaded" && <ImagePlaceholder recipe={recipe} isError={state === "error"} />}
      {state !== "error" && (
        // eslint-disable-next-line @next/next/no-img-element -- served by our own caching proxy (/api/thumb); dimensions are known so there is no layout shift.
        <img
          key={src}
          ref={syncSettledState}
          src={src}
          alt={`${recipe.title} 样片，由 ${recipe.creatorName} 拍摄`}
          width={recipe.width ?? undefined}
          height={recipe.height ?? undefined}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            "relative size-full transition-[opacity,transform] duration-700 ease-out-expo",
            fit === "cover" ? "object-cover" : "max-h-[inherit] object-contain",
            state === "loaded" ? "scale-100 opacity-100" : "scale-[1.02] opacity-0",
          )}
        />
      )}
    </div>
  );
}

interface ImagePlaceholderProps {
  recipe: Recipe;
  isError: boolean;
}

function ImagePlaceholder({ recipe, isError }: ImagePlaceholderProps) {
  return (
    <div className="absolute inset-0 flex flex-col justify-end gap-2 p-5" aria-hidden={!isError}>
      <span className={cn("absolute inset-0 opacity-[0.12]", TONE_SWATCH[recipe.tone])} />
      {!isError && <span className="absolute inset-0 animate-pulse bg-foreground/[0.03]" />}
      {isError && (
        <>
          <span className="relative text-lg leading-tight font-medium text-foreground/80">{recipe.title}</span>
          <span className="relative text-xs text-muted-foreground">样片暂时无法加载</span>
        </>
      )}
    </div>
  );
}
