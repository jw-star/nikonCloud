/**
 * Pure transforms from the Nikon Imaging Cloud public API into our dataset.
 * Runtime imports are limited to `zod` so this file can run directly under
 * Node's type stripping (scripts/fetch-recipes.ts) as well as inside Next.js.
 */
import { z } from "zod";
import type { Creator, Recipe, ShotInfo, Tone } from "./types";

const text = z.string().nullish().transform((v) => v ?? "");
const looseValue = z
  .union([z.string(), z.number(), z.boolean()])
  .nullish()
  .transform((v) => (v === null || v === undefined ? "" : String(v)));

export const creatorsResponseSchema = z.object({
  language: text,
  creators: z.array(
    z.object({
      id: z.string(),
      name: text,
      position: text,
      profile: text,
      thumbnail: text,
      recipes: z.array(z.object({ name: text, path: z.string() })).default([]),
    }),
  ),
});
export type CreatorsResponse = z.infer<typeof creatorsResponseSchema>;

export const recipeResponseSchema = z.object({
  id: z.string(),
  name: text,
  recipeDetail: text,
  likeCount: z.number().nullish().transform((v) => v ?? 0),
  publicDate: text,
  shootingDate: text,
  camera: text,
  lens: text,
  pictureControl: z.record(z.string(), looseValue).nullish(),
  exif: z.record(z.string(), looseValue).nullish(),
  tags: z.array(z.unknown()).nullish(),
  thumbnail: text,
});
export type RecipeResponse = z.infer<typeof recipeResponseSchema>;

const PATH_PATTERN = /^\/publicrecipe\/([0-9A-Za-z]+)\/([0-9A-Za-z]+)$/;

/** Splits "/publicrecipe/<owner>/<id>" into its parts, rejecting anything else. */
export function parseRecipePath(path: string): { ownerId: string; id: string } | null {
  const match = PATH_PATTERN.exec(path);
  return match ? { ownerId: match[1], id: match[2] } : null;
}

/** "Mellow Glow by Monamin" -> "Mellow Glow". */
export function stripCreatorSuffix(name: string): string {
  const stripped = name.replace(/\s+by\s+.+$/i, "").trim();
  return stripped || name.trim();
}

/** Parses "+35" / "-1.50" style values; returns null for "gamma", "A", "-" etc. */
export function parseSignedNumber(value: string | undefined): number | null {
  if (!value || !/^[+-]?\d+(\.\d+)?$/.test(value.trim())) return null;
  return Number(value);
}

const SMALL_SCALE_LIMIT = 3; // Classic Picture Controls use -3..+3.
const SMALL_SCALE_STEP = 1;
const LARGE_SCALE_STEP = 15; // Flexible Color uses -100..+100.

export function classifyTone(base: string, params: Record<string, string>): Tone {
  if (/MONO|B&W|BLACK/i.test(base)) return "mono";
  const saturation = parseSignedNumber(params.saturation);
  if (saturation === null) return "natural";
  const step = Math.abs(saturation) <= SMALL_SCALE_LIMIT ? SMALL_SCALE_STEP : LARGE_SCALE_STEP;
  if (saturation <= -100) return "mono";
  if (saturation <= -step) return "muted";
  if (saturation >= step) return "vivid";
  return "natural";
}

const OMITTED_PARAM_KEYS = new Set(["settingName", "baseName"]);

function pickParams(pictureControl: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(pictureControl).filter(([key, value]) => !OMITTED_PARAM_KEYS.has(key) && value !== ""),
  );
}

function pickShot(response: RecipeResponse): ShotInfo {
  const exif = response.exif ?? {};
  return {
    camera: response.camera || exif.model || "",
    lens: response.lens || exif.lensModel || "",
    focalLength: exif.focalLength ?? "",
    fNumber: exif.fNumber ?? "",
    exposureTime: exif.exposureTime ?? "",
    iso: exif.iso ?? "",
    whiteBalance: exif.whiteBalance ?? "",
    shootingDate: response.shootingDate,
  };
}

export interface RecipeContext {
  ownerId: string;
  creator: Pick<Creator, "id" | "name">;
  size: { width: number; height: number } | null;
}

export function normalizeRecipe(response: RecipeResponse, context: RecipeContext): Recipe {
  const pictureControl = response.pictureControl ?? {};
  const base = pictureControl.baseName ?? "";
  const params = pickParams(pictureControl);
  return {
    id: response.id,
    ownerId: context.ownerId,
    name: response.name.trim(),
    title: stripCreatorSuffix(response.name),
    creatorId: context.creator.id,
    creatorName: context.creator.name,
    description: response.recipeDetail.trim(),
    base,
    params,
    tone: classifyTone(base, params),
    shot: pickShot(response),
    publicDate: response.publicDate,
    likeCount: response.likeCount,
    tags: (response.tags ?? []).filter((t): t is string => typeof t === "string"),
    width: context.size?.width ?? null,
    height: context.size?.height ?? null,
  };
}

export function normalizeCreator(raw: CreatorsResponse["creators"][number]): Creator {
  return { id: raw.id, name: raw.name.trim(), position: raw.position, profile: raw.profile, avatar: raw.thumbnail };
}

/** Reads the CloudFront signed-URL policy and returns its expiry (epoch seconds). */
export function signedUrlExpiry(url: string): number | null {
  try {
    const policy = new URL(url).searchParams.get("Policy");
    if (!policy) return null;
    const base64 = policy.replace(/-/g, "+").replace(/_/g, "=").replace(/~/g, "/");
    const json: unknown = JSON.parse(atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4)));
    const parsed = z
      .object({
        Statement: z.array(
          z.object({ Condition: z.object({ DateLessThan: z.object({ "AWS:EpochTime": z.number() }) }) }),
        ),
      })
      .safeParse(json);
    return parsed.success ? (parsed.data.Statement[0]?.Condition.DateLessThan["AWS:EpochTime"] ?? null) : null;
  } catch {
    return null;
  }
}

const SOF_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

/** Finds the frame size in the first bytes of a JPEG without decoding it. */
export function parseJpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (SOF_MARKERS.has(marker)) {
      const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
      return width > 0 && height > 0 ? { width, height } : null;
    }
    offset += 2 + length;
  }
  return null;
}
