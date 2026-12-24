"use client";

import { animate, inView, stagger } from "motion";
import { useEffect, useRef, useState, type FC, type ReactNode } from "react";

import { DUR, EASE } from "@/shared/ui/motion";

import { useCalm, useWide } from "../../../scene/use-media";
import { useSurveyStore } from "../../../scene/store";

/** Shows the paragraph the drawing is at. All three stay in the reading order. */
export const Beats: FC<{ children: ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const beat = useSurveyStore(s => s.beat);
  const gone = useSurveyStore(s => s.gone);
  const calm = useCalm();
  const wide = useWide();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    return inView(
      node,
      () => {
        setShown(true);
        return () => setShown(false);
      },
      { amount: 0.4 }
    );
  }, []);

  useEffect(() => {
    const beats = [
      ...(ref.current?.querySelectorAll<HTMLElement>(".sv-beat") ?? []),
    ];
    beats.forEach((node, i) => {
      const on = i === beat && (shown || calm);
      if (node.dataset.on === String(on)) return;
      const first = node.dataset.on === undefined;
      node.dataset.on = String(on);
      if (calm || first) return;
      animate(
        [...node.children],
        { opacity: on ? [0, 1] : 0, y: on ? [26, 0] : -18 },
        on
          ? {
              duration: DUR.slow,
              delay: stagger(0.09, { startDelay: 0.16 }),
              ease: EASE.survey,
            }
          : { duration: DUR.fast, ease: EASE.out }
      );
    });
  }, [beat, shown, calm]);

  return (
    <div
      ref={ref}
      data-survey="beats"
      className="sv-beats"
      // On a phone the plate would cover the drawing once the story is over.
      data-gone={gone && !wide && !calm}
    >
      <div className="sv-drift">{children}</div>
    </div>
  );
};
