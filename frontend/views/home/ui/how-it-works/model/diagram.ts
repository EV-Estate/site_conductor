import { animate, stagger, type AnimationPlaybackControls } from "motion";

import { DUR, EASE } from "@/shared/ui/motion";

/** What a drawing's controller gives the figure that hosts it. */
export type Diagram = {
  /** Runs the drawing's entrance, once. */
  play: () => void;
  /** Left/right arrows. Returns the new amount when there is one to announce. */
  step?: (delta: number) => number | void;
  destroy: () => void;
};

export type DiagramContext = {
  say: (part: string) => void;
  still: boolean;
};

export type MountDiagram = (
  svg: SVGSVGElement,
  context: DiagramContext
) => Diagram;

export const all = <T extends Element = SVGElement>(
  root: ParentNode,
  selector: string
) => Array.from(root.querySelectorAll<T>(selector));

export function one<T extends Element = SVGElement>(
  root: ParentNode,
  selector: string
): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`diagram: no ${selector}`);
  return found;
}

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Keeps every animation of one drawing, so unmounting can finish them all. */
export function track() {
  const controls: AnimationPlaybackControls[] = [];
  const keep = (control: AnimationPlaybackControls) => {
    controls.push(control);
    return control;
  };
  return {
    keep,
    finish: () => controls.forEach(control => control.complete()),
    /** Strokes the paths on, one after another. */
    ink(nodes: Element[], gap = 0.06, delay = 0) {
      const wait = stagger(gap, { startDelay: delay });
      keep(
        animate(nodes, { opacity: [0, 1] }, { duration: 0.01, delay: wait })
      );
      keep(
        animate(
          nodes,
          { pathLength: [0, 1] },
          { duration: DUR.rule, delay: wait, ease: "easeInOut" }
        )
      );
    },
    fade(nodes: Element[], delay: number) {
      const wait = stagger(0.08, { startDelay: delay });
      keep(
        animate(
          nodes,
          { opacity: [0, 1] },
          { duration: DUR.base, delay: wait, ease: EASE.out }
        )
      );
    },
    /** The dots that pulse once to show where a drawing answers. */
    pulse(svg: SVGSVGElement) {
      const delay = stagger(0.25, { startDelay: 2 });
      keep(
        animate(
          all(svg, ".dot"),
          { opacity: [0, 0.55, 0], scale: [0.4, 1, 1.9] },
          { duration: 1.6, delay }
        )
      );
    },
  };
}

/** A finger or a mouse moves the value; vertical movement still scrolls the page. */
export function scrub(
  area: SVGElement,
  svg: SVGSVGElement,
  run: (x: number, y: number) => void,
  signal: AbortSignal
) {
  const at = (event: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    run(
      ((event.clientX - box.left) / box.width) * 320,
      ((event.clientY - box.top) / box.width) * 320
    );
  };
  area.addEventListener(
    "pointerdown",
    event => {
      area.setPointerCapture((event as PointerEvent).pointerId);
      at(event as PointerEvent);
    },
    { signal }
  );
  area.addEventListener("pointermove", event => at(event as PointerEvent), {
    signal,
  });
}

/** Everything a drawing hides until its entrance. */
export const UNPLAYED =
  "[data-ink], [data-fade], [data-pop], [data-key], .cell-o, .curve, .pen, .level, .seal, .tick";
