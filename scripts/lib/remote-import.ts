/**
 * Shared helpers for importing third-party recipes from live websites.
 * Network access goes through curl so the system proxy settings apply; photos are resized with macOS `sips`.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";
import { parseJpegSize } from "../../src/lib/recipes/normalize.ts";
import type { ThirdPartyImage } from "../../src/lib/third-party/types.ts";

const MAX_EDGE = 1000;
const JPEG_QUALITY = 55;
/** Squarespace serves resized originals; fetch a size just above the web size. */
const SQUARESPACE_WIDTH = "1500w";
const MAX_RESPONSE_BYTES = 32 * 1024 * 1024;

/** GET a URL; returns the body, or writes it to `outFile` when given. Throws on HTTP errors. */
export function curl(url: string, outFile?: string): string {
  const args = ["-sfL", "--retry", "3", "--retry-all-errors", "--retry-delay", "2", "-A", "Mozilla/5.0", url];
  return execFileSync("curl", outFile ? [...args, "-o", outFile] : args, { encoding: "utf8", maxBuffer: MAX_RESPONSE_BYTES });
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function stripTags(html: string): string {
  return parse(html).textContent.replace(/\s+/g, " ").trim();
}

export interface PhotoTarget {
  /** Absolute folder under public/ for this source. */
  publicDir: string;
  /** URL prefix matching `publicDir`. */
  publicUrl: string;
  /** Sub-folder for the recipe or post. */
  slug: string;
  /** Position in the gallery, used as the file name. */
  index: number;
  /** Scratch folder for the full-size downloads. */
  workDir: string;
}

/**
 * Download a Squarespace-hosted photo, resize it to a web JPEG under public/ and return its URL and size.
 * Skips the download when the resized file already exists.
 */
export function publishSquarespacePhoto(url: string, { publicDir, publicUrl, slug, index, workDir }: PhotoTarget): ThirdPartyImage | null {
  const fileName = `${String(index + 1).padStart(2, "0")}.jpg`;
  const outPath = join(publicDir, slug, fileName);
  if (!existsSync(outPath)) {
    const original = join(workDir, `${slug}-${fileName}`);
    try {
      curl(`${url}?format=${SQUARESPACE_WIDTH}`, original);
    } catch {
      console.warn(`  failed to download ${url}`);
      return null;
    }
    mkdirSync(join(publicDir, slug), { recursive: true });
    execFileSync("sips", ["-Z", String(MAX_EDGE), "-s", "format", "jpeg", "-s", "formatOptions", String(JPEG_QUALITY), original, "--out", outPath], {
      stdio: "ignore",
    });
  }
  const size = parseJpegSize(readFileSync(outPath));
  if (!size) {
    console.warn(`  unreadable image ${outPath}`);
    return null;
  }
  return { src: `${publicUrl}/${slug}/${fileName}`, ...size };
}
