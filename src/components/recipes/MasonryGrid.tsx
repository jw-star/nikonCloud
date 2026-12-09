"use client";

import { AnimatePresence } from "motion/react";
import type { RecipeGroup } from "@/lib/recipes/filter";
import { MASONRY_COLUMNS } from "./grid-layout";
import { RecipeCard } from "./RecipeCard";

/** Cards above the fold load eagerly; everything else is lazy. */
const EAGER_CARD_COUNT = 8;

interface MasonryGridProps {
  groups: RecipeGroup[];
  isSaved: (id: string) => boolean;
  onOpen: (id: string) => void;
  onToggleSaved: (id: string) => void;
}

export function MasonryGrid({ groups, isSaved, onOpen, onToggleSaved }: MasonryGridProps) {
  return (
    <div className="flex flex-col gap-14">
      {groups.map((group, groupIndex) => (
        <section key={group.key} aria-labelledby={group.label ? `group-${group.key}` : undefined}>
          {group.label && (
            <header className="mb-5 flex items-baseline gap-4 border-b border-border pb-3">
              <h2 id={`group-${group.key}`} className="font-display text-3xl leading-none sm:text-4xl">
                {group.label}
              </h2>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {String(group.recipes.length).padStart(2, "0")}
              </span>
            </header>
          )}
          <div className={MASONRY_COLUMNS}>
            <AnimatePresence mode="popLayout" initial={false}>
              {group.recipes.map((recipe, index) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  isSaved={isSaved(recipe.id)}
                  onOpen={onOpen}
                  onToggleSaved={onToggleSaved}
                  priority={groupIndex === 0 && index < EAGER_CARD_COUNT}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
    </div>
  );
}
