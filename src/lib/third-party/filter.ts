import type { ThirdPartyRecipe, ThirdPartySetting } from "./types";

export const LOOKS = ["all", "color", "mono"] as const;
export type Look = (typeof LOOKS)[number];

export const LOOK_LABEL: Record<Look, string> = { all: "全部", color: "彩色", mono: "黑白" };

export function parseLook(value: string | null): Look {
  return LOOKS.includes(value as Look) ? (value as Look) : "all";
}

export interface ThirdPartyFilter {
  q: string;
  look: Look;
}

export function filterThirdParty(recipes: readonly ThirdPartyRecipe[], { q, look }: ThirdPartyFilter): ThirdPartyRecipe[] {
  const needle = q.trim().toLowerCase();
  return recipes.filter((recipe) => {
    if (look === "mono" && !recipe.isMono) return false;
    if (look === "color" && recipe.isMono) return false;
    if (!needle) return true;
    return [recipe.name, recipe.seriesTitle, recipe.summary, recipe.intro, ...recipe.details, recipe.excerpt, recipe.author].some(
      (field) => field.toLowerCase().includes(needle),
    );
  });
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
