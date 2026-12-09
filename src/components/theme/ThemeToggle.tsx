"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      // Static label: the resolved theme is unknown during SSR, so a dynamic one would mismatch.
      aria-label="切换深浅色主题"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {/* Both icons render; CSS picks one so SSR and client markup match. */}
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  );
}
