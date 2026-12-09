/**
 * Import Scott Tucker's Nikon Z recipes (scotttuckerphoto.com) as third-party recipes.
 *
 *   node scripts/import-scott-tucker.ts
 *
 * Reads each post through Squarespace's `?format=json` view, downloads the linked NP3 files
 * (Dropbox) and the post's sample gallery, resizes the photos with macOS `sips`, and writes
 * src/data/third-party/scott-tucker.json. Re-running skips photos already converted.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parse } from "node-html-parser";
import type { ThirdPartyDataset, ThirdPartyRecipe } from "../src/lib/third-party/types.ts";
import { curl, publishSquarespacePhoto, slugify, stripTags } from "./lib/remote-import.ts";
import { SCOTT_META, SCOTT_POSTS } from "./scott-tucker-meta.ts";

const ROOT = resolve(import.meta.dirname, "..");
const SITE = { name: "Scott Tucker", url: "https://www.scotttuckerphoto.com/blog/tag/filmsim" };
const AUTHOR = "Scott Tucker";
const BLOG = "https://www.scotttuckerphoto.com/blog";
const PUBLIC_DIR = join(ROOT, "public/third-party/scott-tucker");
const PUBLIC_URL = "/third-party/scott-tucker";
const OUTPUT = join(ROOT, "src/data/third-party/scott-tucker.json");

const MAX_GALLERY = 10;
/** NP3 files store the name the camera shows at a fixed offset, NUL-terminated. */
const NP3_NAME_OFFSET = 0x18;

interface PostItem {
  title: string;
  body: string;
  excerpt: string;
  publishOn: number;
}

interface PostAssets {
  photos: string[];
  files: { name: string; url: string }[];
}

function fetchPost(slug: string): PostItem {
  const data: unknown = JSON.parse(curl(`${BLOG}/${slug}?format=json`));
  const item = (data as { item?: Partial<PostItem> }).item;
  if (!item || typeof item.body !== "string" || typeof item.title !== "string" || typeof item.publishOn !== "number") {
    throw new Error(`Unexpected response for post ${slug}`);
  }
  return { title: item.title, body: item.body, excerpt: item.excerpt ?? "", publishOn: item.publishOn };
}

/** Sample photos live in gallery blocks; image blocks hold references (e.g. Saul Leiter's own work). */
function readAssets(body: string): PostAssets {
  const root = parse(body);
  const photos = [
    ...new Set(root.querySelectorAll(".gallery-block img[data-src]").map((img) => img.getAttribute("data-src") ?? "")),
  ].filter(Boolean);
  const files = root
    .querySelectorAll("a[href]")
    .map((a) => new URL(a.getAttribute("href") ?? "", BLOG))
    .filter((url) => url.hostname.endsWith("dropbox.com") && /\.np3$/i.test(url.pathname))
    .map((url) => {
      url.searchParams.set("dl", "1");
      return { name: decodeURIComponent(url.pathname.split("/").pop() ?? ""), url: url.toString() };
    });
  return { photos, files: files.filter((f, i) => files.findIndex((g) => g.name === f.name) === i) };
}

function readNp3Name(bytes: Buffer): string {
  const end = bytes.indexOf(0, NP3_NAME_OFFSET);
  return bytes.subarray(NP3_NAME_OFFSET, end === -1 ? undefined : end).toString("utf8").trim();
}

function importPost(slug: string, workDir: string): ThirdPartyRecipe[] {
  const postMeta = SCOTT_POSTS[slug];
  const post = fetchPost(slug);
  const { photos, files } = readAssets(post.body);
  console.log(`${post.title.trim()}: ${files.length} NP3, ${photos.length} photo(s)`);
  if (files.length === 0 || photos.length === 0) throw new Error(`No NP3 or photos found in ${slug}`);

  // Each variant shows MAX_GALLERY photos starting one photo later, so only that many are needed.
  const needed = photos.slice(0, MAX_GALLERY + files.length - 1);
  const gallery = needed.flatMap(
    (url, index) => publishSquarespacePhoto(url, { publicDir: PUBLIC_DIR, publicUrl: PUBLIC_URL, slug, index, workDir }) ?? [],
  );
  const excerpt = stripTags(post.excerpt);
  const publishedAt = new Date(post.publishOn).toISOString().slice(0, 10);

  return files.map((file, variantIndex) => {
    const key = file.name.replace(/\.np3$/i, "");
    const meta = SCOTT_META[key];
    if (!meta) console.warn(`  no meta for "${key}"`);

    const fileOut = join(PUBLIC_DIR, "files", slug, file.name);
    mkdirSync(join(PUBLIC_DIR, "files", slug), { recursive: true });
    curl(file.url, fileOut);
    const bytes = readFileSync(fileOut);
    if (bytes.subarray(0, 3).toString("latin1") !== "NCP") throw new Error(`${file.name} is not an NP3 file`);
    const name = readNp3Name(bytes) || key;

    // Variants share one gallery; rotate it so each card opens on a different photo.
    const offset = variantIndex % gallery.length;
    const own = [...gallery.slice(offset), ...gallery.slice(0, offset)].slice(0, MAX_GALLERY);

    return {
      id: `scott-tucker-${slugify(key.replace(/^Scott-s-/i, ""))}`,
      name,
      summary: meta?.summary ?? excerpt,
      details: meta?.details ?? [],
      tips: meta?.tips ?? [],
      isMono: meta?.mono ?? false,
      seriesSlug: `scott-tucker-${slugify(postMeta.series)}`,
      seriesTitle: postMeta.series,
      author: AUTHOR,
      sourceUrl: `${BLOG}/${slug}`,
      publishedAt,
      intro: postMeta.intro,
      excerpt,
      download: { kind: "file", url: `${PUBLIC_URL}/files/${slug}/${encodeURIComponent(file.name)}`, name: file.name, size: bytes.length },
      settings: meta?.settings ?? [],
      site: SITE,
      cover: own[0],
      gallery: own,
    };
  });
}

function main() {
  const workDir = mkdtempSync(join(tmpdir(), "scott-tucker-"));
  try {
    const recipes = Object.keys(SCOTT_POSTS).flatMap((slug) => importPost(slug, workDir));
    const dataset: ThirdPartyDataset = {
      source: { ...SITE, author: AUTHOR },
      importedAt: new Date().toISOString(),
      recipes: recipes.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.name.localeCompare(b.name)),
    };
    writeFileSync(OUTPUT, `${JSON.stringify(dataset, null, 2)}\n`);
    console.log(`\nWrote ${recipes.length} recipes to ${OUTPUT}`);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

main();
