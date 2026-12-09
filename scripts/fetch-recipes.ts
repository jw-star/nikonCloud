/**
 * Daily scraper for Nikon Imaging Cloud public recipes.
 *
 *   pnpm scrape                # writes src/data/recipes.json
 *   RECIPE_LANG=en pnpm scrape # other languages
 *
 * Only uses the two unauthenticated endpoints the official public pages call.
 * Sample-image URLs are signed and expire after about an hour, so they are NOT
 * stored; /api/thumb/[owner]/[id] resolves and proxies them on demand.
 */
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  creatorsResponseSchema,
  normalizeCreator,
  normalizeRecipe,
  parseJpegSize,
  parseRecipePath,
  recipeResponseSchema,
} from "../src/lib/recipes/normalize.ts";
import type { Recipe, RecipeDataset } from "../src/lib/recipes/types.ts";

const API_BASE = "https://api.user.ir.imagingcloud.nikon.com";
const LANGUAGE = process.env.RECIPE_LANG ?? "zh-cn";
const OUTPUT = resolve(import.meta.dirname, "../src/data/recipes.json");
const CONCURRENCY = 4;
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 800;
const JPEG_HEADER_BYTES = 65_535;
/** Refuse to overwrite good data if more than this share of recipes failed. */
const MAX_FAILURE_RATIO = 0.1;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url: string, init: RequestInit = {}): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
      if (response.ok || response.status === 206) return response;
      lastError = new Error(`HTTP ${response.status} for ${url}`);
      if (response.status < 500 && response.status !== 429) break;
    } catch (error: unknown) {
      lastError = error;
    }
    await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetchWithRetry(`${API_BASE}${path}`, { headers: { "Accept-Language": LANGUAGE } });
  return response.json();
}

async function fetchImageSize(url: string): Promise<{ width: number; height: number } | null> {
  if (!url) return null;
  try {
    const response = await fetchWithRetry(url, { headers: { Range: `bytes=0-${JPEG_HEADER_BYTES}` } });
    return parseJpegSize(new Uint8Array(await response.arrayBuffer()));
  } catch {
    return null; // Size is optional; the grid falls back to a default aspect ratio.
  }
}

async function mapPool<T, R>(items: readonly T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

interface Job {
  ownerId: string;
  id: string;
  creator: { id: string; name: string };
}

async function main(): Promise<void> {
  const creatorsResponse = creatorsResponseSchema.parse(await fetchJson("/info/creator"));
  const creators = creatorsResponse.creators.map(normalizeCreator);

  const seen = new Set<string>();
  const jobs: Job[] = creatorsResponse.creators.flatMap((creator) =>
    creator.recipes.flatMap((entry) => {
      const parsed = parseRecipePath(entry.path);
      if (!parsed || seen.has(parsed.id)) return [];
      seen.add(parsed.id);
      return [{ ...parsed, creator: { id: creator.id, name: creator.name.trim() } }];
    }),
  );

  const failures: string[] = [];
  const results = await mapPool(jobs, CONCURRENCY, async (job): Promise<Recipe | null> => {
    try {
      const raw = recipeResponseSchema.parse(await fetchJson(`/publicrecipe/${job.ownerId}/${job.id}`));
      const size = await fetchImageSize(raw.thumbnail);
      return normalizeRecipe(raw, { ownerId: job.ownerId, creator: job.creator, size });
    } catch (error: unknown) {
      failures.push(`${job.id}: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  });

  const recipes = results
    .filter((r): r is Recipe => r !== null)
    .sort((a, b) => b.publicDate.localeCompare(a.publicDate));

  if (recipes.length === 0 || failures.length / Math.max(jobs.length, 1) > MAX_FAILURE_RATIO) {
    process.stderr.write(`Aborting: ${failures.length}/${jobs.length} recipes failed.\n${failures.join("\n")}\n`);
    process.exit(1);
  }

  const dataset: RecipeDataset = {
    fetchedAt: new Date().toISOString(),
    language: creatorsResponse.language || LANGUAGE,
    creators,
    recipes,
  };
  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(dataset, null, 2)}\n`);

  const sized = recipes.filter((r) => r.width).length;
  process.stdout.write(
    `Saved ${recipes.length} recipes from ${creators.length} creators (${sized} with image size) to ${OUTPUT}\n`,
  );
  if (failures.length) process.stderr.write(`Skipped ${failures.length}:\n${failures.join("\n")}\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`fetch-recipes failed: ${error instanceof Error ? error.stack : String(error)}\n`);
  process.exit(1);
});
