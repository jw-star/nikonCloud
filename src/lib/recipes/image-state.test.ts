import { describe, expect, test } from "vitest";
import { settledImageState } from "./image-state";

describe("settledImageState", () => {
  test("reports images that finished before React attached onLoad", () => {
    expect(settledImageState({ complete: true, naturalWidth: 1620 })).toBe("loaded");
  });

  test("reports images that already failed", () => {
    expect(settledImageState({ complete: true, naturalWidth: 0 })).toBe("error");
  });

  test("returns null while the image is still loading or lazily deferred", () => {
    expect(settledImageState({ complete: false, naturalWidth: 0 })).toBeNull();
  });
});
