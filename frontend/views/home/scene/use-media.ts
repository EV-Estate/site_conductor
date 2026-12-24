"use client";

import { useSyncExternalStore } from "react";

function useMedia(query: string) {
  return useSyncExternalStore(
    onChange => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    // The server renders the phone, moving layout; effects correct it.
    () => false
  );
}

export const useCalm = () => useMedia("(prefers-reduced-motion: reduce)");
export const useWide = () => useMedia("(min-width: 900px)");
