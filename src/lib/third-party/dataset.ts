import "server-only";
import rawData from "@/data/third-party.json";
import type { ThirdPartyDataset } from "./types";

export const thirdPartyDataset = rawData as ThirdPartyDataset;
