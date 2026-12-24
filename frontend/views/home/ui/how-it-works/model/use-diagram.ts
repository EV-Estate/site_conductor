import { inView } from "motion";
import { useEffect, useRef, type RefObject } from "react";

import { all, one, reducedMotion, UNPLAYED, type Diagram } from "./diagram";
import { mountIdentity } from "./id-diagram";
import { mountNav } from "./nav-diagram";
import { mountUnits } from "./units-diagram";

const MOUNT = { identity: mountIdentity, units: mountUnits, nav: mountNav };

export type DiagramKind = keyof typeof MOUNT;

/** Binds the drawing inside `figure` to its controller and plays it on sight. */
export function useDiagram(
  kind: DiagramKind,
  figure: RefObject<HTMLDivElement | null>,
  say: (part: string) => void
) {
  const diagram = useRef<Diagram | null>(null);
  useEffect(() => {
    if (!figure.current) return;
    const svg = one<SVGSVGElement>(figure.current, "svg");
    const still = reducedMotion();
    const hidden = still ? [] : all(svg, UNPLAYED);
    // The attribute, not the style: motion animates SVG opacity as an attribute, which a style would beat.
    hidden.forEach(node => node.setAttribute("opacity", "0"));
    // SVG text is in viewBox units; this keeps it at the floor when the drawing is narrow.
    const resize = new ResizeObserver(() => {
      svg.style.setProperty(
        "--svg-scale",
        String(Math.min(1, svg.getBoundingClientRect().width / 320))
      );
    });
    resize.observe(svg);
    const mounted = MOUNT[kind](svg, { say, still });
    diagram.current = mounted;
    let played = false;
    const stop = inView(
      svg,
      () => {
        if (!played) mounted.play();
        played = true;
      },
      { amount: 0.35 }
    );
    return () => {
      stop();
      resize.disconnect();
      mounted.destroy();
      hidden.forEach(node => node.removeAttribute("opacity"));
      diagram.current = null;
    };
  }, [kind, figure, say]);
  return diagram;
}
