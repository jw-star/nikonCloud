"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { filtersFromParams, filtersToParams, type FilterState } from "@/lib/recipes/filter";

const SELECTED_PARAM = "r";

function replaceUrl(params: URLSearchParams): void {
  const query = params.toString();
  // Native history updates are picked up by useSearchParams without a server round trip.
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

export interface RecipeFiltersApi {
  filters: FilterState;
  setFilters: (patch: Partial<FilterState>) => void;
  resetFilters: () => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
}

/** Filter, sort, group and the open recipe all live in the URL so views are shareable. */
export function useRecipeFilters(): RecipeFiltersApi {
  const searchParams = useSearchParams();
  const filters = useMemo(() => filtersFromParams(new URLSearchParams(searchParams)), [searchParams]);
  const selectedId = searchParams.get(SELECTED_PARAM);

  const setFilters = useCallback(
    (patch: Partial<FilterState>) => {
      const current = new URLSearchParams(window.location.search);
      replaceUrl(filtersToParams({ ...filtersFromParams(current), ...patch }, current));
    },
    [],
  );

  const resetFilters = useCallback(() => {
    const current = new URLSearchParams(window.location.search);
    const kept = new URLSearchParams();
    const selected = current.get(SELECTED_PARAM);
    if (selected) kept.set(SELECTED_PARAM, selected);
    replaceUrl(kept);
  }, []);

  const setSelectedId = useCallback((id: string | null) => {
    const params = new URLSearchParams(window.location.search);
    if (id) params.set(SELECTED_PARAM, id);
    else params.delete(SELECTED_PARAM);
    replaceUrl(params);
  }, []);

  return { filters, setFilters, resetFilters, selectedId, setSelectedId };
}
