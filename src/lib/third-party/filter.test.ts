import { describe, expect, test } from "vitest";
import { filterThirdParty, formatFileSize, groupBySeries, mergeDatasets, parseLook, settingLabel, siteOptions } from "./filter";
import type { ThirdPartyRecipe } from "./types";

function recipe(overrides: Partial<ThirdPartyRecipe>): ThirdPartyRecipe {
  const image = { src: "/a.jpg", width: 3, height: 2 };
  return {
    id: "id",
    name: "Name",
    summary: "",
    details: [],
    tips: [],
    intro: "",
    isMono: false,
    seriesSlug: "s",
    seriesTitle: "Series",
    author: "Author",
    sourceUrl: "",
    publishedAt: "2025-01-01",
    excerpt: "",
    download: { kind: "file", url: "/f.NP3", name: "f.NP3", size: 1000 },
    settings: [],
    site: { name: "Site", url: "https://example.com" },
    cover: image,
    gallery: [image],
    ...overrides,
  };
}

const recipes = [
  recipe({ id: "a", name: "LUX Chrome", seriesSlug: "lux", seriesTitle: "LUX", summary: "仿徕卡", publishedAt: "2025-07-16" }),
  recipe({ id: "b", name: "LUX B&W HC", seriesSlug: "lux", seriesTitle: "LUX", isMono: true, publishedAt: "2025-07-16" }),
  recipe({
    id: "c",
    name: "Hawthorn",
    seriesSlug: "hawthorn",
    seriesTitle: "Hawthorn",
    details: ["为北欧十月的阴天而做"],
    intro: "为阴沉秋日打造的方案",
    publishedAt: "2025-10-07",
  }),
];

describe("filterThirdParty", () => {
  test("filters by look", () => {
    expect(filterThirdParty(recipes, { q: "", look: "mono", site: null }).map((r) => r.id)).toEqual(["b"]);
    expect(filterThirdParty(recipes, { q: "", look: "color", site: null }).map((r) => r.id)).toEqual(["a", "c"]);
  });

  test("searches name, series and the Chinese summary", () => {
    expect(filterThirdParty(recipes, { q: "徕卡", look: "all", site: null }).map((r) => r.id)).toEqual(["a"]);
    expect(filterThirdParty(recipes, { q: "  lux ", look: "all", site: null }).map((r) => r.id)).toEqual(["a", "b"]);
  });

  test("searches the detailed description and the translated series intro", () => {
    expect(filterThirdParty(recipes, { q: "北欧", look: "all", site: null }).map((r) => r.id)).toEqual(["c"]);
    expect(filterThirdParty(recipes, { q: "秋日", look: "all", site: null }).map((r) => r.id)).toEqual(["c"]);
  });
});

describe("site filter", () => {
  const scott = recipe({ id: "s", name: "Natura", site: { name: "Scott Tucker", url: "https://s.example" } });
  const alex = recipe({ id: "x", name: "Warm Autumn", site: { name: "Alex Armitage", url: "https://x.example" } });
  const all = [...recipes, scott, alex];

  test("keeps only recipes from the chosen site", () => {
    expect(filterThirdParty(all, { q: "", look: "all", site: "Scott Tucker" }).map((r) => r.id)).toEqual(["s"]);
  });

  test("combines with search and look", () => {
    expect(filterThirdParty(all, { q: "lux", look: "mono", site: "Site" }).map((r) => r.id)).toEqual(["b"]);
    expect(filterThirdParty(all, { q: "lux", look: "all", site: "Alex Armitage" })).toEqual([]);
  });

  test("lists sites by recipe count, then name", () => {
    expect(siteOptions(all)).toEqual([
      { name: "Site", count: 3 },
      { name: "Alex Armitage", count: 1 },
      { name: "Scott Tucker", count: 1 },
    ]);
  });
});

describe("mergeDatasets", () => {
  test("combines sites newest first and finds recipes by site name", () => {
    const scott = recipe({ id: "s", name: "Natura", publishedAt: "2026-05-14", site: { name: "Scott Tucker", url: "https://s.example" } });
    const merged = mergeDatasets([
      { source: { name: "A", url: "", author: "" }, importedAt: "", recipes },
      { source: { name: "B", url: "", author: "" }, importedAt: "", recipes: [scott] },
    ]);
    expect(merged.map((r) => r.id)).toEqual(["s", "c", "b", "a"]);
    expect(filterThirdParty(merged, { q: "scott", look: "all", site: null }).map((r) => r.id)).toEqual(["s"]);
  });
});

describe("groupBySeries", () => {
  test("groups by post, newest first, without mutating input", () => {
    const input = [...recipes];
    const groups = groupBySeries(input);
    expect(groups.map((g) => [g.key, g.recipes.length])).toEqual([
      ["hawthorn", 1],
      ["lux", 2],
    ]);
    expect(input).toEqual(recipes);
  });
});

describe("helpers", () => {
  test("parses look with a safe default", () => {
    expect(parseLook("mono")).toBe("mono");
    expect(parseLook("weird")).toBe("all");
    expect(parseLook(null)).toBe("all");
  });

  test("translates camera setting labels", () => {
    expect(settingLabel("White Balance")).toBe("白平衡");
    expect(settingLabel("WB Shift (flash)")).toBe("白平衡偏移（闪光灯）");
    expect(settingLabel("White Balance (artificial light)")).toBe("白平衡（人造光）");
    expect(settingLabel("Film Grain")).toBe("胶片颗粒");
    expect(settingLabel("Picture Mode")).toBe("Picture Mode");
  });

  test("formats file sizes", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1012)).toBe("1012 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
  });
});
