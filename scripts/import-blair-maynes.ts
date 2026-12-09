/**
 * Import Blair Maynes's Nikon Imaging Recipes (blairmaynes.com/nikon-imaging-recipes) as third-party recipes.
 *
 *   node scripts/import-blair-maynes.ts
 *
 * The recipe page lists each recipe as: a title card (a photo with the name written on it), three
 * sample photos, an optional "See More Samples" page link and a Google Drive download link.
 * The title card is skipped; the gallery is the page's samples followed by the samples page.
 * Writes src/data/third-party/blair-maynes.json; re-running skips photos already converted.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parse, type HTMLElement } from "node-html-parser";
import type { ThirdPartyDataset, ThirdPartyRecipe } from "../src/lib/third-party/types.ts";
import { BLAIR_INTRO, BLAIR_META } from "./blair-maynes-meta.ts";
import { curl, publishSquarespacePhoto, slugify } from "./lib/remote-import.ts";

const ROOT = resolve(import.meta.dirname, "..");
const SITE_ROOT = "https://www.blairmaynes.com";
const PAGE_URL = `${SITE_ROOT}/nikon-imaging-recipes`;
const SITE = { name: "Blair Maynes", url: PAGE_URL };
const AUTHOR = "Blair Maynes";
const PUBLIC_DIR = join(ROOT, "public/third-party/blair-maynes");
const PUBLIC_URL = "/third-party/blair-maynes";
const OUTPUT = join(ROOT, "src/data/third-party/blair-maynes.json");
const MAX_GALLERY = 10;
/** NP3 files store the name the camera shows at a fixed offset, NUL-terminated. */
const NP3_NAME_OFFSET = 0x18;
const SQUARESPACE_IMAGE = /^https:\/\/images\.squarespace-cdn\.com\//;

interface RecipeBlock {
  photos: string[];
  samplesPath: string | null;
  driveId: string;
}

/** Squarespace images in document order, without the lazy-load duplicates. */
function squarespaceImages(root: HTMLElement): string[] {
  const urls = root.querySelectorAll("img[data-src]").map((img) => img.getAttribute("data-src") ?? "");
  return [...new Set(urls.filter((url) => SQUARESPACE_IMAGE.test(url)))];
}

/** Split the recipe page into blocks, each ending at a Google Drive download link. */
function readBlocks(html: string): RecipeBlock[] {
  const root = parse(html);
  const blocks: RecipeBlock[] = [];
  let photos: string[] = [];
  let samplesPath: string | null = null;
  const seen = new Set<string>();

  for (const element of root.querySelectorAll("img[data-src], a[href]")) {
    if (element.tagName === "IMG") {
      const src = element.getAttribute("data-src") ?? "";
      if (SQUARESPACE_IMAGE.test(src) && !seen.has(src)) {
        seen.add(src);
        photos = [...photos, src];
      }
      continue;
    }
    const href = element.getAttribute("href") ?? "";
    if (/^\/[\w-]+-samples$/.test(href)) samplesPath = href;
    const driveId = /drive\.google\.com\/file\/d\/([\w-]+)/.exec(href)?.[1];
    if (!driveId) continue;
    blocks.push({ photos, samplesPath, driveId });
    photos = [];
    samplesPath = null;
  }
  return blocks;
}

function readPageUpdatedOn(): string {
  const data: unknown = JSON.parse(curl(`${PAGE_URL}?format=json`));
  const updatedOn = (data as { collection?: { updatedOn?: unknown } }).collection?.updatedOn;
  if (typeof updatedOn !== "number") throw new Error("Recipe page has no update date");
  return new Date(updatedOn).toISOString().slice(0, 10);
}

function readNp3Name(bytes: Buffer): string {
  const end = bytes.indexOf(0, NP3_NAME_OFFSET);
  return bytes.subarray(NP3_NAME_OFFSET, end === -1 ? undefined : end).toString("utf8").trim();
}

function downloadNp3(driveId: string, workDir: string): Buffer {
  const scratch = join(workDir, `${driveId}.NP3`);
  curl(`https://drive.google.com/uc?export=download&id=${driveId}`, scratch);
  const bytes = readFileSync(scratch);
  if (bytes.subarray(0, 3).toString("latin1") !== "NCP") throw new Error(`Drive file ${driveId} is not an NP3 file`);
  return bytes;
}

function buildRecipe(block: RecipeBlock, publishedAt: string, workDir: string): ThirdPartyRecipe {
  const bytes = downloadNp3(block.driveId, workDir);
  const name = readNp3Name(bytes);
  const meta = BLAIR_META[name];
  if (!meta) console.warn(`  no meta for "${name}"`);
  const slug = slugify(name);

  const fileName = `${name}.NP3`;
  mkdirSync(join(PUBLIC_DIR, "files"), { recursive: true });
  writeFileSync(join(PUBLIC_DIR, "files", fileName), bytes);

  // The first photo of each block is a title card with the recipe name written on it.
  const pagePhotos = block.photos.slice(1);
  const samplePhotos = block.samplesPath ? squarespaceImages(parse(curl(`${SITE_ROOT}${block.samplesPath}`))) : [];
  const photos = [...new Set([...pagePhotos, ...samplePhotos])].slice(0, MAX_GALLERY);
  console.log(`${name}: ${pagePhotos.length} + ${samplePhotos.length} photo(s)`);
  const gallery = photos.flatMap(
    (url, index) => publishSquarespacePhoto(url, { publicDir: PUBLIC_DIR, publicUrl: PUBLIC_URL, slug, index, workDir }) ?? [],
  );
  if (gallery.length === 0) throw new Error(`No photos downloaded for ${name}`);

  return {
    id: `blair-maynes-${slug}`,
    name,
    summary: meta?.summary ?? "",
    details: meta?.details ?? [],
    tips: meta?.tips ?? [],
    isMono: meta?.mono ?? false,
    seriesSlug: "blair-maynes-imaging-recipes",
    seriesTitle: "Imaging Recipes",
    author: AUTHOR,
    sourceUrl: block.samplesPath ? `${SITE_ROOT}${block.samplesPath}` : PAGE_URL,
    publishedAt,
    intro: BLAIR_INTRO,
    excerpt: "",
    download: { kind: "file", url: `${PUBLIC_URL}/files/${encodeURIComponent(fileName)}`, name: fileName, size: bytes.length },
    settings: meta?.settings ?? [],
    site: SITE,
    cover: gallery[0],
    gallery,
  };
}

function main() {
  const blocks = readBlocks(curl(PAGE_URL));
  if (blocks.length === 0) throw new Error("No recipes found on the page");
  const publishedAt = readPageUpdatedOn();

  const workDir = mkdtempSync(join(tmpdir(), "blair-maynes-"));
  try {
    const recipes = blocks.map((block) => buildRecipe(block, publishedAt, workDir));
    const dataset: ThirdPartyDataset = {
      source: { ...SITE, author: AUTHOR },
      importedAt: new Date().toISOString(),
      recipes,
    };
    writeFileSync(OUTPUT, `${JSON.stringify(dataset, null, 2)}\n`);
    console.log(`\nWrote ${recipes.length} recipes to ${OUTPUT}`);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

main();
