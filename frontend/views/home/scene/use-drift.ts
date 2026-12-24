"use client";

import { animate } from "motion";
import { useEffect, type RefObject } from "react";

import { scrollLinked } from "@/shared/ui/motion";

import { useWide } from "./use-media";

// Text plates drift against the drawing. The scene clears the same area, so
// gl/compose.ts uses these distances too.
const DRIFTS = [
  {
    plate: "hero-text",
    target: "hero",
    y: [0, -70],
    offset: ["start start", "end start"],
  },
  {
    plate: "beats",
    target: "story",
    y: [24, -24],
    offset: ["start start", "end end"],
  },
  {
    plate: "close-text",
    target: "close",
    y: [48, 0],
    offset: ["start end", "start start"],
  },
] as const;

export function useDrift(anchor: RefObject<HTMLElement | null>, calm: boolean) {
  const wide = useWide();
  useEffect(() => {
    const root = anchor.current?.closest(".survey");
    if (!root || calm || !wide) return;
    const stops = DRIFTS.flatMap(({ plate, target, y, offset }) => {
      const node = root.querySelector(`[data-survey="${plate}"] > .sv-drift`);
      const section = root.querySelector(`[data-survey="${target}"]`);
      if (!node || !section) return [];
      const animation = animate(node, { y: [...y] }, { ease: "linear" });
      const stop = scrollLinked(animation, {
        target: section,
        offset: [...offset],
      });
      return [
        () => {
          stop();
          animation.cancel();
        },
      ];
    });
    return () => stops.forEach(stop => stop());
  }, [anchor, calm, wide]);
}
