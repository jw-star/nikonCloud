import { describe, expect, test } from "vitest";
import recipes from "../../data/recipes.json";
import blairMaynes from "../../data/third-party/blair-maynes.json";
import scottTucker from "../../data/third-party/scott-tucker.json";
import serbanjpg from "../../data/third-party/serbanjpg.json";
import { SCENE_ENTRIES, TONE_ONLY_ENTRIES, availablePicks, type GuideRecipeRef } from "./picking-guide";

const officialIds = new Set(recipes.recipes.map((r) => r.id));
const thirdIds = new Set([serbanjpg, scottTucker, blairMaynes].flatMap((d) => d.recipes.map((r) => r.id)));
const allPicks = [...SCENE_ENTRIES, ...TONE_ONLY_ENTRIES].flatMap((entry) => entry.picks);

describe("availablePicks", () => {
  test("drops recipes missing from the catalogue and keeps order", () => {
    const picks: GuideRecipeRef[] = [
      { catalog: "official", id: "a", label: "A" },
      { catalog: "third", id: "b", label: "B" },
      { catalog: "official", id: "c", label: "C" },
    ];
    const result = availablePicks(picks, (ref) => ref.id !== "b");
    expect(result.map((r) => r.id)).toEqual(["a", "c"]);
    expect(picks).toHaveLength(3);
  });
});

describe("guide content", () => {
  test("every pick points at a recipe in the current data", () => {
    const missing = allPicks.filter((ref) => !(ref.catalog === "official" ? officialIds : thirdIds).has(ref.id));
    expect(missing).toEqual([]);
  });

  test("every entry explains its basis and has at least one pick", () => {
    for (const entry of [...SCENE_ENTRIES, ...TONE_ONLY_ENTRIES]) {
      expect(entry.basis.length).toBeGreaterThan(0);
      expect(entry.picks.length).toBeGreaterThan(0);
    }
  });
});
