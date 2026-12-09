import { cn } from "cn";
import { TONES, TONE_LABEL } from "@/lib/recipes/filter";
import { pickHeroRecipes } from "@/lib/recipes/hero";
import { TONE_SWATCH, formatDate } from "@/lib/recipes/presentation";
import type { RecipeDataset } from "@/lib/recipes/types";
import { HeroPrints } from "./HeroPrints";

interface MastheadProps {
  data: RecipeDataset;
}

export function Masthead({ data }: MastheadProps) {
  const total = data.recipes.length;
  const toneCounts = TONES.map((tone) => ({ tone, count: data.recipes.filter((r) => r.tone === tone).length }));
  const heroRecipes = pickHeroRecipes(data.recipes);
  const updatedAt = formatDate(data.fetchedAt);

  return (
    <header className="pt-5 pb-8">
      {/* Magazine-style running head: heavy rule over a hairline. */}
      <div className="flex items-baseline justify-between gap-4 border-b border-foreground/80 pb-2.5 text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
        <span>Nikon Imaging Cloud · Recipe Atlas</span>
        <span className="hidden tracking-[0.12em] normal-case sm:inline">非官方 · 数据更新于 {updatedAt}</span>
      </div>
      <div className="mt-0.5 h-px bg-border" aria-hidden />

      <div className="grid items-center gap-8 pt-8 sm:pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] leading-none font-medium tracking-tight">
            尼康云创<span className="text-muted-foreground">色彩方案</span>
            <span className="text-signal">.</span>
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
            尼康云创公开的全部创作者色彩方案。按色调和质感筛选，看样片、读参数，把喜欢的加进待装清单。
          </p>

          <dl className="flex max-w-md flex-col gap-4 pt-2">
            <div className="flex items-end gap-6">
              <Stat label="个方案" value={total} />
              <span className="h-10 w-px bg-border" aria-hidden />
              <Stat label="位创作者" value={data.creators.length} />
            </div>
            <div className="flex flex-col gap-2">
              <dt className="sr-only">色调分布</dt>
              <dd
                className="flex h-1.5 gap-0.5"
                role="img"
                aria-label={toneCounts.map((t) => `${TONE_LABEL[t.tone]} ${t.count}`).join("，")}
              >
                {toneCounts.map(({ tone, count }) => (
                  <span
                    key={tone}
                    className={cn("h-full first:rounded-l-full last:rounded-r-full", TONE_SWATCH[tone])}
                    style={{ width: `${(count / Math.max(total, 1)) * 100}%` }}
                  />
                ))}
              </dd>
              <dd className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {toneCounts.map(({ tone, count }) => (
                  <span key={tone} className="flex items-center gap-1.5">
                    <span className={cn("size-2 rounded-full", TONE_SWATCH[tone])} aria-hidden />
                    {TONE_LABEL[tone]} <span className="font-mono text-foreground tabular-nums">{count}</span>
                  </span>
                ))}
              </dd>
            </div>
            <p className="text-xs text-muted-foreground sm:hidden">数据更新于 {updatedAt}</p>
          </dl>
        </div>

        {heroRecipes && (
          <div className="hidden md:block">
            <HeroPrints recipes={heroRecipes} />
          </div>
        )}
      </div>
    </header>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    // dt must precede dd in markup; row-reverse shows the number first.
    <div className="flex flex-row-reverse items-baseline justify-end gap-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-display text-5xl leading-none tabular-nums">{value}</dd>
    </div>
  );
}
