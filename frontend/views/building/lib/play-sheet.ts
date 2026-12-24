import { animate, inView } from "motion";

import { heading, rise, rules, scrollLinked } from "@/shared/ui/motion";

import { draw, pin } from "./sheet-parts";

const EARLY = { margin: "0px 0px -12% 0px" } as const;

export function playSheet(root: HTMLElement): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return () => {};
  // Tells the stylesheet that the hidden parts have someone to show them.
  root.dataset.playing = "";
  const cleanups: (() => void)[] = [];
  const watch = <T extends Element>(
    selector: string,
    play: (element: T) => () => void
  ) => {
    root.querySelectorAll<T>(selector).forEach(element => {
      let done: (() => void) | undefined;
      const stop = inView(
        element,
        () => {
          done ??= play(element);
        },
        EARLY
      );
      cleanups.push(() => {
        stop();
        done?.();
      });
    });
  };

  watch<HTMLElement>("[data-head]", h => heading(h, 0.05));
  watch("[data-group]", group => {
    const up = rise(Array.from(group.querySelectorAll("[data-pop]")), {
      delay: 0.2,
    });
    const lines = rules(group, 0.2);
    return () => {
      up();
      lines();
    };
  });
  watch("[data-print]", figure => {
    // A caption inside a group arrives with the group.
    const up = figure.closest("[data-group]")
      ? undefined
      : rise(Array.from(figure.querySelectorAll("[data-pop]")), { delay: 0.5 });
    const off = pin(figure);
    return () => {
      up?.();
      off();
    };
  });
  watch("svg.ink", draw);

  const lead = root.querySelector(".drift");
  const frame = lead?.closest<HTMLElement>("[data-print]");
  if (lead && frame && window.matchMedia("(min-width: 900px)").matches)
    cleanups.push(
      scrollLinked(
        animate(
          lead,
          { y: ["-2.6%", "2.6%"], scale: [1.06, 1.06] },
          { ease: "linear" }
        ),
        {
          target: frame,
          offset: ["start start", "end start"],
        }
      )
    );

  return () => {
    delete root.dataset.playing;
    cleanups.forEach(c => c());
  };
}
