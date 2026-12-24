"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { playSheet } from "../lib/play-sheet";
import { scaleDrawings } from "../lib/sheet-parts";

/** Drives the entrances of the whole sheet; the markup stays on the server. */
export function SheetMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const sheet = root.current;
    if (!sheet) return;
    const unscale = scaleDrawings(sheet);
    const stop = playSheet(sheet);
    return () => {
      unscale();
      stop();
    };
  }, []);
  return (
    <main ref={root} className="survey light bld">
      {children}
    </main>
  );
}
