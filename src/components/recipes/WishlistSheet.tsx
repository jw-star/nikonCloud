"use client";

import { ArrowUpRightIcon, CheckIcon, CopyIcon, StarIcon, Trash2Icon, XIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cameraLabel } from "@/lib/recipes/filter";
import { OFFICIAL_RECIPES_URL, officialRecipeUrl } from "@/lib/recipes/presentation";
import type { Recipe } from "@/lib/recipes/types";
import { RecipeImage } from "./RecipeImage";

const COPIED_FEEDBACK_MS = 1800;

interface WishlistSheetProps {
  recipes: Recipe[];
  onOpen: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function WishlistSheet({ recipes, onOpen, onRemove, onClear }: WishlistSheetProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const copyList = async () => {
    const text = recipes.map((r, i) => `${i + 1}. ${r.name}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), COPIED_FEEDBACK_MS);
  };

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="outline" className="h-9 gap-2 rounded-full bg-background/60 px-3.5" aria-label={`待装清单，${recipes.length} 个方案`} />
        }
      >
        <StarIcon className={recipes.length ? "fill-signal text-signal" : ""} />
        <span className="hidden sm:inline">待装清单</span>
        <span className="min-w-5 rounded-full bg-foreground px-1.5 font-mono text-[11px] leading-5 text-background tabular-nums">
          {recipes.length}
        </span>
      </SheetTrigger>

      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border p-6">
          <SheetTitle className="font-display text-3xl font-normal">待装清单</SheetTitle>
          <SheetDescription>挑好想装进相机的方案，再到尼康云创里同步到相机。清单只保存在本机浏览器。</SheetDescription>
        </SheetHeader>

        {recipes.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center text-sm text-muted-foreground">
            <StarIcon className="size-8 text-border" />
            点卡片右上角的星标，把方案加进来。
          </div>
        ) : (
          <ol className="flex-1 divide-y divide-border overflow-y-auto">
            {recipes.map((recipe) => (
              <li key={recipe.id} className="flex items-center gap-4 px-6 py-3">
                <button
                  type="button"
                  onClick={() => onOpen(recipe.id)}
                  className="flex min-w-0 flex-1 items-center gap-4 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
                >
                  <RecipeImage recipe={recipe} className="w-16 shrink-0 rounded-sm" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[15px] leading-snug font-medium">{recipe.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {recipe.creatorName} · {cameraLabel(recipe.shot.camera)}
                    </span>
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`在尼康云创打开 ${recipe.title}`}
                  nativeButton={false}
                  render={<a href={officialRecipeUrl(recipe.id)} target="_blank" rel="noopener noreferrer" />}
                >
                  <ArrowUpRightIcon />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`移除 ${recipe.title}`} onClick={() => onRemove(recipe.id)}>
                  <XIcon />
                </Button>
              </li>
            ))}
          </ol>
        )}

        <SheetFooter className="flex-row flex-wrap gap-2 border-t border-border p-4">
          <Button variant="outline" disabled={!recipes.length} onClick={copyList} className="gap-2">
            {copyState === "copied" ? <CheckIcon /> : <CopyIcon />}
            {copyState === "copied" ? "已复制" : copyState === "failed" ? "复制失败" : "复制清单"}
          </Button>
          <Button variant="ghost" disabled={!recipes.length} onClick={onClear} className="gap-2 text-muted-foreground">
            <Trash2Icon /> 清空
          </Button>
          <a
            href={OFFICIAL_RECIPES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex h-8 items-center rounded-lg bg-signal px-3 text-sm font-medium text-signal-foreground transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            打开尼康云创
          </a>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
