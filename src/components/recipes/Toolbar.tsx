"use client";

import { cn } from "cn";
import { SearchIcon, XIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import {
  GROUPS,
  GROUP_LABEL,
  SORTS,
  SORT_LABEL,
  TEXTURES,
  TEXTURE_LABEL,
  TONES,
  TONE_LABEL,
  type FilterState,
  type Texture,
} from "@/lib/recipes/filter";
import { TONE_SWATCH } from "@/lib/recipes/presentation";
import type { Tone } from "@/lib/recipes/types";
import { FilterSelect } from "./FilterSelect";

const ALL = "all";

interface ToolbarProps {
  filters: FilterState;
  cameras: readonly string[];
  resultCount: number;
  totalCount: number;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  /** Right-aligned controls on the search row (install list, theme). */
  actions?: ReactNode;
}

export function Toolbar({ filters, cameras, resultCount, totalCount, onChange, onReset, actions }: ToolbarProps) {
  // Local input state keeps typing smooth; the URL follows on every change.
  const [query, setQuery] = useState(filters.q);
  const [syncedQuery, setSyncedQuery] = useState(filters.q);
  if (filters.q !== syncedQuery) {
    // URL changed from elsewhere (reset, back/forward): adopt it.
    setSyncedQuery(filters.q);
    setQuery(filters.q);
  }

  const toggleTone = (tone: Tone) =>
    onChange({ tones: filters.tones.includes(tone) ? filters.tones.filter((t) => t !== tone) : [...filters.tones, tone] });

  const isFiltered = filters.q !== "" || filters.tones.length > 0 || filters.texture !== null || filters.camera !== null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">搜索色彩方案</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              onChange({ q: event.target.value });
            }}
            placeholder="方案名、创作者、描述、镜头…"
            className="h-9 rounded-full bg-background/60 pr-3 pl-10"
          />
        </label>
        <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>
      </div>

      {/* One scrollable row on phones, wrapping rows on larger screens. */}
      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        <fieldset className="flex shrink-0 items-center gap-1 rounded-full border border-border bg-background/60 p-1">
          <legend className="sr-only">色调</legend>
          {TONES.map((tone) => {
            const isActive = filters.tones.includes(tone);
            return (
              <button
                key={tone}
                type="button"
                aria-pressed={isActive}
                onClick={() => toggleTone(tone)}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-full px-3 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
                  isActive ? "bg-foreground text-background" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span className={cn("size-2 rounded-full", TONE_SWATCH[tone])} aria-hidden />
                {TONE_LABEL[tone]}
              </button>
            );
          })}
        </fieldset>

        <FilterSelect
          label="质感"
          value={filters.texture ?? ALL}
          options={[{ value: ALL, label: "全部" }, ...TEXTURES.map((t) => ({ value: t, label: TEXTURE_LABEL[t] }))]}
          onChange={(v) => onChange({ texture: v === ALL ? null : (v as Texture) })}
        />
        <FilterSelect
          label="样片机型"
          value={filters.camera ?? ALL}
          options={[{ value: ALL, label: "全部" }, ...cameras.map((c) => ({ value: c, label: c }))]}
          onChange={(v) => onChange({ camera: v === ALL ? null : v })}
        />
        <span className="hidden h-5 w-px bg-border sm:block" aria-hidden />
        <FilterSelect
          label="排序"
          value={filters.sort}
          options={SORTS.map((s) => ({ value: s, label: SORT_LABEL[s] }))}
          onChange={(v) => onChange({ sort: v as FilterState["sort"] })}
        />
        <FilterSelect
          label="分组"
          value={filters.group}
          options={GROUPS.map((g) => ({ value: g, label: GROUP_LABEL[g] }))}
          onChange={(v) => onChange({ group: v as FilterState["group"] })}
        />
      </div>

      <p className="flex items-center text-xs text-muted-foreground" aria-live="polite">
        <span className="font-mono text-foreground tabular-nums">{resultCount}</span>
        <span className="mx-1">/</span>
        <span className="font-mono tabular-nums">{totalCount}</span>
        <span className="ml-1">个方案</span>
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className="ml-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-foreground underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <XIcon className="size-3" /> 清除筛选
          </button>
        )}
      </p>
    </div>
  );
}
