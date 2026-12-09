"use client";

import { cn } from "cn";
import { StarIcon } from "lucide-react";
import { motion } from "motion/react";

interface WishlistButtonProps {
  isSaved: boolean;
  onToggle: () => void;
  title: string;
  className?: string;
  variant?: "overlay" | "solid";
}

/** Star toggle with a small spring "pop" when saved. */
export function WishlistButton({ isSaved, onToggle, title, className, variant = "overlay" }: WishlistButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? `从待装清单移除 ${title}` : `加入待装清单 ${title}`}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
        variant === "overlay" &&
          "size-9 bg-black/35 text-white backdrop-blur-md hover:bg-black/55 aria-pressed:bg-signal aria-pressed:text-signal-foreground",
        variant === "solid" &&
          "h-10 border border-border px-4 text-sm font-medium hover:bg-accent aria-pressed:border-transparent aria-pressed:bg-signal aria-pressed:text-signal-foreground",
        className,
      )}
    >
      <motion.span
        key={String(isSaved)}
        initial={isSaved ? { scale: 0.4, rotate: -30 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 520, damping: 16 }}
        className="inline-flex"
      >
        <StarIcon className={cn("size-4", isSaved && "fill-current")} />
      </motion.span>
      {variant === "solid" && <span>{isSaved ? "已在待装清单" : "加入待装清单"}</span>}
    </button>
  );
}
