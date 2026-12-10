import "server-only";
import rawData from "@/data/official-np3.json";
import type { OfficialNp3Dataset, OfficialNp3File } from "./types";

/** NP3 files for official recipes, keyed by recipe id; written by `pnpm import:official-np3`. */
export const officialNp3Files: Readonly<Record<string, OfficialNp3File>> = (rawData as OfficialNp3Dataset).files;
