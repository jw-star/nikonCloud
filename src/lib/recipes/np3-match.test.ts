import { describe, expect, test } from "vitest";
import np3 from "../../data/official-np3.json";
import { gradingName, matchNp3File, normalizeName, type NamedRecipe } from "./np3-match";

const recipe = (id: string, name: string, creatorName: string): NamedRecipe => ({ id, name, creatorName });

const RECIPES: NamedRecipe[] = [
  recipe("vitality", "Vitality Film by Peng Mango", "Peng Mango"),
  recipe("nature", "Nature by Links", "Links"),
  recipe("rdcy-b", "NegativeFilm Red&Cyan 01b", "Nikon"),
  recipe("tungsten-a", "Negative Film Tungsten Color 01a", "Nikon"),
  recipe("teal", "Color Mode Teal&Orange 01a", "Nikon"),
  recipe("woo", "Movie Green Orange by Noise Woo", "Noise Woo"),
  recipe("instant", "Movie Green Orange by Instant Film Studio", "Instant Film Studio"),
  recipe("cafe", "Café Cat by yomowasa", "yomowasa"),
  recipe("sunlight", "Sunlight & Happiness by D'Ann Boal", "D’Ann Boal"),
];

describe("normalizeName", () => {
  test("drops accents, apostrophes and punctuation and spells out &", () => {
    expect(normalizeName("Café Cat")).toBe("cafecat");
    expect(normalizeName("D’Ann Boal")).toBe(normalizeName("D'Ann Boal"));
    expect(normalizeName("Red&Cyan 01b")).toBe("redandcyan01b");
  });
});

describe("gradingName", () => {
  test("expands Nikon's colour abbreviations", () => {
    expect(gradingName("Negative_RdCy_01b")).toBe("Negative Film Red&Cyan 01b");
    expect(gradingName("Negative_T_01a")).toBe("Negative Film Tungsten Color 01a");
    expect(gradingName("ClrMode_TealOr_01a")).toBe("Color Mode Teal&Orange 01a");
    expect(gradingName("BleachBypass_01a")).toBe("Bleach Bypass 01a");
  });

  test("returns null for creator recipes and unknown colours", () => {
    expect(gradingName("Nature_Links")).toBeNull();
    expect(gradingName("Negative_Pk_01a")).toBeNull();
  });
});

describe("matchNp3File", () => {
  test("matches abbreviated title and creator", () => {
    expect(matchNp3File("VitalityFilm_Pmango.NP3", RECIPES)?.id).toBe("vitality");
    expect(matchNp3File("Nature_Links.NP3", RECIPES)?.id).toBe("nature");
  });

  test("matches grading recipes regardless of NegativeFilm spacing", () => {
    expect(matchNp3File("Negative_RdCy_01b.NP3", RECIPES)?.id).toBe("rdcy-b");
    expect(matchNp3File("Negative_T_01a.NP3", RECIPES)?.id).toBe("tungsten-a");
    expect(matchNp3File("ClrMode_TealOr_01a.NP3", RECIPES)?.id).toBe("teal");
  });

  test("tells recipes with the same title apart by creator", () => {
    expect(matchNp3File("MV Green Orange_Woo.NP3", RECIPES)?.id).toBe("woo");
    expect(matchNp3File("MovieG&O_InstantF.NP3", RECIPES)?.id).toBe("instant");
  });

  test("uses overrides for names that are too far apart", () => {
    expect(matchNp3File("CafeCat_yw.NP3", RECIPES)?.id).toBe("cafe");
    expect(matchNp3File("SunlightHappy_DAnn.NP3", RECIPES)?.id).toBe("sunlight");
  });

  test("returns null when nothing matches", () => {
    expect(matchNp3File("Unknown_Nobody.NP3", RECIPES)).toBeNull();
    expect(matchNp3File("Negative_Bu_01a.NP3", RECIPES)).toBeNull();
  });
});

describe("official-np3.json", () => {
  const entries = Object.entries(np3.files);

  test("every file is served from public/", () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const [, file] of entries) {
      expect(file.url.startsWith("/official-np3/")).toBe(true);
      expect(file.size).toBeGreaterThan(0);
    }
  });

  test("no file is assigned to two recipes", () => {
    const names = entries.map(([, file]) => file.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
