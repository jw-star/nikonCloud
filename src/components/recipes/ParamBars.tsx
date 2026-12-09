import { cn } from "cn";
import type { ParamRow } from "@/lib/recipes/presentation";

interface ParamBarsProps {
  rows: ParamRow[];
}

/** Picture Control values drawn as bars anchored at zero, like the in-camera sliders. */
export function ParamBars({ rows }: ParamBarsProps) {
  return (
    <dl className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2.5 text-sm">
      {rows.map((row) => (
        <div key={row.key} className="contents">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="relative h-1.5 rounded-full bg-muted" aria-hidden>
            {row.position === null ? (
              <span className="absolute inset-0 rounded-full border border-dashed border-border" />
            ) : (
              <>
                <span className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-foreground/25" style={{ left: `${row.origin * 100}%` }} />
                <span
                  className={cn("absolute inset-y-0 rounded-full", row.position >= row.origin ? "bg-foreground" : "bg-tone-muted")}
                  style={{
                    left: `${Math.min(row.origin, row.position) * 100}%`,
                    width: `${Math.abs(row.position - row.origin) * 100}%`,
                  }}
                />
              </>
            )}
          </dd>
          <dd className="text-right font-mono text-xs tabular-nums">{row.display}</dd>
        </div>
      ))}
    </dl>
  );
}
