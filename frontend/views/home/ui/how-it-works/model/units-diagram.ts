import { animate, stagger, type AnimationPlaybackControls } from "motion";

import { all, one, scrub, track, type MountDiagram } from "./diagram";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SAMPLE = 9;

/** The cells fill, column by column, up to the pointer. */
export const mountUnits: MountDiagram = (svg, { say, still }) => {
  const motion = track();
  const abort = new AbortController();
  // Rendered in fill order (column, then row).
  const fills = all(svg, ".fillin");
  const tag = one<SVGGElement>(svg, ".tag3");
  const count = one(svg, ".n");
  let held = 0;
  let slide: AnimationPlaybackControls | undefined;
  let timer: number | undefined;

  function fill(wanted: number) {
    const amount = Math.max(0, Math.min(fills.length, wanted));
    if (amount === held) return;
    const up = amount > held;
    const changed = fills.slice(Math.min(amount, held), Math.max(amount, held));
    held = amount;
    count.textContent = String(amount);
    if (!up) changed.reverse();
    const columns = amount / 4;
    const x = 99.5 + columns * 28.9;
    const y = 193 - columns * 8.57;
    if (still) {
      changed.forEach(node => node.setAttribute("opacity", up ? "1" : "0"));
      tag.style.transform = `translate(${x}px, ${y}px)`;
      return;
    }
    motion.keep(
      up
        ? animate(
            changed,
            { opacity: 1, scale: [0.4, 1] },
            { ...SPRING, delay: stagger(0.02) }
          )
        : animate(
            changed,
            { opacity: 0, scale: 0.6 },
            { duration: 0.18, delay: stagger(0.01) }
          )
    );
    slide?.stop();
    slide = animate(
      tag,
      { x, y },
      { type: "spring", stiffness: 260, damping: 28 }
    );
  }

  scrub(
    one(svg, ".plate"),
    svg,
    (x, y) => {
      say("unit");
      // Screen point → (column, row) of the slanted floor grid.
      const dx = x - 28;
      const dy = y - 111;
      const det = 27 * 16 + 8 * 17;
      const column = (dx * 16 - dy * 17) / det;
      const row = (27 * dy + 8 * dx) / det;
      const full = Math.max(0, Math.min(7, Math.floor(column)));
      fill(
        full * 4 +
          (column >= 7 ? 0 : Math.max(0, Math.min(4, Math.floor(row) + 1)))
      );
    },
    abort.signal
  );
  if (still) fill(SAMPLE);

  return {
    play() {
      if (still) return;
      motion.ink(all(svg, "[data-ink]"), 0.1);
      motion.fade(all(svg, "[data-fade]"), 0.8);
      motion.fade(all(svg, ".cell-o"), 0.3);
      motion.pulse(svg);
      timer = window.setTimeout(() => {
        if (!held) fill(SAMPLE);
      }, 1200);
    },
    step(delta) {
      say("unit");
      fill(held + delta);
      return held;
    },
    destroy() {
      abort.abort();
      window.clearTimeout(timer);
      slide?.stop();
      motion.finish();
      fill(0);
      fills.forEach(node => node.setAttribute("opacity", "0"));
    },
  };
};
