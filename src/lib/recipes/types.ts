/** Tone bucket derived from Picture Control parameters. */
export type Tone = "mono" | "muted" | "natural" | "vivid";

export interface Creator {
  id: string;
  name: string;
  position: string;
  profile: string;
  avatar: string;
}

export interface ShotInfo {
  camera: string;
  lens: string;
  focalLength: string;
  fNumber: string;
  exposureTime: string;
  iso: string;
  whiteBalance: string;
  shootingDate: string;
}

export interface Recipe {
  id: string;
  ownerId: string;
  /** Full name as published, e.g. "Mellow Glow by Monamin". */
  name: string;
  /** Name without the "by Creator" suffix. */
  title: string;
  creatorId: string;
  creatorName: string;
  description: string;
  /** Picture Control the recipe is based on, e.g. "FLEXIBLE COLOR". */
  base: string;
  /** Remaining Picture Control parameters, label -> value as published. */
  params: Record<string, string>;
  tone: Tone;
  shot: ShotInfo;
  publicDate: string;
  likeCount: number;
  tags: string[];
  /** Intrinsic sample-image size, used to reserve space in the masonry grid. */
  width: number | null;
  height: number | null;
}

export interface RecipeDataset {
  fetchedAt: string;
  language: string;
  creators: Creator[];
  recipes: Recipe[];
}

/** An NP3 file for an official recipe, served from public/official-np3/. */
export interface OfficialNp3File {
  url: string;
  name: string;
  size: number;
}

export interface OfficialNp3Dataset {
  source: { name: string; url: string; commit: string };
  importedAt: string;
  /** Keyed by recipe id. */
  files: Record<string, OfficialNp3File>;
}
