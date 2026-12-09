import type { ThirdPartyDataset, ThirdPartyRecipe, ThirdPartySetting } from "./types";

export const LOOKS = ["all", "color", "mono"] as const;
export type Look = (typeof LOOKS)[number];

export const LOOK_LABEL: Record<Look, string> = { all: "全部", color: "彩色", mono: "黑白" };

export function parseLook(value: string | null): Look {
  return LOOKS.includes(value as Look) ? (value as Look) : "all";
}

export interface ThirdPartyFilter {
  q: string;
  look: Look;
  /** Site name to keep, or null for every site. */
  site: string | null;
}

export function filterThirdParty(recipes: readonly ThirdPartyRecipe[], { q, look, site }: ThirdPartyFilter): ThirdPartyRecipe[] {
  const needle = q.trim().toLowerCase();
  return recipes.filter((recipe) => {
    if (look === "mono" && !recipe.isMono) return false;
    if (look === "color" && recipe.isMono) return false;
    if (site !== null && recipe.site.name !== site) return false;
    if (!needle) return true;
    return [recipe.name, recipe.seriesTitle, recipe.summary, recipe.intro, ...recipe.details, recipe.excerpt, recipe.author, recipe.site.name].some(
      (field) => field.toLowerCase().includes(needle),
    );
  });
}

/** Combine per-site datasets into one list, newest post first, ties by name. */
export function mergeDatasets(datasets: readonly ThirdPartyDataset[]): ThirdPartyRecipe[] {
  return datasets
    .flatMap((dataset) => dataset.recipes)
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.name.localeCompare(b.name));
}

export interface SiteOption {
  name: string;
  count: number;
}

/** The sites recipes come from, most recipes first, then by name. */
export function siteOptions(recipes: readonly ThirdPartyRecipe[]): SiteOption[] {
  const counts = new Map<string, number>();
  for (const recipe of recipes) counts.set(recipe.site.name, (counts.get(recipe.site.name) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .toSorted((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export interface SeriesGroup {
  key: string;
  label: string;
  publishedAt: string;
  recipes: ThirdPartyRecipe[];
}

/** Group by the post a recipe came from, newest post first, keeping input order inside a group. */
export function groupBySeries(recipes: readonly ThirdPartyRecipe[]): SeriesGroup[] {
  const groups = new Map<string, SeriesGroup>();
  for (const recipe of recipes) {
    const group = groups.get(recipe.seriesSlug);
    if (group) group.recipes.push(recipe);
    else
      groups.set(recipe.seriesSlug, {
        key: recipe.seriesSlug,
        label: recipe.seriesTitle,
        publishedAt: recipe.publishedAt,
        recipes: [recipe],
      });
  }
  return [...groups.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

const SETTING_LABEL: Record<string, string> = {
  "white balance": "白平衡",
  "wb shift": "白平衡偏移",
  "active d-lighting": "动态 D-Lighting",
  "ev compensation": "曝光补偿",
  "exposure compensation": "曝光补偿",
  "film grain": "胶片颗粒",
};

const CONDITION_LABEL: Record<string, string> = {
  flash: "闪光灯",
  outdoors: "户外",
  "artificial light": "人造光",
};

/** "White Balance (flash)" -> "白平衡（闪光灯）"; unknown labels pass through. */
export function settingLabel(label: string): string {
  const match = /^(.*?)\s*(?:\((.+)\))?$/.exec(label.trim());
  const base = match?.[1] ?? label;
  const condition = match?.[2];
  const zhBase = SETTING_LABEL[base.toLowerCase()] ?? base;
  if (!condition) return zhBase;
  return `${zhBase}（${CONDITION_LABEL[condition.toLowerCase()] ?? condition}）`;
}

export function translateSettings(settings: readonly ThirdPartySetting[]): ThirdPartySetting[] {
  return settings.map((s) => ({ label: settingLabel(s.label), value: s.value }));
}

export function formatFileSize(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}
