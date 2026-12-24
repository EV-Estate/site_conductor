"use client";

import { usePathname } from "next/navigation";
import { isLocale } from "@evinvest/i18n";

/**
 * Which drawn sheet the route is, or `null` on the dark pages. The locale segment
 * is dropped first: the prerender sees the rewritten `/en/…`, the browser does not.
 */
export function useSheetRoute(): "home" | "building" | null {
  const segments = usePathname().split("/").filter(Boolean);
  if (segments[0] && isLocale(segments[0])) segments.shift();
  if (segments.length === 0) return "home";
  return segments[0] === "buildings" ? "building" : null;
}
