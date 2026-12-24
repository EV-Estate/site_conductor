import { animate, stagger } from "motion";

import { DUR, EASE } from "@/shared/ui/motion";

/** Keeps SVG text at its floor size when a drawing is shown below 1:1. */
export function scaleDrawings(root: HTMLElement) {
  const observer = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      if (!(target instanceof SVGSVGElement) || !contentRect.width) continue;
      const scale = Math.min(
        1,
        contentRect.width / target.viewBox.baseVal.width
      );
      target.style.setProperty("--svg-scale", String(scale));
    }
  });
  root
    .querySelectorAll("svg[data-scale]")
    .forEach(svg => observer.observe(svg));
  return () => observer.disconnect();
}

export function draw(svg: Element) {
  const floors = Array.from(
    svg.querySelectorAll<SVGPathElement>("[data-floor]")
  );
  const top = Math.max(1, ...floors.map(f => Number(f.dataset.floor)));
  const outline = Array.from(svg.querySelectorAll(".body, .ground"));
  const runs = [
    animate(
      outline,
      { pathLength: [0, 1] },
      {
        duration: DUR.count,
        delay: stagger(0.12, { startDelay: 0.2 }),
        ease: EASE.inOut,
      }
    ),
    animate(
      svg.querySelectorAll(".slab:not([data-floor]), .hatch, .scale, .zone"),
      { opacity: [0, 1] },
      { duration: DUR.slow, delay: 1.3 }
    ),
    // The floors rise from the ground, one after another.
    ...floors.map(f =>
      animate(
        f,
        { opacity: [0, 1] },
        {
          duration: DUR.fast,
          delay: 0.7 + (DUR.count * Number(f.dataset.floor)) / top,
        }
      )
    ),
  ];
  return () => runs.forEach(r => r.complete());
}

export function pin(figure: Element) {
  const img = figure.querySelector("img");
  const wipe = figure.querySelector(".wipe");
  const dim = figure.querySelector(".dim");
  const runs: { complete: () => void }[] = [];
  if (dim)
    runs.push(
      animate(
        dim,
        { clipPath: ["inset(0 50% 0 50%)", "inset(0 0% 0 0%)"] },
        { duration: DUR.line, ease: EASE.survey }
      )
    );
  const frame = figure.querySelector(".frame");
  if (frame)
    runs.push(animate(frame, { opacity: [0, 1] }, { duration: DUR.base }));
  // Callouts follow the picture, each label rising off its stem.
  figure.querySelectorAll(".mk").forEach((mark, i) => {
    const timing = { delay: 1 + i * 0.12, ease: EASE.survey };
    const label = mark.querySelector("b");
    runs.push(animate(mark, { opacity: [0, 1] }, { ...timing, duration: 0.3 }));
    if (label)
      runs.push(animate(label, { y: [14, 0] }, { ...timing, duration: 0.6 }));
  });
  if (img && wipe) {
    // The wipe hides the whole picture, and a clipped lazy image is never fetched.
    img.loading = "eager";
    const go = () => {
      runs.push(
        animate(
          img,
          { transform: ["scale(1.1)", "scale(1)"] },
          { duration: 1.5, delay: 0.1, ease: EASE.survey }
        ),
        animate(
          wipe,
          { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
          { duration: DUR.count, delay: 0.1, ease: EASE.inOut }
        )
      );
    };
    void img.decode().then(go, go);
  }
  return () => runs.forEach(r => r.complete());
}
