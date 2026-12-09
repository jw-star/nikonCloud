import type { Recipe } from "./types";

const HERO_POOL_SIZE = 12;

const isPortrait = (r: Recipe): boolean => (r.height ?? 0) > (r.width ?? 0);

/**
 * Picks three recent recipes for the masthead prints, ordered left/center/right:
 * a portrait in the center and landscapes on the sides when available.
 */
export function pickHeroRecipes(recipes: readonly Recipe[]): [Recipe, Recipe, Recipe] | null {
  const pool = recipes.slice(0, HERO_POOL_SIZE);
  const center = pool.find(isPortrait) ?? pool[0];
  if (!center) return null;
  const rest = pool.filter((r) => r !== center);
  const [left, right] = [...rest.filter((r) => !isPortrait(r)), ...rest.filter(isPortrait)];
  return left && right ? [left, center, right] : null;
}
