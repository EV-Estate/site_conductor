import type { PanZoom } from "./pan-zoom";

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [70, 0],
  ArrowRight: [-70, 0],
  ArrowUp: [0, 70],
  ArrowDown: [0, -70],
};

/** Keys, wheel, drag, pinch and double click on the plan's box. Returns the unbind. */
export function bindGestures(box: HTMLElement, view: PanZoom, step: number) {
  const abort = new AbortController();
  const { signal } = abort;
  const points = new Map<number, [number, number]>();
  const inBox = (x: number, y: number): [number, number] => {
    const r = box.getBoundingClientRect();
    return [x - r.x, y - r.y];
  };

  box.addEventListener(
    "keydown",
    e => {
      if (e.metaKey || e.ctrlKey) return;
      const arrow = ARROWS[e.key];
      if (e.key === "+" || e.key === "=") view.zoom(step);
      else if (e.key === "-") view.zoom(1 / step);
      else if (e.key === "0") view.reset();
      else if (arrow && view.zoomed()) view.pan(...arrow, true);
      else return;
      e.preventDefault();
    },
    { signal }
  );

  // A plain wheel scrolls the page until the plan has focus; a pinch (ctrl + wheel) always zooms.
  box.addEventListener(
    "wheel",
    e => {
      if (!e.ctrlKey && document.activeElement !== box) return;
      e.preventDefault();
      e.stopPropagation();
      const delta = Math.max(-60, Math.min(60, e.deltaY));
      view.zoom(
        Math.exp(-delta * (e.ctrlKey ? 0.012 : 0.004)),
        inBox(e.clientX, e.clientY),
        false
      );
    },
    { passive: false, signal }
  );

  box.addEventListener(
    "pointerdown",
    e => {
      points.set(e.pointerId, [e.clientX, e.clientY]);
      if (e.pointerType === "mouse") box.setPointerCapture(e.pointerId);
    },
    { signal }
  );

  box.addEventListener(
    "pointermove",
    e => {
      const old = points.get(e.pointerId);
      if (!old) return;
      const now: [number, number] = [e.clientX, e.clientY];
      const other = [...points].find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        const was = Math.hypot(old[0] - other[0], old[1] - other[1]);
        const is = Math.hypot(now[0] - other[0], now[1] - other[1]);
        if (was > 8)
          view.zoom(
            is / was,
            inBox((now[0] + other[0]) / 2, (now[1] + other[1]) / 2),
            false
          );
      } else if (view.zoomed()) view.pan(now[0] - old[0], now[1] - old[1]);
      points.set(e.pointerId, now);
    },
    { signal }
  );

  for (const type of ["pointerup", "pointercancel"] as const)
    box.addEventListener(type, e => points.delete(e.pointerId), { signal });

  box.addEventListener(
    "dblclick",
    e => {
      if (view.zoomed()) view.reset();
      else view.zoom(2.5, inBox(e.clientX, e.clientY));
    },
    { signal }
  );

  return () => abort.abort();
}
