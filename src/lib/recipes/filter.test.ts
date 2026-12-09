import { describe, expect, test } from "vitest";
import {
  DEFAULT_FILTERS,
  cameraLabel,
  cameraOptions,
  filterRecipes,
  filtersFromParams,
  filtersToParams,
  groupRecipes,
  sortRecipes,
  textureOf,
} from "./filter";
import type { Recipe } from "./types";

function makeRecipe(overrides: Partial<Recipe> & Pick<Recipe, "id">): Recipe {
  return {
    ownerId: "O",
    name: `${overrides.title ?? overrides.id} by Someone`,
    title: overrides.id,
    creatorId: "C1",
    creatorName: "Someone",
    description: "",
    base: "FLEXIBLE COLOR",
    params: { clarity: "0.00", saturation: "0" },
    tone: "natural",
    shot: {
      camera: "NIKON Z 8",
      lens: "",
      focalLength: "",
      fNumber: "",
      exposureTime: "",
      iso: "",
      whiteBalance: "",
      shootingDate: "",
    },
    publicDate: "2026-01-01T00:00:00Z",
    likeCount: 0,
    tags: [],
    width: null,
    height: null,
    ...overrides,
  };
}

const recipes = [
  makeRecipe({ id: "a", title: "Ocean", tone: "vivid", creatorName: "Lou", creatorId: "L", publicDate: "2026-03-01", likeCount: 5, params: { clarity: "+0.50" } }),
  makeRecipe({ id: "b", title: "Bloom", tone: "muted", description: "soft film portrait", publicDate: "2026-05-01", likeCount: 9, params: { clarity: "-1.00" } }),
  makeRecipe({ id: "c", title: "Carbon", tone: "mono", shot: { ...makeRecipe({ id: "x" }).shot, camera: "NIKON Z6_3" }, publicDate: "2026-04-01" }),
];

describe("cameraLabel", () => {
  test("turns API model codes into marketing names", () => {
    expect(cameraLabel("NIKON Z6_3")).toBe("Z6III");
    expect(cameraLabel("NIKON Z5_2C")).toBe("Z5IIC");
    expect(cameraLabel("NIKON Z 8")).toBe("Z8");
    expect(cameraLabel("NIKON Z f")).toBe("Zf");
    expect(cameraLabel("")).toBe("未知机型");
  });
});

describe("filterRecipes", () => {
  test("returns everything with default filters", () => {
    expect(filterRecipes(recipes, DEFAULT_FILTERS)).toHaveLength(3);
  });

  test("matches every search term across name, creator and description", () => {
    expect(filterRecipes(recipes, { ...DEFAULT_FILTERS, q: "lou ocean" }).map((r) => r.id)).toEqual(["a"]);
    expect(filterRecipes(recipes, { ...DEFAULT_FILTERS, q: "FILM portrait" }).map((r) => r.id)).toEqual(["b"]);
    expect(filterRecipes(recipes, { ...DEFAULT_FILTERS, q: "nothing-matches" })).toEqual([]);
  });

  test("combines tone, texture and camera filters", () => {
    expect(filterRecipes(recipes, { ...DEFAULT_FILTERS, tones: ["vivid", "mono"] }).map((r) => r.id)).toEqual(["a", "c"]);
    expect(filterRecipes(recipes, { ...DEFAULT_FILTERS, texture: "soft" }).map((r) => r.id)).toEqual(["b"]);
    expect(filterRecipes(recipes, { ...DEFAULT_FILTERS, camera: "Z6III" }).map((r) => r.id)).toEqual(["c"]);
  });
});

describe("textureOf", () => {
  test("classifies by clarity sign", () => {
    expect(recipes.map(textureOf)).toEqual(["crisp", "soft", "neutral"]);
  });
});

describe("sortRecipes", () => {
  test("sorts without mutating the input", () => {
    const input = [...recipes];
    expect(sortRecipes(input, "newest").map((r) => r.id)).toEqual(["b", "c", "a"]);
    expect(sortRecipes(input, "popular").map((r) => r.id)).toEqual(["b", "a", "c"]);
    expect(sortRecipes(input, "name").map((r) => r.id)).toEqual(["b", "c", "a"]);
    expect(input.map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
});

describe("groupRecipes", () => {
  test("returns a single unlabeled group when grouping is off", () => {
    expect(groupRecipes(recipes, "none")).toEqual([{ key: "all", label: "", recipes }]);
  });

  test("orders tone groups by the tone scale", () => {
    expect(groupRecipes(recipes, "tone").map((g) => g.label)).toEqual(["鲜艳", "低饱和", "黑白"]);
  });

  test("puts the largest creator group first", () => {
    const groups = groupRecipes(recipes, "creator");
    expect(groups.map((g) => [g.label, g.recipes.length])).toEqual([["Someone", 2], ["Lou", 1]]);
  });
});

describe("cameraOptions", () => {
  test("lists cameras by frequency", () => {
    expect(cameraOptions(recipes)).toEqual(["Z8", "Z6III"]);
  });
});

describe("URL state", () => {
  test("round-trips non-default filters", () => {
    const filters = { ...DEFAULT_FILTERS, q: "blue", tones: ["vivid" as const], texture: "soft" as const, sort: "popular" as const };
    const params = filtersToParams(filters);
    expect(params.toString()).toBe("q=blue&tone=vivid&texture=soft&sort=popular");
    expect(filtersFromParams(params)).toEqual(filters);
  });

  test("ignores unknown values and keeps unrelated params", () => {
    const parsed = filtersFromParams(new URLSearchParams("tone=neon,mono&sort=hack&group=tone"));
    expect(parsed).toMatchObject({ tones: ["mono"], sort: "newest", group: "tone" });
    expect(filtersToParams(DEFAULT_FILTERS, new URLSearchParams("r=abc")).toString()).toBe("r=abc");
  });
});
