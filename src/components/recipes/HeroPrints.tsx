"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { Recipe } from "@/lib/recipes/types";
import { RecipeImage } from "./RecipeImage";

interface HeroPrintsProps {
  /** Ordered left, center, right. The center print is drawn largest and on top. */
  recipes: [Recipe, Recipe, Recipe];
}

interface PrintLayout {
  rotate: number;
  width: string;
  offset: string;
  z: string;
}

const LAYOUTS: readonly PrintLayout[] = [
  { rotate: -7, width: "w-40 lg:w-48", offset: "-mr-10 translate-y-4", z: "z-10" },
  { rotate: 1.5, width: "w-48 lg:w-60", offset: "", z: "z-20" },
  { rotate: 6, width: "w-40 lg:w-48", offset: "-ml-10 translate-y-8", z: "z-10" },
];

const DROP_DELAY_S = 0.12;

/** The newest sample photos laid out like loose prints on a table. */
export function HeroPrints({ recipes }: HeroPrintsProps) {
  return (
    <div className="flex items-center justify-center py-6" aria-label="最新发布的色彩方案">
      {recipes.map((recipe, index) => {
        const layout = LAYOUTS[index];
        return (
          <motion.figure
            key={recipe.id}
            initial={{ opacity: 0, y: -24, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: layout.rotate }}
            whileHover={{ y: -8, rotate: layout.rotate * 0.6, transition: { duration: 0.3 } }}
            transition={{ duration: 0.8, delay: index * DROP_DELAY_S, ease: [0.16, 1, 0.3, 1] }}
            className={`relative shrink-0 ${layout.width} ${layout.offset} ${layout.z}`}
          >
            <Link
              href={{ query: { r: recipe.id } }}
              scroll={false}
              aria-label={`查看 ${recipe.name}`}
              className="block bg-card p-1.5 pb-7 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-20px_rgb(0_0_0/0.45)] ring-1 ring-black/5 outline-none focus-visible:ring-3 focus-visible:ring-ring/70 dark:ring-white/10"
            >
              <RecipeImage recipe={recipe} priority />
              <figcaption className="absolute inset-x-2 bottom-1.5 flex items-baseline justify-between gap-2 text-[10px] text-muted-foreground">
                <span className="truncate text-[11px] font-medium text-foreground">{recipe.title}</span>
                <span className="shrink-0 font-mono tabular-nums">No.{String(index + 1).padStart(2, "0")}</span>
              </figcaption>
            </Link>
          </motion.figure>
        );
      })}
    </div>
  );
}

