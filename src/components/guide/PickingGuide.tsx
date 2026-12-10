"use client";

import { CompassIcon, XIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  GUIDE_EXAMPLE_NAME,
  GUIDE_TIPS,
  NAME_PARTS,
  SCENE_ENTRIES,
  TONE_ONLY_ENTRIES,
  availablePicks,
  type GuideEntry,
  type GuideRecipeRef,
} from "@/lib/guide/picking-guide";

interface PickingGuideProps {
  /** Whether a referenced recipe exists in the loaded catalogues. */
  isAvailable: (ref: GuideRecipeRef) => boolean;
  /** Open a recipe's detail view; the guide closes first. */
  onOpenRecipe: (ref: GuideRecipeRef) => void;
}

const SECTION_HEADING = "text-xs tracking-[0.2em] text-muted-foreground uppercase";

export function PickingGuide({ isAvailable, onOpenRecipe }: PickingGuideProps) {
  const [open, setOpen] = useState(false);

  const openRecipe = (ref: GuideRecipeRef) => {
    setOpen(false);
    onOpenRecipe(ref);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="outline" className="h-9 gap-2 rounded-full bg-background/60 px-3.5" aria-label="挑选建议" />}
      >
        <CompassIcon />
        <span className="hidden sm:inline">挑选建议</span>
      </DialogTrigger>

      <DialogContent showCloseButton={false} className="max-h-[88vh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <div className="relative min-h-0">
          <div className="flex max-h-[88vh] flex-col gap-9 overflow-y-auto p-6 sm:p-9">
            <header className="flex flex-col gap-3 pr-10">
              <p className={SECTION_HEADING}>Field guide</p>
              <DialogTitle className="font-display text-4xl leading-none font-normal sm:text-5xl">挑选建议</DialogTitle>
              <DialogDescription className="max-w-prose text-sm leading-relaxed text-foreground/80">
                根据尼康官方 Negative Film 负片系列的配方说明整理。只有说明里写明了场景的才给出天气建议，其余按色调列出，需要自己试。点配方名可以直接查看。
              </DialogDescription>
            </header>

            <NameAnatomy />

            <GuideSection id="guide-scenes" title="按场景挑" note="说明里写明了场景">
              {SCENE_ENTRIES.map((entry) => (
                <EntryRow key={entry.title} entry={entry} isAvailable={isAvailable} onOpen={openRecipe} />
              ))}
            </GuideSection>

            <GuideSection id="guide-tones" title="只写了色调" note="没写场景，需要自己试">
              {TONE_ONLY_ENTRIES.map((entry) => (
                <EntryRow key={entry.title} entry={entry} isAvailable={isAvailable} onOpen={openRecipe} />
              ))}
            </GuideSection>

            <section aria-labelledby="guide-tips" className="flex flex-col gap-3">
              <h3 id="guide-tips" className={SECTION_HEADING}>
                小贴士
              </h3>
              <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/85">
                {GUIDE_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="relative pl-4 before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-signal"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <DialogClose
            aria-label="关闭"
            className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-popover/85 text-muted-foreground ring-1 ring-border/70 backdrop-blur-md transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <XIcon className="size-4" />
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** The example name split into its parts, each with what it tells you. */
function NameAnatomy() {
  return (
    <section aria-labelledby="guide-name" className="flex flex-col gap-4">
      <h3 id="guide-name" className={SECTION_HEADING}>
        先看名字
      </h3>
      <p className="font-mono text-base tracking-tight text-foreground sm:text-lg">
        {GUIDE_EXAMPLE_NAME.split(" ").map((word, index) => (
          <span key={word} className={index >= 2 ? "rounded-sm bg-signal/15 px-1" : "text-muted-foreground"}>
            {index > 0 && " "}
            {word}
          </span>
        ))}
      </p>
      <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        {NAME_PARTS.map((part) => (
          <div key={part.part} className="flex flex-col gap-1.5 bg-popover p-4">
            <dt className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium">{part.part}</span>
              <span className="font-mono text-xs text-muted-foreground">{part.example}</span>
            </dt>
            <dd className="text-xs leading-relaxed text-foreground/80">{part.meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface GuideSectionProps {
  id: string;
  title: string;
  note: string;
  children: ReactNode;
}

function GuideSection({ id, title, note, children }: GuideSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1">
      <h3 id={id} className="mb-2 flex items-baseline gap-3">
        <span className={SECTION_HEADING}>{title}</span>
        <span className="text-xs text-muted-foreground/80">{note}</span>
      </h3>
      <div className="divide-y divide-border border-y border-border">{children}</div>
    </section>
  );
}

interface EntryRowProps {
  entry: GuideEntry;
  isAvailable: (ref: GuideRecipeRef) => boolean;
  onOpen: (ref: GuideRecipeRef) => void;
}

function EntryRow({ entry, isAvailable, onOpen }: EntryRowProps) {
  const picks = availablePicks(entry.picks, isAvailable);
  if (picks.length === 0) return null;

  return (
    <div className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[8.5rem_1fr]">
      <p className="font-display text-xl leading-tight">{entry.title}</p>
      <div className="flex flex-col gap-2.5">
        <p className="text-xs leading-relaxed text-muted-foreground">{entry.basis}</p>
        <ul className="flex flex-wrap gap-1.5" aria-label={`${entry.title}推荐`}>
          {picks.map((ref) => (
            <li key={ref.id}>
              <button
                type="button"
                onClick={() => onOpen(ref)}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 text-xs transition-colors outline-none hover:border-foreground hover:bg-foreground hover:text-background focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                {ref.label}
                {ref.catalog === "third" && <span className="text-[10px] opacity-60">第三方</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
