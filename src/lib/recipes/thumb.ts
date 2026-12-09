import "server-only";
import { recipeResponseSchema, signedUrlExpiry } from "./normalize";

const API_BASE = "https://api.user.ir.imagingcloud.nikon.com";
const IMAGE_HOST = "front.ir.imagingcloud.nikon.com";
const ID_PATTERN = /^[0-9A-Za-z]{8,40}$/;
const REQUEST_TIMEOUT_MS = 12_000;
/** Treat URLs as stale this long before CloudFront actually rejects them (~1h lifetime). */
const EXPIRY_SAFETY_SECONDS = 120;
const FALLBACK_TTL_SECONDS = 600;
const MAX_CACHE_ENTRIES = 1_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

interface SignedUrl {
  url: string;
  expiresAt: number; // epoch seconds
}

/** Signed URLs live ~1 hour; caching them avoids the slow (1–7 s) recipe lookup. */
const signedUrlCache = new Map<string, SignedUrl>();

const nowSeconds = () => Math.floor(Date.now() / 1000);

export function isValidRecipeId(value: string): boolean {
  return ID_PATTERN.test(value);
}

async function resolveSignedUrl(key: string, forceRefresh: boolean): Promise<SignedUrl | null> {
  const cached = signedUrlCache.get(key);
  if (!forceRefresh && cached && cached.expiresAt - EXPIRY_SAFETY_SECONDS > nowSeconds()) return cached;

  const response = await fetch(`${API_BASE}/publicrecipe/${key}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) return null;
  const parsed = recipeResponseSchema.safeParse(await response.json());
  if (!parsed.success) return null;

  const url = parsed.data.thumbnail;
  // Only ever proxy Nikon's own image CDN.
  if (!url || new URL(url).hostname !== IMAGE_HOST) return null;

  const entry = { url, expiresAt: signedUrlExpiry(url) ?? nowSeconds() + FALLBACK_TTL_SECONDS };
  if (signedUrlCache.size >= MAX_CACHE_ENTRIES) signedUrlCache.delete(signedUrlCache.keys().next().value as string);
  signedUrlCache.set(key, entry);
  return entry;
}

export interface ThumbnailImage {
  body: ArrayBuffer;
  contentType: string;
}

/**
 * Fetches the sample image bytes for a public recipe. Retries once with a
 * fresh signature if the cached one was rejected. Returns null if unavailable.
 */
export async function fetchThumbnail(ownerId: string, id: string): Promise<ThumbnailImage | null> {
  const key = `${ownerId}/${id}`;
  try {
    for (const forceRefresh of [false, true]) {
      const signed = await resolveSignedUrl(key, forceRefresh);
      if (!signed) return null;

      const image = await fetch(signed.url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), cache: "no-store" });
      if (image.status === 403) {
        signedUrlCache.delete(key); // Signature expired early; try once more.
        continue;
      }
      if (!image.ok) return null;

      const body = await image.arrayBuffer();
      if (body.byteLength === 0 || body.byteLength > MAX_IMAGE_BYTES) return null;
      // Upstream labels JPEGs as binary/octet-stream; serve the real type.
      return { body, contentType: "image/jpeg" };
    }
    return null;
  } catch (error: unknown) {
    console.error("fetchThumbnail failed", { key, error });
    return null;
  }
}
