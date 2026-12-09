import { describe, expect, test } from "vitest";
import { filterThirdParty, formatFileSize, groupBySeries, parseLook, settingLabel } from "./filter";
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
    file: { url: "/f.NP3", name: "f.NP3", size: 1000 },
    settings: [],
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
    expect(filterThirdParty(recipes, { q: "", look: "mono" }).map((r) => r.id)).toEqual(["b"]);
    expect(filterThirdParty(recipes, { q: "", look: "color" }).map((r) => r.id)).toEqual(["a", "c"]);
  });

  test("searches name, series and the Chinese summary", () => {
    expect(filterThirdParty(recipes, { q: "徕卡", look: "all" }).map((r) => r.id)).toEqual(["a"]);
    expect(filterThirdParty(recipes, { q: "  lux ", look: "all" }).map((r) => r.id)).toEqual(["a", "b"]);
  });

  test("searches the detailed description and the translated series intro", () => {
    expect(filterThirdParty(recipes, { q: "北欧", look: "all" }).map((r) => r.id)).toEqual(["c"]);
    expect(filterThirdParty(recipes, { q: "秋日", look: "all" }).map((r) => r.id)).toEqual(["c"]);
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
    expect(settingLabel("Picture Mode")).toBe("Picture Mode");
  });

  test("formats file sizes", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1012)).toBe("1012 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
  });
});
