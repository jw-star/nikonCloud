import { parse, type HTMLElement } from "node-html-parser";

export interface ParsedImage {
  src: string;
  /** True when the image sits in a sample-gallery section rather than a comparison or moodboard. */
  isSample: boolean;
}

/** One recipe file found in a post, with the images and settings attributed to it. */
export interface ParsedRecipe {
  title: string;
  fileHref: string;
  fileName: string;
  images: ParsedImage[];
  settings: { label: string; value: string }[];
}

export interface ParsedPost {
  title: string;
  date: string;
  excerpt: string;
  sourceUrl: string;
  recipes: ParsedRecipe[];
  /** Images not attributed to a single recipe (shared galleries, comparisons). */
  sharedImages: ParsedImage[];
}

export type Block =
  | { kind: "heading"; text: string }
  | { kind: "image"; src: string }
  | { kind: "file"; title: string; href: string; fileName: string }
  | { kind: "table"; rows: { label: string; value: string }[] };

const SOURCE_URL = /https:\/\/www\.serbanjpg\.com\/[\w\-./]+/;
const GALLERY_HEADING = /gallery/i;

/** Lowercase alphanumerics only, so "LUX B&W HC" and "lux-bw-hc" compare equal. */
export function normalizeKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function text(el: HTMLElement | null): string {
  return el?.text.replace(/\s+/g, " ").trim() ?? "";
}

function toBlocks(article: HTMLElement): Block[] {
  const nodes = article.querySelectorAll("h2, h3, img, .kg-file-card-container, table");
  return nodes.flatMap((node): Block[] => {
    const tag = node.tagName.toLowerCase();
    if (tag === "h2" || tag === "h3") return [{ kind: "heading", text: text(node) }];
    if (tag === "img") {
      const src = node.getAttribute("src");
      return src ? [{ kind: "image", src }] : [];
    }
    if (tag === "table") {
      const rows = node.querySelectorAll("tr").flatMap((tr) => {
        const [label, value] = tr.querySelectorAll("td").map(text);
        return label && value ? [{ label, value }] : [];
      });
      return rows.length > 0 ? [{ kind: "table", rows }] : [];
    }
    const href = node.getAttribute("href") ?? "";
    return [
      {
        kind: "file",
        title: text(node.querySelector(".kg-file-card-title")),
        href,
        fileName: text(node.querySelector(".kg-file-card-filename")) || href.split("/").pop() || "",
      },
    ];
  });
}

/** Index of the recipe a heading introduces, e.g. "Agfa Optima" or "Update: Juniper recipe". */
export function headingRecipeIndex(heading: string, titles: string[]): number {
  const key = normalizeKey(heading);
  // Prefer the longest matching title so "Modern Kodachrome" wins over shorter overlaps.
  let best = -1;
  let bestLength = 0;
  titles.forEach((title, index) => {
    const titleKey = normalizeKey(title);
    if (titleKey && key.includes(titleKey) && titleKey.length > bestLength) {
      best = index;
      bestLength = titleKey.length;
    }
  });
  return best;
}

/**
 * Attribute images and settings tables to recipe files.
 * - Posts with a heading per recipe: images under that heading belong to it.
 * - Other multi-recipe posts (file, then its photos, repeated): images after a file belong to it;
 *   images before the first file are shared.
 * A table applies to the files listed right before it (no heading in between),
 * or to the next file when it comes first.
 */
export function attributeBlocks(blocks: Block[]): { recipes: ParsedRecipe[]; sharedImages: ParsedImage[] } {
  const titles = blocks.flatMap((b) => (b.kind === "file" ? [b.title] : []));
  const recipes: ParsedRecipe[] = blocks.flatMap((b) =>
    b.kind === "file" ? [{ title: b.title, fileHref: b.href, fileName: b.fileName, images: [], settings: [] }] : [],
  );
  const sharedImages: ParsedImage[] = [];
  if (recipes.length === 0) return { recipes, sharedImages };

  const headingDriven = blocks.some((b) => b.kind === "heading" && headingRecipeIndex(b.text, titles) !== -1);
  const single = recipes.length === 1;

  let current = -1;
  let fileIndex = -1;
  let inGallery = false;
  let untabled: number[] = [];
  let tableBeforeFile: { label: string; value: string }[] | null = null;

  for (const block of blocks) {
    if (block.kind === "heading") {
      const index = headingDriven ? headingRecipeIndex(block.text, titles) : -1;
      if (index !== -1) current = index;
      // A recipe's own section counts as samples; so does anything titled "...gallery".
      inGallery = index !== -1 || GALLERY_HEADING.test(block.text);
      untabled = [];
    } else if (block.kind === "image") {
      // In set posts, everything under a recipe's own heading is a sample of it.
      const image = { src: block.src, isSample: inGallery || (headingDriven && !single && current !== -1) };
      if (single) recipes[0].images.push(image);
      else if (headingDriven) (current === -1 ? sharedImages : recipes[current].images).push(image);
      else if (fileIndex === -1) sharedImages.push(image);
      else recipes[fileIndex].images.push({ ...image, isSample: true });
    } else if (block.kind === "file") {
      fileIndex += 1;
      if (tableBeforeFile) {
        recipes[fileIndex].settings = tableBeforeFile;
        tableBeforeFile = null;
      } else {
        untabled.push(fileIndex);
      }
    } else if (untabled.length > 0) {
      untabled.forEach((i) => (recipes[i].settings = block.rows));
      untabled = [];
    } else {
      tableBeforeFile = block.rows;
    }
  }
  return { recipes, sharedImages };
}

export function parsePost(html: string): ParsedPost {
  const root = parse(html);
  const article = root.querySelector("article");
  if (!article) throw new Error("Post has no <article>");
  const credit = text(root.querySelector(".credit"));
  const { recipes, sharedImages } = attributeBlocks(toBlocks(article));
  return {
    title: text(article.querySelector("h1")),
    date: text(article.querySelector(".date")),
    excerpt: text(article.querySelector(".excerpt")),
    sourceUrl: SOURCE_URL.exec(credit)?.[0] ?? "",
    recipes,
    sharedImages,
  };
}
