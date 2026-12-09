"use client";

import { cn } from "cn";
import { SearchIcon, XIcon } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { MASONRY_COLUMNS } from "@/components/recipes/grid-layout";
import { Input } from "@/components/ui/input";
import { LOOKS, LOOK_LABEL, filterThirdParty, groupBySeries, parseLook, type Look } from "@/lib/third-party/filter";
import type { ThirdPartyDataset } from "@/lib/third-party/types";
import { replaceUrl } from "@/lib/url-state";
import { ThirdPartyCard } from "./ThirdPartyCard";
import { ThirdPartyDetail } from "./ThirdPartyDetail";

const EAGER_CARD_COUNT = 8;

interface ThirdPartyBrowserProps {
  data: ThirdPartyDataset;
  /** Catalogue switch rendered at the top of the sticky bar. */
  tabs: ReactNode;
  /** Right-aligned controls on the search row (install list, theme). */
  actions: ReactNode;
}

function updateParam(key: string, value: string | null): void {
  const params = new URLSearchParams(window.location.search);
  if (value) params.set(key, value);
  else params.delete(key);
  replaceUrl(params);
}

export function ThirdPartyBrowser({ data, tabs, actions }: ThirdPartyBrowserProps) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const look = parseLook(searchParams.get("look"));
  const selectedId = searchParams.get("r");
  const isGrouped = searchParams.get("group") === "series";

  // Local input state keeps typing smooth; adopt the URL when it changes elsewhere.
  const [query, setQuery] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  if (q !== syncedQ) {
    setSyncedQ(q);
    setQuery(q);
  }

  const filter = useDeferredValue(useMemo(() => ({ q, look }), [q, look]));
  const visible = useMemo(() => filterThirdParty(data.recipes, filter), [data.recipes, filter]);
  // Most series hold a single recipe, so the default is one flat masonry; grouping is opt-in.
  const groups = useMemo(
    () => (isGrouped ? groupBySeries(visible) : [{ key: "all", label: "", publishedAt: "", recipes: visible }]),
    [isGrouped, visible],
  );
  const selected = useMemo(() => data.recipes.find((r) => r.id === selectedId) ?? null, [data.recipes, selectedId]);

  const setLook = useCallback((next: Look) => updateParam("look", next === "all" ? null : next), []);
  const setSelected = useCallback((id: string | null) => updateParam("r", id), []);
  const toggleGrouped = useCallback(() => updateParam("group", isGrouped ? null : "series"), [isGrouped]);
  const reset = useCallback(() => {
    const params = new URLSearchParams({ src: "third" });
    if (isGrouped) params.set("group", "series");
    replaceUrl(params);
  }, [isGrouped]);
  const isFiltered = q !== "" || look !== "all";

  return (
    <>
      <div className="sticky top-0 z-40 -mx-4 border-b border-border/70 bg-background/75 px-4 pt-3 pb-3 backdrop-blur-xl backdrop-saturate-150 sm:-mx-8 sm:px-8">
        <div className="flex flex-col gap-3">
          {tabs}
          <div className="flex items-center gap-2">
            <label className="relative min-w-0 flex-1 sm:max-w-sm">
              <span className="sr-only">搜索第三方滤镜</span>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  updateParam("q", event.target.value || null);
                }}
                placeholder="方案名、系列、胶片、徕卡…"
                className="h-9 rounded-full bg-background/60 pr-3 pl-10"
              />
            </label>
            <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <fieldset className="flex shrink-0 items-center gap-1 rounded-full border border-border bg-background/60 p-1">
              <legend className="sr-only">色彩</legend>
              {LOOKS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={look === value}
                  onClick={() => setLook(value)}
                  className={cn(
                    "h-7 rounded-full px-3 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
                    look === value ? "bg-foreground text-background" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {LOOK_LABEL[value]}
                </button>
              ))}
            </fieldset>
            <button
              type="button"
              aria-pressed={isGrouped}
              onClick={toggleGrouped}
              className={cn(
                "h-9 rounded-full border px-3.5 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
                isGrouped
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background/60 text-muted-foreground hover:text-foreground",
              )}
            >
              按系列分组
            </button>
            <p className="flex items-center text-xs text-muted-foreground" aria-live="polite">
              <span className="font-mono text-foreground tabular-nums">{visible.length}</span>
              <span className="mx-1">/</span>
              <span className="font-mono tabular-nums">{data.recipes.length}</span>
              <span className="ml-1">个 NP3 · 来自</span>
              <a
                href={data.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 text-foreground underline-offset-4 hover:underline"
              >
                {data.source.name}
              </a>
              {isFiltered && (
                <button
                  type="button"
                  onClick={reset}
                  className="ml-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-foreground underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
                >
                  <XIcon className="size-3" /> 清除筛选
                </button>
              )}
            </p>
          </div>
        </div>
      </div>

      <main className="py-8">
        {visible.length === 0 ? (
          <div className="flex flex-col items-start gap-4 py-24">
            <p className="font-display text-4xl font-medium">没有符合条件的滤镜。</p>
            <button type="button" onClick={reset} className="text-sm underline underline-offset-4 hover:text-muted-foreground">
              清除全部筛选
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-14">
            {groups.map((group, groupIndex) => (
              <section key={group.key} aria-labelledby={group.label ? `series-${group.key}` : undefined}>
                {group.label && (
                  <header className="mb-5 flex items-baseline gap-4 border-b border-border pb-3">
                    <h2 id={`series-${group.key}`} className="font-display text-3xl leading-none sm:text-4xl">
                      {group.label}
                    </h2>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {String(group.recipes.length).padStart(2, "0")}
                    </span>
                    <span className="ml-auto font-mono text-xs text-muted-foreground">{group.publishedAt}</span>
                  </header>
                )}
                <div className={MASONRY_COLUMNS}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {group.recipes.map((recipe, index) => (
                      <ThirdPartyCard
                        key={recipe.id}
                        recipe={recipe}
                        onOpen={setSelected}
                        priority={groupIndex === 0 && index < EAGER_CARD_COUNT}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <ThirdPartyDetail recipe={selected} onClose={() => setSelected(null)} />
    </>
  );
}
