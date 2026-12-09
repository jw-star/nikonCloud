import { describe, expect, test } from "vitest";
import {
  classifyTone,
  normalizeRecipe,
  parseJpegSize,
  parseRecipePath,
  parseSignedNumber,
  recipeResponseSchema,
  signedUrlExpiry,
  stripCreatorSuffix,
} from "./normalize";

describe("parseRecipePath", () => {
  test("splits a public recipe path", () => {
    expect(parseRecipePath("/publicrecipe/0000000022787351/01M79W1V1NX4P2D2JDSJA0N0RQ")).toEqual({
      ownerId: "0000000022787351",
      id: "01M79W1V1NX4P2D2JDSJA0N0RQ",
    });
  });

  test("rejects paths that could escape the API", () => {
    expect(parseRecipePath("/publicrecipe/../admin/x")).toBeNull();
    expect(parseRecipePath("https://evil.example/publicrecipe/1/2")).toBeNull();
  });
});

describe("stripCreatorSuffix", () => {
  test("removes the trailing creator credit", () => {
    expect(stripCreatorSuffix("Mellow Glow by Monamin")).toBe("Mellow Glow");
  });

  test("keeps names without a credit", () => {
    expect(stripCreatorSuffix("Cinematic Blue")).toBe("Cinematic Blue");
  });
});

describe("parseSignedNumber", () => {
  test("parses signed decimals and rejects symbolic values", () => {
    expect(parseSignedNumber("+35")).toBe(35);
    expect(parseSignedNumber("-1.50")).toBe(-1.5);
    expect(parseSignedNumber("gamma")).toBeNull();
    expect(parseSignedNumber("-")).toBeNull();
    expect(parseSignedNumber(undefined)).toBeNull();
  });
});

describe("classifyTone", () => {
  test("treats monochrome bases as mono", () => {
    expect(classifyTone("MONOCHROME", { saturation: "+2" })).toBe("mono");
  });

  test("uses a large step for Flexible Color's -100..+100 range", () => {
    expect(classifyTone("FLEXIBLE COLOR", { saturation: "+35" })).toBe("vivid");
    expect(classifyTone("FLEXIBLE COLOR", { saturation: "-20" })).toBe("muted");
    expect(classifyTone("FLEXIBLE COLOR", { saturation: "+10" })).toBe("natural");
    expect(classifyTone("FLEXIBLE COLOR", { saturation: "-100" })).toBe("mono");
  });

  test("uses a step of one for the classic -3..+3 range", () => {
    expect(classifyTone("STANDARD", { saturation: "+1" })).toBe("vivid");
    expect(classifyTone("STANDARD", { saturation: "-2" })).toBe("muted");
    expect(classifyTone("STANDARD", { saturation: "A" })).toBe("natural");
  });
});

describe("normalizeRecipe", () => {
  test("maps the API shape and drops redundant picture control keys", () => {
    const response = recipeResponseSchema.parse({
      id: "R1",
      name: "La Mer by Lou Jasmine",
      recipeDetail: "  soft blues \n",
      likeCount: null,
      publicDate: "2026-11-27T00:56:40+00:00",
      shootingDate: "2026-07-03T15:08:57+00:00",
      camera: "NIKON Z5_2C",
      lens: "",
      pictureControl: { settingName: "LaMer", baseName: "FLEXIBLE COLOR", saturation: "-30", clarity: "+0.50" },
      exif: { lensModel: "NIKKOR Z 40mm f/2", iso: 100, fNumber: 2 },
      tags: ["sea", 3],
      thumbnail: "https://example.com/x.jpg",
    });

    const recipe = normalizeRecipe(response, {
      ownerId: "O1",
      creator: { id: "C1", name: "Lou Jasmine" },
      size: { width: 1200, height: 800 },
    });

    expect(recipe).toMatchObject({
      id: "R1",
      ownerId: "O1",
      title: "La Mer",
      creatorName: "Lou Jasmine",
      description: "soft blues",
      base: "FLEXIBLE COLOR",
      params: { saturation: "-30", clarity: "+0.50" },
      tone: "muted",
      likeCount: 0,
      tags: ["sea"],
      width: 1200,
      height: 800,
    });
    expect(recipe.shot).toMatchObject({ lens: "NIKKOR Z 40mm f/2", iso: "100", fNumber: "2" });
  });
});

describe("signedUrlExpiry", () => {
  test("reads the epoch time from a CloudFront policy", () => {
    const policy = btoa(
      JSON.stringify({ Statement: [{ Condition: { DateLessThan: { "AWS:EpochTime": 1796786396 } } }] }),
    )
      .replace(/\+/g, "-")
      .replace(/=/g, "_")
      .replace(/\//g, "~");
    expect(signedUrlExpiry(`https://cdn.example/a.jpg?Policy=${policy}&Signature=x`)).toBe(1796786396);
  });

  test("returns null for unsigned or malformed URLs", () => {
    expect(signedUrlExpiry("https://cdn.example/a.jpg")).toBeNull();
    expect(signedUrlExpiry("not a url")).toBeNull();
    expect(signedUrlExpiry("https://cdn.example/a.jpg?Policy=%%%")).toBeNull();
  });
});

describe("parseJpegSize", () => {
  test("finds dimensions after an APP0 segment", () => {
    const bytes = new Uint8Array([
      0xff, 0xd8, // SOI
      0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, // APP0, length 4
      0xff, 0xc0, 0x00, 0x11, 0x08, 0x03, 0x20, 0x04, 0xb0, 0x03, 0x00, 0x00, // SOF0: 800 x 1200
    ]);
    expect(parseJpegSize(bytes)).toEqual({ width: 1200, height: 800 });
  });

  test("returns null for non-JPEG input", () => {
    expect(parseJpegSize(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBeNull();
  });
});
