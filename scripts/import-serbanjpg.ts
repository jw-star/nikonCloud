/**
 * Import the offline copy of serbanjpg.com (src/static/offline) as third-party recipes.
 *
 *   node scripts/import-serbanjpg.ts
 *
 * Writes src/data/third-party/serbanjpg.json and copies web-sized images (macOS `sips`) and
 * NP3 files into public/third-party/serbanjpg/. Re-running skips images already converted.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { parseJpegSize } from "../src/lib/recipes/normalize.ts";
import { parsePost, type ParsedImage, type ParsedPost, type ParsedRecipe } from "../src/lib/third-party/parse.ts";
import type { ThirdPartyDataset, ThirdPartyImage, ThirdPartyRecipe } from "../src/lib/third-party/types.ts";
import { SERBANJPG_META, SERIES_INTRO } from "./serbanjpg-meta.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OFFLINE = join(ROOT, "src/static/offline");
const POSTS = join(OFFLINE, "posts");
const PUBLIC_DIR = join(ROOT, "public/third-party/serbanjpg");
const PUBLIC_URL = "/third-party/serbanjpg";
const OUTPUT = join(ROOT, "src/data/third-party/serbanjpg.json");
const SITE = { name: "SerbanJPG", url: "https://www.serbanjpg.com/tag/nikon-recipes/" };

const MAX_EDGE = 1000;
const JPEG_QUALITY = 55;
const MAX_GALLERY = 10;
const AUTHOR = "Mihai Șerban";
/** Comparison charts, moodboards and video thumbnails: not sample photos. */
const NOT_A_SAMPLE = /(^|[-_])(vs|comparison|compare|variants?|reference|ref|moodboard|toggles|thumb|grading|tonality|showcase|impact|differences|recipes?x|comp\d*)([-_.\d]|$)|moody-autumn|wb-|shadow-detail|shrub/i;

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Post slug -> cover image path, read from the offline index. */
function readCovers(): Map<string, string> {
  const html = readFileSync(join(OFFLINE, "index.html"), "utf8");
  const covers = new Map<string, string>();
  for (const match of html.matchAll(/href="posts\/([^"]+)\.html"><img src="([^"]+)"/g)) {
    covers.set(match[1], join(OFFLINE, match[2]));
  }
  return covers;
}

/** Convert one source image to a web-sized JPEG under public/, returning its URL and size. */
function publishImage(sourcePath: string, slug: string): ThirdPartyImage | null {
  if (!existsSync(sourcePath)) {
    console.warn(`  missing image ${sourcePath}`);
    return null;
  }
  const fileName = `${slugify(basename(sourcePath, extname(sourcePath)))}.jpg`;
  const outPath = join(PUBLIC_DIR, slug, fileName);
  if (!existsSync(outPath)) {
    mkdirSync(dirname(outPath), { recursive: true });
    execFileSync("sips", ["-Z", String(MAX_EDGE), "-s", "format", "jpeg", "-s", "formatOptions", String(JPEG_QUALITY), sourcePath, "--out", outPath], {
      stdio: "ignore",
    });
  }
  const size = parseJpegSize(readFileSync(outPath));
  if (!size) {
    console.warn(`  unreadable image ${outPath}`);
    return null;
  }
  return { src: `${PUBLIC_URL}/${slug}/${fileName}`, ...size };
}

/** Pick a recipe's sample photos: its own samples, then filename matches, then shared samples. */
function pickImages(recipe: ParsedRecipe, post: ParsedPost, pattern: RegExp | undefined): ParsedImage[] {
  const isPhoto = (img: ParsedImage) => !NOT_A_SAMPLE.test(basename(img.src));
  const own = recipe.images.filter(isPhoto);
  const shared = post.sharedImages.filter(isPhoto);
  // Variant samples can sit anywhere in a shared post, so match filenames across the whole post.
  const postImages = [...post.recipes.flatMap((r) => r.images), ...post.sharedImages].filter(isPhoto);
  const matched = pattern ? postImages.filter((img) => pattern.test(basename(img.src))) : [];
  const candidates = [matched, own.filter((img) => img.isSample), shared.filter((img) => img.isSample), own];
  const chosen = candidates.find((list) => list.length > 0) ?? [];
  return chosen.slice(0, MAX_GALLERY);
}

function buildRecipe(recipe: ParsedRecipe, post: ParsedPost, slug: string, cover: string | undefined): ThirdPartyRecipe | null {
  const meta = SERBANJPG_META[recipe.title];
  if (!meta) console.warn(`  no meta for "${recipe.title}"`);

  const gallery = pickImages(recipe, post, meta?.images).flatMap((img) => {
    const published = publishImage(resolve(POSTS, img.src), slug);
    return published ? [published] : [];
  });
  const coverImage = gallery[0] ?? (cover ? publishImage(cover, slug) : null);
  if (!coverImage) {
    console.warn(`  skipping "${recipe.title}": no image`);
    return null;
  }

  const sourceFile = resolve(POSTS, recipe.fileHref);
  const fileName = basename(sourceFile);
  const fileOut = join(PUBLIC_DIR, "files", slug, fileName);
  mkdirSync(dirname(fileOut), { recursive: true });
  copyFileSync(sourceFile, fileOut);

  return {
    id: `serbanjpg-${slugify(recipe.title)}`,
    name: recipe.title,
    summary: meta?.summary ?? post.excerpt,
    details: meta?.details ?? [],
    tips: meta?.tips ?? [],
    isMono: meta?.mono ?? false,
    seriesSlug: slug,
    seriesTitle: post.title.replace(/\s*[-–]\s*Nikon.*$/i, ""),
    author: AUTHOR,
    sourceUrl: post.sourceUrl,
    publishedAt: post.date,
    intro: SERIES_INTRO[slug] ?? "",
    excerpt: post.excerpt,
    download: { kind: "file", url: `${PUBLIC_URL}/files/${slug}/${encodeURIComponent(fileName)}`, name: fileName, size: readFileSync(sourceFile).length },
    settings: recipe.settings,
    site: SITE,
    cover: coverImage,
    gallery,
  };
}

function main() {
  const covers = readCovers();
  const recipes: ThirdPartyRecipe[] = [];

  for (const file of readdirSync(POSTS).filter((f) => f.endsWith(".html")).sort()) {
    const slug = basename(file, ".html");
    const post = parsePost(readFileSync(join(POSTS, file), "utf8"));
    console.log(`${post.title}: ${post.recipes.length} recipe(s)`);
    if (!SERIES_INTRO[slug]) console.warn(`  no Chinese intro for ${slug}`);
    for (const recipe of post.recipes) {
      const built = buildRecipe(recipe, post, slug, covers.get(slug));
      if (built) recipes.push(built);
    }
  }

  const dataset: ThirdPartyDataset = {
    source: { ...SITE, author: AUTHOR },
    importedAt: new Date().toISOString(),
    recipes: recipes.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.name.localeCompare(b.name)),
  };
  writeFileSync(OUTPUT, `${JSON.stringify(dataset, null, 2)}\n`);
  console.log(`\nWrote ${recipes.length} recipes to ${OUTPUT}`);
}

main();
