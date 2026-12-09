"use client";

import { cn } from "cn";
import { motion } from "motion/react";
import type { CatalogSource } from "@/hooks/useCatalogSource";

interface CatalogTabsProps {
  source: CatalogSource;
  officialCount: number;
  thirdPartyCount: number;
  onChange: (source: CatalogSource) => void;
}

const TABS: { value: CatalogSource; label: string }[] = [
  { value: "official", label: "尼康云创官方" },
  { value: "third", label: "第三方滤镜" },
];

/** Switch between the official Imaging Cloud catalogue and third-party NP3 recipes. */
export function CatalogTabs({ source, officialCount, thirdPartyCount, onChange }: CatalogTabsProps) {
  const counts: Record<CatalogSource, number> = { official: officialCount, third: thirdPartyCount };
  return (
    <div role="tablist" aria-label="方案来源" className="flex items-center gap-5 border-b border-border/70">
      {TABS.map((tab) => {
        const isActive = tab.value === source;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative -mb-px flex items-baseline gap-1.5 pb-2.5 text-sm transition-colors outline-none focus-visible:text-foreground",
              isActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{counts[tab.value]}</span>
            {isActive && (
              <motion.span
                layoutId="catalog-tab-indicator"
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-foreground"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
