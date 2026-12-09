"use client";

import { cn } from "cn";
import { useCallback, useState } from "react";
import { settledImageState } from "@/lib/recipes/image-state";
import type { ThirdPartyImage } from "@/lib/third-party/types";

interface PhotoImageProps {
  image: ThirdPartyImage;
  alt: string;
  className?: string;
  /** "cover" reserves the photo's aspect box (grid); "contain" shows the full frame (detail). */
  fit?: "cover" | "contain";
  priority?: boolean;
}

type LoadState = "loading" | "loaded" | "error";

/** Static, locally hosted photo with a reserved aspect box and a fade-in once decoded. */
export function PhotoImage({ image, alt, className, fit = "cover", priority = false }: PhotoImageProps) {
  const [state, setState] = useState<LoadState>("loading");
  // Cached images can finish before hydration attaches onLoad; check once mounted.
  const syncSettledState = useCallback((node: HTMLImageElement | null) => {
    const settled = node ? settledImageState(node) : null;
    if (settled) setState(settled);
  }, []);

  return (
    <div
      className={cn("relative overflow-hidden bg-muted", className)}
      style={fit === "cover" ? { aspectRatio: image.width / image.height } : undefined}
    >
      {state === "loading" && <span className="absolute inset-0 animate-pulse bg-foreground/[0.04]" aria-hidden />}
      {state === "error" ? (
        <span className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">图片无法加载</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- pre-sized static JPEGs in /public; dimensions are known so there is no layout shift.
        <img
          key={image.src}
          ref={syncSettledState}
          src={image.src}
          alt={alt}
          width={image.width}
          height={image.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn(
            "relative size-full transition-[opacity,transform] duration-700 ease-out-expo",
            fit === "cover" ? "object-cover" : "max-h-[inherit] object-contain",
            state === "loaded" ? "scale-100 opacity-100" : "scale-[1.02] opacity-0",
          )}
        />
      )}
    </div>
  );
}
