"use client";

import { MotionConfig } from "motion/react";
import { useDeferredValue, useMemo } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useRecipeFilters } from "@/hooks/useRecipeFilters";
import { useWishlist } from "@/hooks/useWishlist";
import { cameraOptions, filterRecipes, groupRecipes, sortRecipes } from "@/lib/recipes/filter";
import type { RecipeDataset } from "@/lib/recipes/types";
import { MasonryGrid } from "./MasonryGrid";
import { RecipeDetail } from "./RecipeDetail";
import { Toolbar } from "./Toolbar";
import { WishlistSheet } from "./WishlistSheet";

interface RecipeBrowserProps {
  data: RecipeDataset;
}

export function RecipeBrowser({ data }: RecipeBrowserProps) {
  const { filters, setFilters, resetFilters, selectedId, setSelectedId } = useRecipeFilters();
  const wishlist = useWishlist();
  // Keep typing responsive: the grid re-renders with a deferred copy of the filters.
  const deferredFilters = useDeferredValue(filters);

  const byId = useMemo(() => new Map(data.recipes.map((r) => [r.id, r])), [data.recipes]);
  const creatorsById = useMemo(() => new Map(data.creators.map((c) => [c.id, c])), [data.creators]);
  const cameras = useMemo(() => cameraOptions(data.recipes), [data.recipes]);

  const visible = useMemo(
    () => sortRecipes(filterRecipes(data.recipes, deferredFilters), deferredFilters.sort),
    [data.recipes, deferredFilters],
  );
  const groups = useMemo(() => groupRecipes(visible, deferredFilters.group), [visible, deferredFilters.group]);

  const savedRecipes = useMemo(
    () => wishlist.ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])),
    [wishlist.ids, byId],
  );
  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="sticky top-0 z-40 -mx-4 border-b border-border/70 bg-background/75 px-4 py-3 backdrop-blur-xl backdrop-saturate-150 sm:-mx-8 sm:px-8">
        <Toolbar
          filters={filters}
          cameras={cameras}
          resultCount={visible.length}
          totalCount={data.recipes.length}
          onChange={setFilters}
          onReset={resetFilters}
          actions={
            <>
              <WishlistSheet recipes={savedRecipes} onOpen={setSelectedId} onRemove={wishlist.remove} onClear={wishlist.clear} />
              <ThemeToggle />
            </>
          }
        />
      </div>

      <main className="py-8">
        {visible.length === 0 ? (
          <EmptyState onReset={resetFilters} />
        ) : (
          <MasonryGrid groups={groups} isSaved={wishlist.has} onOpen={setSelectedId} onToggleSaved={wishlist.toggle} />
        )}
      </main>

      <RecipeDetail
        recipe={selected}
        creator={selected ? creatorsById.get(selected.creatorId) : undefined}
        isSaved={selected ? wishlist.has(selected.id) : false}
        onToggleSaved={wishlist.toggle}
        onClose={() => setSelectedId(null)}
      />
    </MotionConfig>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4 py-24">
      <p className="font-display text-4xl font-medium">没有符合条件的方案。</p>
      <p className="text-muted-foreground">试试放宽色调或机型筛选。</p>
      <button type="button" onClick={onReset} className="text-sm underline underline-offset-4 hover:text-muted-foreground">
        清除全部筛选
      </button>
    </div>
  );
}
