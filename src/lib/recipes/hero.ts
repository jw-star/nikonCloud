import type { Recipe } from "./types";

const HERO_POOL_SIZE = 12;

/**
 * Recipes shown on the masthead prints, left / center / right (No.01–03):
 * Negative Film Cyan 01a, Vitality Film by Peng Mango, Nature by Links.
 */
export const FEATURED_HERO_IDS: readonly string[] = [
  "01HXE775PCFTQPPJAX5ZRBGDTX",
  "01JSBM30XWQ6GG4XK0KSZ3FQEK",
  "01JAWAKHJ0DG7KCBY6BNAW4271",
];

const isPortrait = (r: Recipe): boolean => (r.height ?? 0) > (r.width ?? 0);

function pickFeatured(recipes: readonly Recipe[], ids: readonly string[]): [Recipe, Recipe, Recipe] | null {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const [left, center, right] = ids.map((id) => byId.get(id));
  return left && center && right ? [left, center, right] : null;
}

/** Three recent recipes: a portrait in the center and landscapes on the sides when available. */
function pickRecent(recipes: readonly Recipe[]): [Recipe, Recipe, Recipe] | null {
  const pool = recipes.slice(0, HERO_POOL_SIZE);
  const center = pool.find(isPortrait) ?? pool[0];
  if (!center) return null;
  const rest = pool.filter((r) => r !== center);
  const [left, right] = [...rest.filter((r) => !isPortrait(r)), ...rest.filter(isPortrait)];
  return left && right ? [left, center, right] : null;
}

/**
 * Picks the masthead prints, ordered left/center/right. Uses the featured recipes when all of them
 * are still published, otherwise falls back to recent ones so the masthead never loses a print.
 */
export function pickHeroRecipes(
  recipes: readonly Recipe[],
  featuredIds: readonly string[] = FEATURED_HERO_IDS,
): [Recipe, Recipe, Recipe] | null {
  return pickFeatured(recipes, featuredIds) ?? pickRecent(recipes);
}
