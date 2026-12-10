/**
 * Attach NP3 files to official recipes, taken from github.com/shouryan01/Nikon-Recipes.
 *
 *   node scripts/import-official-np3.ts [path-to-local-clone]
 *
 * Without a path the repository is shallow-cloned to a temp folder. Files from its "Nikon Creators"
 * and "Color Grading" folders are matched to src/data/recipes.json by name (see np3-match.ts),
 * copied to public/official-np3/ and listed in src/data/official-np3.json keyed by recipe id.
 * Re-run after `pnpm scrape` adds recipes.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import recipeData from "../src/data/recipes.json" with { type: "json" };
import { matchNp3File } from "../src/lib/recipes/np3-match.ts";
import type { OfficialNp3Dataset, OfficialNp3File } from "../src/lib/recipes/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const REPO_URL = "https://github.com/shouryan01/Nikon-Recipes";
const FOLDERS = ["Nikon Creators", "Color Grading"];
const PUBLIC_DIR = join(ROOT, "public/official-np3");
const PUBLIC_URL = "/official-np3";
const OUTPUT = join(ROOT, "src/data/official-np3.json");
const NP3_MAGIC = "NCP";

function checkout(localPath: string | undefined): { dir: string; cleanup: () => void } {
  if (localPath) return { dir: resolve(localPath), cleanup: () => {} };
  const dir = mkdtempSync(join(tmpdir(), "nikon-recipes-"));
  execFileSync("git", ["clone", "--depth", "1", REPO_URL, dir], { stdio: "inherit" });
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

function main() {
  const { dir, cleanup } = checkout(process.argv[2]);
  try {
    const commit = execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    rmSync(PUBLIC_DIR, { recursive: true, force: true });
    mkdirSync(PUBLIC_DIR, { recursive: true });

    const recipes = recipeData.recipes;
    const entries: [string, OfficialNp3File][] = [];
    const unmatched: string[] = [];

    for (const folder of FOLDERS) {
      for (const name of readdirSync(join(dir, folder)).filter((file) => /\.np3$/i.test(file)).sort()) {
        const bytes = readFileSync(join(dir, folder, name));
        if (bytes.subarray(0, 3).toString("latin1") !== NP3_MAGIC) throw new Error(`${folder}/${name} is not an NP3 file`);
        const recipe = matchNp3File(name, recipes);
        if (!recipe) {
          unmatched.push(`${folder}/${name}`);
          continue;
        }
        if (entries.some(([id]) => id === recipe.id)) throw new Error(`${name} matches ${recipe.name}, which already has a file`);
        writeFileSync(join(PUBLIC_DIR, name), bytes);
        entries.push([recipe.id, { url: `${PUBLIC_URL}/${encodeURIComponent(name)}`, name, size: bytes.length }]);
      }
    }

    const dataset: OfficialNp3Dataset = {
      source: { name: "shouryan01/Nikon-Recipes", url: REPO_URL, commit },
      importedAt: new Date().toISOString(),
      files: Object.fromEntries(entries),
    };
    writeFileSync(OUTPUT, `${JSON.stringify(dataset, null, 2)}\n`);

    const withoutFile = recipes.filter((recipe) => !dataset.files[recipe.id]).map((recipe) => recipe.name);
    console.log(`Matched ${entries.length} file(s); wrote ${OUTPUT}`);
    if (unmatched.length > 0) console.warn(`Unmatched files:\n  ${unmatched.join("\n  ")}`);
    if (withoutFile.length > 0) console.log(`Recipes without a file (${withoutFile.length}):\n  ${withoutFile.join("\n  ")}`);
  } finally {
    cleanup();
  }
}

main();
