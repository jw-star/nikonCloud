export interface ThirdPartyImage {
  src: string;
  width: number;
  height: number;
}

export interface ThirdPartySetting {
  label: string;
  value: string;
}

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
  file: { url: string; name: string; size: number };
  settings: ThirdPartySetting[];
  cover: ThirdPartyImage;
  gallery: ThirdPartyImage[];
}

export interface ThirdPartyDataset {
  source: { name: string; url: string; author: string };
  importedAt: string;
  recipes: ThirdPartyRecipe[];
}
