"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { replaceUrl } from "@/lib/url-state";

export type CatalogSource = "official" | "third";

const SOURCE_PARAM = "src";

/** Which catalogue is shown; switching drops the other catalogue's filters and open recipe. */
export function useCatalogSource(): [CatalogSource, (source: CatalogSource) => void] {
  const searchParams = useSearchParams();
  const source: CatalogSource = searchParams.get(SOURCE_PARAM) === "third" ? "third" : "official";

  const setSource = useCallback((next: CatalogSource) => {
    const params = new URLSearchParams();
    if (next === "third") params.set(SOURCE_PARAM, "third");
    replaceUrl(params);
    // If the list was scrolled, start the other catalogue from its top instead of mid-page.
    const anchor = document.querySelector("[data-catalog-top]");
    if (anchor && anchor.getBoundingClientRect().top < 0) anchor.scrollIntoView();
  }, []);

  return [source, setSource];
}
