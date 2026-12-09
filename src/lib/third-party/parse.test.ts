import { describe, expect, test } from "vitest";
import { attributeBlocks, headingRecipeIndex, normalizeKey, parsePost, type Block } from "./parse";

const file = (title: string): Block => ({ kind: "file", title, href: `../files/x/${title}.NP3`, fileName: `${title}.NP3` });
const img = (src: string): Block => ({ kind: "image", src });
const heading = (text: string): Block => ({ kind: "heading", text });
const table = (value: string): Block => ({ kind: "table", rows: [{ label: "White Balance", value }] });

describe("normalizeKey / headingRecipeIndex", () => {
  test("ignores punctuation and case", () => {
    expect(normalizeKey("LUX B&W HC")).toBe(normalizeKey("lux-bw-hc"));
  });

  test("prefers the longest matching recipe title", () => {
    expect(headingRecipeIndex("Modern Kodachrome sample gallery", ["Modern Chrome", "Modern-Kodachrome"])).toBe(1);
    expect(headingRecipeIndex("Closing thoughts", ["Modern Chrome"])).toBe(-1);
  });
});

describe("attributeBlocks", () => {
  test("gives every image to the only recipe and marks gallery images as samples", () => {
    const { recipes } = attributeBlocks([img("intro.jpg"), file("Solo"), table("Auto"), heading("Sample gallery"), img("s1.jpg")]);
    expect(recipes[0].images).toEqual([
      { src: "intro.jpg", isSample: false },
      { src: "s1.jpg", isSample: true },
    ]);
    expect(recipes[0].settings).toEqual([{ label: "White Balance", value: "Auto" }]);
  });

  test("uses per-recipe headings in set posts", () => {
    const { recipes, sharedImages } = attributeBlocks([
      img("cover.jpg"),
      heading("LUX Chrome"),
      img("chrome.jpg"),
      file("LUX Chrome"),
      heading("LUX Brass"),
      heading("Custom Picture Control file"),
      img("brass.jpg"),
      file("LUX Brass"),
    ]);
    expect(sharedImages.map((i) => i.src)).toEqual(["cover.jpg"]);
    expect(recipes[0].images).toEqual([{ src: "chrome.jpg", isSample: true }]);
    expect(recipes[1].images).toEqual([{ src: "brass.jpg", isSample: true }]);
  });

  test("gives photos after a file to that file in archive-style posts", () => {
    const { recipes, sharedImages } = attributeBlocks([img("hero.jpg"), file("A"), img("a1.jpg"), file("B"), img("b1.jpg")]);
    expect(sharedImages.map((i) => i.src)).toEqual(["hero.jpg"]);
    expect(recipes.map((r) => r.images.map((i) => i.src))).toEqual([["a1.jpg"], ["b1.jpg"]]);
  });

  test("shares one table between adjacent files but not across headings", () => {
    const adjacent = attributeBlocks([file("Std"), file("Plus"), table("Auto")]);
    expect(adjacent.recipes.map((r) => r.settings.length)).toEqual([1, 1]);

    const separated = attributeBlocks([file("Daido"), heading("Notes"), file("Contemporary"), table("Auto")]);
    expect(separated.recipes.map((r) => r.settings.length)).toEqual([0, 1]);
  });

  test("applies a table that precedes its file", () => {
    const { recipes } = attributeBlocks([table("Cloudy"), file("Late")]);
    expect(recipes[0].settings[0].value).toBe("Cloudy");
  });
});

describe("parsePost", () => {
  test("reads title, date, excerpt, source URL and file cards", () => {
    const html = `
      <p class="credit">离线副本。原文仍在 <a href="x.html">https://www.serbanjpg.com/demo-recipe/</a>。照片版权归作者。</p>
      <article>
        <p class="date">2025-10-07</p><h1>Demo - Nikon recipe</h1><p class="excerpt">A demo.</p>
        <img src="../images/demo/a.jpg">
        <a class="kg-file-card-container" href="../files/demo/Demo.NP3">
          <div class="kg-file-card-title">Demo</div><div class="kg-file-card-filename">Demo.NP3</div>
        </a>
        <table><tr><td>WB Shift</td><td>A1.5</td></tr></table>
      </article>`;
    const post = parsePost(html);
    expect(post).toMatchObject({ title: "Demo - Nikon recipe", date: "2025-10-07", excerpt: "A demo." });
    expect(post.sourceUrl).toBe("https://www.serbanjpg.com/demo-recipe/");
    expect(post.recipes[0]).toMatchObject({ title: "Demo", fileName: "Demo.NP3", settings: [{ label: "WB Shift", value: "A1.5" }] });
  });

  test("throws without an article", () => {
    expect(() => parsePost("<p>nope</p>")).toThrow();
  });
});
