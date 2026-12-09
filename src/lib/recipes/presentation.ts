import { parseSignedNumber } from "./normalize";
import type { Recipe, Tone } from "./types";

export const OFFICIAL_RECIPES_URL = "https://imagingcloud.nikon.com/recipe/release/";
const OFFICIAL_DETAIL_URL = "https://imagingcloud.nikon.com/recipe/release/detail/";

/** Deep link to a recipe's page on Nikon Imaging Cloud (Simplified Chinese UI). */
export function officialRecipeUrl(id: string): string {
  const params = new URLSearchParams({ id, sortType: "0", recipe_lang: "zhCn" });
  return `${OFFICIAL_DETAIL_URL}?${params.toString()}`;
}

export function thumbUrl(recipe: Pick<Recipe, "ownerId" | "id">): string {
  return `/api/thumb/${recipe.ownerId}/${recipe.id}`;
}

/** Tailwind classes for the tone swatch dot / bar. Kept literal so Tailwind can see them. */
export const TONE_SWATCH: Record<Tone, string> = {
  vivid: "bg-tone-vivid",
  natural: "bg-tone-natural",
  muted: "bg-tone-muted",
  mono: "bg-tone-mono",
};

interface ParamMeta {
  label: string;
  /** Symmetric-ish slider range used to draw the value bar. */
  min: number;
  max: number;
}

const PARAM_META: Record<string, ParamMeta> = {
  quickSharp: { label: "快速锐化", min: -2, max: 2 },
  sharpening: { label: "锐化", min: -3, max: 9 },
  middleRangeSharp: { label: "中间范围锐化", min: -5, max: 5 },
  clarity: { label: "清晰度", min: -5, max: 5 },
  contrast: { label: "对比度", min: -3, max: 3 },
  brightness: { label: "亮度", min: -1.5, max: 1.5 },
  saturation: { label: "饱和度", min: -100, max: 100 },
  hue: { label: "色相", min: -3, max: 3 },
  highlight: { label: "高光", min: -3, max: 3 },
  shadow: { label: "阴影", min: -3, max: 3 },
  whiteLevel: { label: "白色阶", min: -3, max: 3 },
  blackLevel: { label: "黑色阶", min: -3, max: 3 },
  effectLevel: { label: "效果等级", min: 0, max: 100 },
  filterEffect: { label: "滤镜效果", min: 0, max: 0 },
  toning: { label: "色调", min: 0, max: 0 },
  toningSaturation: { label: "色调饱和度", min: 1, max: 7 },
};

const PARAM_ORDER = Object.keys(PARAM_META);

/** Values that mean "controlled elsewhere" rather than a number. */
const SYMBOLIC_VALUE_LABEL: Record<string, string> = {
  gamma: "曲线控制",
  "-": "—",
  A: "自动",
};

export interface ParamRow {
  key: string;
  label: string;
  display: string;
  /** Position of the value on its bar, 0..1, or null when not numeric. */
  position: number | null;
  /** Position of zero on the bar, 0..1. */
  origin: number;
}

const CLASSIC_SATURATION_LIMIT = 3;
const FLEXIBLE_BASE = /FLEXIBLE/i;
/** Flexible Color exposes these tone sliders on -100..+100 instead of -3..+3. */
const FLEXIBLE_WIDE_KEYS = new Set(["contrast", "highlight", "shadow", "whiteLevel", "blackLevel"]);
const FLEXIBLE_LIMIT = 100;

export function paramRows(params: Record<string, string>, base: string): ParamRow[] {
  // Only Flexible Color uses -100..+100 saturation; classic Picture Controls use -3..+3.
  const isClassic = !FLEXIBLE_BASE.test(base);
  const keys = Object.keys(params).sort((a, b) => {
    const ia = PARAM_ORDER.indexOf(a);
    const ib = PARAM_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return keys.map((key) => {
    const raw = params[key];
    const meta = PARAM_META[key] ?? { label: key, min: 0, max: 0 };
    const value = parseSignedNumber(raw);
    const classicSaturation = isClassic && key === "saturation";
    const flexibleRange = !isClassic && FLEXIBLE_WIDE_KEYS.has(key);
    const min = classicSaturation ? -CLASSIC_SATURATION_LIMIT : flexibleRange ? -FLEXIBLE_LIMIT : meta.min;
    const max = classicSaturation ? CLASSIC_SATURATION_LIMIT : flexibleRange ? FLEXIBLE_LIMIT : meta.max;
    const span = max - min;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));

    return {
      key,
      label: meta.label,
      display: SYMBOLIC_VALUE_LABEL[raw] ?? raw,
      position: value !== null && span > 0 ? clamp((value - min) / span) : null,
      origin: span > 0 ? clamp((0 - min) / span) : 0,
    };
  });
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

/** "AUTO1" -> "自动 1"; anything else passes through. */
export function whiteBalanceLabel(value: string): string {
  const match = /^AUTO(\d)?$/i.exec(value);
  return match ? `自动${match[1] ? ` ${match[1]}` : ""}` : value;
}
