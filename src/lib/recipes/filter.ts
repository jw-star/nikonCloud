import { parseSignedNumber } from "./normalize";
import type { Recipe, Tone } from "./types";

export type Texture = "crisp" | "neutral" | "soft";
export type SortKey = "newest" | "popular" | "name";
export type GroupKey = "none" | "creator" | "tone" | "camera";

export interface FilterState {
  q: string;
  tones: Tone[];
  texture: Texture | null;
  camera: string | null;
  sort: SortKey;
  group: GroupKey;
}

export const DEFAULT_FILTERS: FilterState = {
  q: "",
  tones: [],
  texture: null,
  camera: null,
  sort: "newest",
  group: "none",
};

export const TONES: readonly Tone[] = ["vivid", "natural", "muted", "mono"];
export const TEXTURES: readonly Texture[] = ["crisp", "neutral", "soft"];
export const SORTS: readonly SortKey[] = ["newest", "popular", "name"];
export const GROUPS: readonly GroupKey[] = ["none", "creator", "tone", "camera"];

export const TONE_LABEL: Record<Tone, string> = { vivid: "鲜艳", natural: "自然", muted: "低饱和", mono: "黑白" };
export const TEXTURE_LABEL: Record<Texture, string> = { crisp: "通透锐利", neutral: "中性", soft: "柔和" };
export const SORT_LABEL: Record<SortKey, string> = { newest: "最新发布", popular: "最受欢迎", name: "名称" };
export const GROUP_LABEL: Record<GroupKey, string> = { none: "不分组", creator: "按创作者", tone: "按色调", camera: "按样片机型" };

export function textureOf(recipe: Recipe): Texture {
  const clarity = parseSignedNumber(recipe.params.clarity) ?? 0;
  if (clarity > 0) return "crisp";
  if (clarity < 0) return "soft";
  return "neutral";
}

/** "NIKON Z6_3" -> "Z6III", "NIKON Z 8" -> "Z8". */
export function cameraLabel(model: string): string {
  const roman: Record<string, string> = { "2": "II", "3": "III" };
  const name = model
    .replace(/^NIKON\s+/i, "")
    .replace(/\s+/g, "")
    .replace(/_(\d)(C?)$/, (_m, n: string, c: string) => `${roman[n] ?? n}${c}`);
  return name || "未知机型";
}

function matchesQuery(recipe: Recipe, query: string): boolean {
  if (!query) return true;
  const haystack = [recipe.name, recipe.creatorName, recipe.description, recipe.shot.lens].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function filterRecipes(recipes: readonly Recipe[], filters: FilterState): Recipe[] {
  return recipes.filter(
    (recipe) =>
      matchesQuery(recipe, filters.q.trim()) &&
      (filters.tones.length === 0 || filters.tones.includes(recipe.tone)) &&
      (filters.texture === null || textureOf(recipe) === filters.texture) &&
      (filters.camera === null || cameraLabel(recipe.shot.camera) === filters.camera),
  );
}

export function sortRecipes(recipes: readonly Recipe[], sort: SortKey): Recipe[] {
  const compare: Record<SortKey, (a: Recipe, b: Recipe) => number> = {
    newest: (a, b) => b.publicDate.localeCompare(a.publicDate),
    popular: (a, b) => b.likeCount - a.likeCount || b.publicDate.localeCompare(a.publicDate),
    name: (a, b) => a.title.localeCompare(b.title, "zh-CN"),
  };
  return [...recipes].sort(compare[sort]);
}

export interface RecipeGroup {
  key: string;
  label: string;
  recipes: Recipe[];
}

export function groupRecipes(recipes: readonly Recipe[], group: GroupKey): RecipeGroup[] {
  if (group === "none") return [{ key: "all", label: "", recipes: [...recipes] }];

  const keyOf: Record<Exclude<GroupKey, "none">, (r: Recipe) => [string, string]> = {
    creator: (r) => [r.creatorId, r.creatorName],
    tone: (r) => [r.tone, TONE_LABEL[r.tone]],
    camera: (r) => [cameraLabel(r.shot.camera), cameraLabel(r.shot.camera)],
  };

  const groups = new Map<string, RecipeGroup>();
  for (const recipe of recipes) {
    const [key, label] = keyOf[group](recipe);
    const existing = groups.get(key);
    groups.set(key, { key, label, recipes: [...(existing?.recipes ?? []), recipe] });
  }

  const ordered = [...groups.values()];
  if (group === "tone") return ordered.sort((a, b) => TONES.indexOf(a.key as Tone) - TONES.indexOf(b.key as Tone));
  return ordered.sort((a, b) => b.recipes.length - a.recipes.length || a.label.localeCompare(b.label));
}

export function cameraOptions(recipes: readonly Recipe[]): string[] {
  const counts = new Map<string, number>();
  for (const r of recipes) {
    const label = cameraLabel(r.shot.camera);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([label]) => label);
}

/** Converts URL search params into a validated filter state. */
export function filtersFromParams(params: URLSearchParams): FilterState {
  const pick = <T extends string>(value: string | null, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  const tones = (params.get("tone") ?? "").split(",").filter((t): t is Tone => TONES.includes(t as Tone));
  const texture = params.get("texture");
  return {
    q: (params.get("q") ?? "").slice(0, 100),
    tones,
    texture: TEXTURES.includes(texture as Texture) ? (texture as Texture) : null,
    camera: params.get("camera")?.slice(0, 40) || null,
    sort: pick(params.get("sort"), SORTS, DEFAULT_FILTERS.sort),
    group: pick(params.get("group"), GROUPS, DEFAULT_FILTERS.group),
  };
}

/** Serializes filter state, omitting defaults so URLs stay short. */
export function filtersToParams(filters: FilterState, base?: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(base);
  const set = (key: string, value: string | null, isDefault: boolean) =>
    isDefault || !value ? params.delete(key) : params.set(key, value);
  set("q", filters.q.trim(), filters.q.trim() === "");
  set("tone", filters.tones.join(","), filters.tones.length === 0);
  set("texture", filters.texture, filters.texture === null);
  set("camera", filters.camera, filters.camera === null);
  set("sort", filters.sort, filters.sort === DEFAULT_FILTERS.sort);
  set("group", filters.group, filters.group === DEFAULT_FILTERS.group);
  return params;
}
