/**
 * Matches NP3 file names (from github.com/shouryan01/Nikon-Recipes) to official recipes.
 * The files use the abbreviated name the camera shows, e.g. "VitalityFilm_Pmango.NP3" or
 * "Negative_RdCy_01b.NP3", so names are normalized and compared loosely.
 */

export interface NamedRecipe {
  id: string;
  name: string;
  creatorName: string;
}

/** File stems whose abbreviation is too far from the published name to match automatically. */
export const NP3_NAME_OVERRIDES: Readonly<Record<string, string>> = {
  CafeCat_yw: "Café Cat by yomowasa",
  CineAchromic: "CineBias Achromic by RED",
  "CineBias-BB": "CineBias BleachBypass by RED",
  "CineBias-C": "CineBias-C - Crisp Teal Contrast by RED",
  "CineBias-CC": "CineBias-CC - Noir Vibes by RED",
  "CineBias-T": "CineBias-T - Cool Atmosphere by RED",
  "CineBias-TC": "CineBias-TC - Green Edge Experimental by RED",
  "CineBias-WC": "CineBias WC - Grit & Glow by RED",
  GoldenBrownSiinapse: "Golden Brown by Siinapse",
  "MovieG&O_InstantF": "Movie Green Orange by Instant Film Studio",
  SunlightHappy_DAnn: "Sunlight & Happiness by D'Ann Boal",
};

const COLOR_ABBR: Readonly<Record<string, string>> = {
  Bu: "Blue",
  Cy: "Cyan",
  Gn: "Green",
  Ye: "Yellow",
  Rd: "Red",
  T: "Tungsten Color",
  TealOr: "Teal&Orange",
};

const MIN_SCORE = 7;

export function normalizeName(name: string): string {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

function expandColors(code: string): string | null {
  if (COLOR_ABBR[code]) return COLOR_ABBR[code];
  const parts = code.match(/[A-Z][a-z]*/g) ?? [];
  const colors = parts.map((part) => COLOR_ABBR[part]);
  return colors.length > 0 && colors.every(Boolean) ? colors.join("&") : null;
}

/** Nikon's own grading recipes ("Negative_RdCy_01b") expand to a full name; others return null. */
export function gradingName(stem: string): string | null {
  const negative = /^Negative_([A-Za-z]+)_(\d\d[ab])$/.exec(stem);
  if (negative) {
    const colors = expandColors(negative[1]);
    return colors ? `Negative Film ${colors} ${negative[2]}` : null;
  }
  const colorMode = /^ClrMode_([A-Za-z]+)_(\d\d[ab])$/.exec(stem);
  if (colorMode) {
    const colors = expandColors(colorMode[1]);
    return colors ? `Color Mode ${colors} ${colorMode[2]}` : null;
  }
  const bleach = /^BleachBypass_(\d\d[ab])$/.exec(stem);
  return bleach ? `Bleach Bypass ${bleach[1]}` : null;
}

const isSubsequence = (needle: string, haystack: string): boolean => {
  let index = 0;
  for (const char of haystack) if (char === needle[index]) index += 1;
  return index === needle.length;
};

function titleScore(fileTitle: string, recipeTitle: string): number {
  if (recipeTitle === fileTitle) return 10;
  if (recipeTitle.startsWith(fileTitle) || fileTitle.startsWith(recipeTitle)) return 6;
  return isSubsequence(fileTitle, recipeTitle) ? 4 : 0;
}

function creatorScore(fileCreator: string, recipeCreator: string): number {
  if (!fileCreator) return 0;
  if (recipeCreator.includes(fileCreator) || fileCreator.includes(recipeCreator)) return 5;
  if (isSubsequence(fileCreator, recipeCreator)) return 3;
  return recipeCreator.startsWith(fileCreator[0]) ? 1 : 0;
}

/** Best "Title_Creator" match, or null when nothing scores high enough or the top score is tied. */
function fuzzyMatch<T extends NamedRecipe>(stem: string, recipes: readonly T[]): T | null {
  const [title, creator = ""] = stem.split(/_(?=[^_]*$)/);
  const fileTitle = normalizeName(title);
  const fileCreator = normalizeName(creator);
  const scored = recipes
    .map((recipe) => ({
      recipe,
      score:
        titleScore(fileTitle, normalizeName(recipe.name.split(/ by /i)[0])) +
        creatorScore(fileCreator, normalizeName(recipe.creatorName)),
    }))
    .filter((entry) => entry.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score);
  const [best, runnerUp] = scored;
  if (!best || (runnerUp && runnerUp.score === best.score)) return null;
  return best.recipe;
}

/** The official recipe an NP3 file belongs to, or null when it can't be matched unambiguously. */
export function matchNp3File<T extends NamedRecipe>(fileName: string, recipes: readonly T[]): T | null {
  const stem = fileName.replace(/\.np3$/i, "");
  const exactName = NP3_NAME_OVERRIDES[stem] ?? gradingName(stem);
  if (exactName) {
    const target = normalizeName(exactName);
    return recipes.find((recipe) => normalizeName(recipe.name) === target) ?? null;
  }
  return fuzzyMatch(stem, recipes);
}
