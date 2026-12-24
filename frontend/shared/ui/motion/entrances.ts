// Imperative entrances for a section that drives its own sheet (one `inView`
// for many parts). Call them from an effect. Each returns a cleanup that leaves
// the content in its final state. Under reduced motion nothing moves: the parts
// fade and the figure stands at its value.
import { animate, stagger } from "motion";

import { lines } from "./lines";
import { reducedMotion } from "./reduced-motion";
import { DUR, EASE } from "./tokens";

export type Cleanup = () => void;

function fade(targets: Element[], delay: number): Cleanup {
  const controls = animate(
    targets,
    { opacity: [0, 1] },
    { duration: DUR.base, delay, ease: EASE.out }
  );
  return () => controls.complete();
}

/** A display heading rising line by line. Plain text only. */
export function heading(element: HTMLElement, delay = 0): Cleanup {
  element.style.opacity = "1";
  if (reducedMotion()) return fade([element], delay);
  const { inner, restore } = lines(element);
  const controls = animate(
    inner,
    { y: ["112%", "0%"] },
    {
      duration: DUR.line,
      delay: stagger(0.08, { startDelay: delay }),
      ease: EASE.survey,
    }
  );
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    restore();
  };
  void controls.then(finish);
  return () => {
    controls.stop();
    finish();
  };
}

export type RiseOptions = { delay?: number; gap?: number; distance?: number };

export function rise(
  targets: Element[],
  { delay = 0, gap = 0.06, distance = 22 }: RiseOptions = {}
): Cleanup {
  if (targets.length === 0) return () => {};
  if (reducedMotion()) return fade(targets, delay);
  const controls = animate(
    targets,
    { opacity: [0, 1], y: [distance, 0] },
    {
      duration: DUR.slow,
      delay: stagger(gap, { startDelay: delay }),
      ease: EASE.survey,
    }
  );
  return () => controls.complete();
}

/** Draws the hairlines inside `root`: `.hr` from the left, then `.vr` from the top. */
export function rules(root: Element, delay = 0): Cleanup {
  const across = Array.from(root.querySelectorAll(".hr"));
  const down = Array.from(root.querySelectorAll(".vr"));
  if (reducedMotion()) return fade([...across, ...down], delay);
  const controls = [
    across.length > 0 &&
      animate(
        across,
        { scaleX: [0, 1] },
        {
          duration: DUR.rule,
          delay: stagger(0.06, { startDelay: delay }),
          ease: EASE.survey,
        }
      ),
    down.length > 0 &&
      animate(
        down,
        { scaleY: [0, 1] },
        {
          duration: DUR.rule,
          delay: stagger(0.06, { startDelay: delay + 0.15 }),
          ease: EASE.survey,
        }
      ),
  ];
  return () => controls.forEach(c => c && c.complete());
}
