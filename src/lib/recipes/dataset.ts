import "server-only";
import rawData from "@/data/recipes.json";
import type { RecipeDataset } from "./types";

/**
 * The dataset is written by `pnpm scrape`, which validates every upstream
 * payload with zod before saving, so a structural cast is safe here.
 * (TypeScript's inferred JSON type marks optional params as `undefined`.)
 */
export const recipeDataset = rawData as unknown as RecipeDataset;
