export interface ImageLoadProbe {
  complete: boolean;
  naturalWidth: number;
}

/**
 * Tells whether an <img> already settled before React could attach onLoad /
 * onError (common for cached or eagerly loaded images during hydration).
 * Returns null while the image is still loading or lazily deferred.
 */
export function settledImageState(image: ImageLoadProbe): "loaded" | "error" | null {
  if (!image.complete) return null;
  return image.naturalWidth > 0 ? "loaded" : "error";
}
