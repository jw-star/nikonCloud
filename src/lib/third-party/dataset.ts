import "server-only";
import blairMaynes from "@/data/third-party/blair-maynes.json";
import scottTucker from "@/data/third-party/scott-tucker.json";
import serbanjpg from "@/data/third-party/serbanjpg.json";
import { mergeDatasets } from "./filter";
import type { ThirdPartyDataset } from "./types";

/** Every third-party recipe, newest post first. */
export const thirdPartyRecipes = mergeDatasets(
  [serbanjpg, scottTucker, blairMaynes].map((dataset) => dataset as ThirdPartyDataset),
);
