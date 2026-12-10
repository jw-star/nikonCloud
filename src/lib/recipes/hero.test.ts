import { describe, expect, test } from "vitest";
import { FEATURED_HERO_IDS, pickHeroRecipes } from "./hero";
import type { Recipe } from "./types";

const make = (id: string, width: number, height: number) => ({ id, width, height }) as Recipe;

describe("pickHeroRecipes", () => {
  test("puts the newest portrait in the center and landscapes on the sides", () => {
    const picked = pickHeroRecipes([make("l1", 3, 2), make("p1", 2, 3), make("l2", 3, 2), make("p2", 2, 3)]);
    expect(picked?.map((r) => r.id)).toEqual(["l1", "p1", "l2"]);
  });

  test("falls back to portraits for the sides when landscapes run out", () => {
    const picked = pickHeroRecipes([make("p1", 2, 3), make("p2", 2, 3), make("l1", 3, 2)]);
    expect(picked?.map((r) => r.id)).toEqual(["l1", "p1", "p2"]);
  });

  test("returns null when there are fewer than three recipes", () => {
    expect(pickHeroRecipes([make("a", 3, 2), make("b", 3, 2)])).toBeNull();
    expect(pickHeroRecipes([])).toBeNull();
  });
});

describe("pickHeroRecipes with featured recipes", () => {
  const pool = [make("l1", 3, 2), make("p1", 2, 3), make("l2", 3, 2), make("f1", 2, 3), make("f2", 2, 3), make("f3", 3, 2)];

  test("shows the featured recipes in the given order", () => {
    expect(pickHeroRecipes(pool, ["f1", "f2", "f3"])?.map((r) => r.id)).toEqual(["f1", "f2", "f3"]);
  });

  test("falls back to the automatic pick when a featured recipe is gone", () => {
    expect(pickHeroRecipes(pool, ["f1", "missing", "f3"])?.map((r) => r.id)).toEqual(["l1", "p1", "l2"]);
  });

  test("features three recipes", () => {
    expect(FEATURED_HERO_IDS).toHaveLength(3);
  });
});
