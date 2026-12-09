export interface ThirdPartyImage {
  src: string;
  width: number;
  height: number;
}

export interface ThirdPartySetting {
  label: string;
  value: string;
}

/** The website a recipe was collected from. */
export interface ThirdPartySite {
  name: string;
  url: string;
}

/** An NP3 file served by this site. */
export interface ThirdPartyFile {
  kind: "file";
  url: string;
  name: string;
  size: number;
}

/** The author hands the NP3 out on their own page (e.g. behind a newsletter sign-up). */
export interface ThirdPartyExternalDownload {
  kind: "external";
  url: string;
  /** Chinese note on how to get the file there. */
  note: string;
}

export type ThirdPartyDownload = ThirdPartyFile | ThirdPartyExternalDownload;

export interface ThirdPartyRecipe {
  id: string;
  name: string;
  /** Chinese one-liner written for this site; falls back to the English excerpt. */
  summary: string;
  /** Chinese paragraphs: the look, its inspiration and when to use it. */
  details: string[];
  /** The author's shooting notes, in Chinese. */
  tips: string[];
  isMono: boolean;
  seriesSlug: string;
  seriesTitle: string;
  author: string;
  sourceUrl: string;
  publishedAt: string;
  /** Chinese translation of the post's excerpt. */
  intro: string;
  /** Original English excerpt of the post the recipe comes from. */
  excerpt: string;
  download: ThirdPartyDownload;
  settings: ThirdPartySetting[];
  site: ThirdPartySite;
  cover: ThirdPartyImage;
  gallery: ThirdPartyImage[];
}

export interface ThirdPartyDataset {
  source: ThirdPartySite & { author: string };
  importedAt: string;
  recipes: ThirdPartyRecipe[];
}
