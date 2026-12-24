// Reduced motion: no scroll-driven camera. Each part of the page has one composed
// frame, and the drawing cross-fades between them.
import type { State } from "./state";

/** The scroll position whose frame stands for the part of the page at `y`. */
function stopFor(st: State, y: number) {
  const { doc, H } = st,
    T = doc.storyH - doc.pin,
    m = y + H * 0.5;
  if (m < doc.story) return 0;
  if (m < doc.show) {
    const q = (y - doc.story) / T;
    return doc.story + T * (q < 0.4 ? 0.39 : q < 0.68 ? 0.62 : 0.9);
  }
  return m < doc.sheet + H * 0.5 ? doc.show : doc.close;
}

export function createCalm(
  st: State,
  canvas: HTMLCanvasElement,
  labels: HTMLElement,
  compose: (stop: number) => void,
  kick: () => void
) {
  let at: number | null = null,
    sel = st.sel,
    fade: Animation | null = null;
  return {
    frame(y: number) {
      const stop = stopFor(st, y);
      if (at === null) {
        at = stop;
        sel = st.sel;
        compose(stop);
        return;
      }
      if ((stop === at && sel === st.sel) || fade) return;
      fade = canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 150,
        fill: "forwards",
      });
      labels.classList.add("sv-away");
      fade.onfinish = () => {
        at = null;
        fade?.cancel();
        canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 220,
          easing: "ease-out",
        });
        labels.classList.remove("sv-away");
        fade = null;
        kick();
      };
    },
    /** Recompose on the next frame, without a fade. */
    reset() {
      at = null;
    },
    dispose() {
      fade?.cancel();
    },
  };
}
