"use client";

import type { ReactNode } from "react";
import { useSheetRoute } from "./use-sheet-route";

// The header root: `light` gives it the paper palette on the survey routes, where
// the site's dark one would print white on paper. Its parts stay server markup.
export function HeaderShell({ children }: { children: ReactNode }) {
  const sheet = useSheetRoute();
  return (
    <header
      data-slot="header"
      className={`group/header fixed top-0 left-0 z-[60] w-full text-ink ${sheet ? "light" : ""}`}
    >
      {children}
    </header>
  );
}
