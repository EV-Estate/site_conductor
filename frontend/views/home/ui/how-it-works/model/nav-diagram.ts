import { animate, stagger, type AnimationPlaybackControls } from "motion";

import { DUR, EASE } from "@/shared/ui/motion";
import { all, one, scrub, track, type MountDiagram } from "./diagram";

const STEPS = 72;
const EVENTS = [
  [105, "report"],
  [165, "payout"],
  [225, "report"],
  [285, "payout"],
] as const;

/** The pen follows the pointer along the curve. */
export const mountNav: MountDiagram = (svg, { say, still }) => {
  const motion = track();
  const abort = new AbortController();
  const curve = one<SVGPathElement>(svg, ".curve");
  const pen = one(svg, ".pen");
  const level = one(svg, ".level");
  const length = curve.getTotalLength();
  const points = Array.from({ length: STEPS + 1 }, (_, i) =>
    curve.getPointAtLength((length * i) / STEPS)
  );
  let position = 1;
  let trace: AnimationPlaybackControls | undefined;

  function follow(value: number) {
    position = value;
    const at = Math.max(0, Math.min(0.9999, value)) * STEPS;
    const index = Math.floor(at);
    // `at` is below STEPS, so both neighbours exist.
    const from = points[index]!;
    const to = points[index + 1]!;
    const x = from.x + (to.x - from.x) * (at - index);
    const y = from.y + (to.y - from.y) * (at - index);
    pen.setAttribute("transform", `translate(${x} ${y})`);
    level.setAttribute("transform", `translate(0 ${y})`);
    return x;
  }

  function move(value: number) {
    trace?.complete();
    const x = follow(Math.max(0, Math.min(1, value)));
    say(EVENTS.find(([at]) => Math.abs(at - x) < 13)?.[1] ?? "line");
  }

  scrub(
    one(svg, ".plot"),
    svg,
    x => {
      const index = points.findIndex(point => point.x >= x);
      move((index < 0 ? STEPS : index) / STEPS);
    },
    abort.signal
  );
  follow(still ? 1 : 0);

  return {
    play() {
      if (still) return;
      motion.ink(all(svg, "[data-ink]"));
      motion.fade(all(svg, "[data-fade]"), 0.5);
      motion.keep(
        animate(
          [pen, level],
          { opacity: [0, 1] },
          { duration: 0.4, delay: 0.5 }
        )
      );
      const timing = { duration: 1.8, delay: 0.6, ease: "easeInOut" } as const;
      motion.keep(
        animate(curve, { opacity: [0, 1] }, { duration: 0.01, delay: 0.6 })
      );
      motion.keep(animate(curve, { pathLength: [0, 1] }, timing));
      trace = motion.keep(animate(0, 1, { ...timing, onUpdate: follow }));
      const delay = stagger(0.2, { startDelay: 1.1 });
      motion.keep(
        animate(
          all(svg, "[data-pop]"),
          { opacity: [0, 1], y: [8, 0] },
          { duration: DUR.base, delay, ease: EASE.survey }
        )
      );
      motion.pulse(svg);
    },
    step: delta => move(position + delta * 0.04),
    destroy() {
      abort.abort();
      motion.finish();
    },
  };
};
