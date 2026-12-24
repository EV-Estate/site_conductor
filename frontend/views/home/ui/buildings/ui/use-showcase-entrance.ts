"use client";

import { animate, inView } from "motion";
import { useEffect, type RefObject } from "react";

import {
  DUR,
  EASE,
  heading,
  rise,
  rules,
  type Cleanup,
} from "@/shared/ui/motion";

/** Plays each time the pinned sheet comes back, because the drawing under it does too. */
export function useShowcaseEntrance(
  title: RefObject<HTMLHeadingElement | null>
) {
  useEffect(() => {
    const h2 = title.current;
    const pin = h2?.closest<HTMLElement>('[data-survey="show-pin"]');
    if (
      !h2 ||
      !pin ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let running: Cleanup[] = [];
    const stop = inView(
      pin,
      () => {
        const card = pin.querySelector('[data-survey="card"]');
        running = [
          heading(h2),
          rise([...pin.querySelectorAll(".sv-row")], {
            delay: 0.15,
            gap: 0.045,
          }),
          rules(pin, 0.2),
        ];
        if (card)
          animate(
            card,
            { opacity: [0, 1] },
            { duration: DUR.slow, delay: 0.2, ease: EASE.survey }
          );
        return () => running.forEach(cleanup => cleanup());
      },
      { amount: 0.6 }
    );
    return () => {
      stop();
      running.forEach(cleanup => cleanup());
    };
  }, [title]);
}
