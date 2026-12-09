import { describe, expect, test } from "vitest";
import { formatDate, officialRecipeUrl, paramRows, thumbUrl, whiteBalanceLabel } from "./presentation";

describe("paramRows", () => {
  test("orders known parameters and maps symbolic values", () => {
    const rows = paramRows({ saturation: "+50", sharpening: "+3.00", contrast: "gamma" }, "FLEXIBLE COLOR");
    expect(rows.map((r) => r.key)).toEqual(["sharpening", "contrast", "saturation"]);
    expect(rows[1]).toMatchObject({ display: "曲线控制", position: null });
  });

  test("places values on their bar relative to zero", () => {
    const [saturation] = paramRows({ saturation: "+50" }, "FLEXIBLE COLOR");
    expect(saturation.origin).toBe(0.5);
    expect(saturation.position).toBe(0.75);
  });

  test("uses the -3..+3 saturation scale for classic Picture Controls", () => {
    const [saturation] = paramRows({ saturation: "+3" }, "MORNING");
    expect(saturation.position).toBe(1);
  });

  test("uses -100..+100 tone sliders for Flexible Color but -3..+3 otherwise", () => {
    const [flexible] = paramRows({ contrast: "+50" }, "FLEXIBLE COLOR");
    const [classic] = paramRows({ contrast: "+1.5" }, "MORNING");
    expect(flexible.position).toBe(0.75);
    expect(classic.position).toBe(0.75);
  });

  test("clamps out-of-range values", () => {
    const [clarity] = paramRows({ clarity: "+9" }, "FLEXIBLE COLOR");
    expect(clarity.position).toBe(1);
  });

  test("keeps unknown parameters at the end with their raw key", () => {
    const rows = paramRows({ mystery: "1", clarity: "0" }, "FLEXIBLE COLOR");
    expect(rows.map((r) => r.label)).toEqual(["清晰度", "mystery"]);
  });
});

describe("helpers", () => {
  test("links to the recipe's official detail page", () => {
    expect(officialRecipeUrl("01M79W1TWZJQ5YQNM7AB23Z0PY")).toBe(
      "https://imagingcloud.nikon.com/recipe/release/detail/?id=01M79W1TWZJQ5YQNM7AB23Z0PY&sortType=0&recipe_lang=zhCn",
    );
  });

  test("encodes unexpected characters in the id", () => {
    expect(officialRecipeUrl("a&b")).toContain("id=a%26b&");
  });

  test("builds the thumbnail proxy URL", () => {
    expect(thumbUrl({ ownerId: "O1", id: "R1" })).toBe("/api/thumb/O1/R1");
  });

  test("formats dates and tolerates bad input", () => {
    expect(formatDate("2026-11-27T00:56:40+00:00")).toContain("2026");
    expect(formatDate("nope")).toBe("");
  });

  test("labels auto white balance", () => {
    expect(whiteBalanceLabel("AUTO1")).toBe("自动 1");
    expect(whiteBalanceLabel("DAYLIGHT")).toBe("DAYLIGHT");
  });
});
