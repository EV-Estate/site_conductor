import { bringAlive } from "./book-live";
import { createPose } from "./book-pose";

/** Milliseconds with the cover in view before it opens. */
const WAIT = 650;

/**
 * The report as a bound book: it shows its closed cover, then opens by itself,
 * and closes again out of sight. A click toggles it. Returns the cleanup.
 */
export function mountBook(book: HTMLButtonElement, tilt: HTMLElement) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pose = createPose(book, tilt);
  const abort = new AbortController();
  const { signal } = abort;
  let want = 0;
  let x = 0;
  let velocity = 0;
  let last = 0;
  let frame = 0;
  let wait: number | undefined;
  let touched = false;

  // A damped spring, in two half steps for stability.
  function tick(now: number) {
    const dt = Math.max(0.001, Math.min(0.033, (now - last) / 1000)) / 2;
    last = now;
    for (let i = 0; i < 2; i++) {
      velocity += (42 * (want - x) - 12 * velocity) * dt;
      x += velocity * dt;
    }
    const rest = Math.abs(want - x) < 6e-4 && Math.abs(velocity) < 6e-3;
    if (rest) {
      x = want;
      velocity = 0;
    }
    pose(x);
    frame = rest ? 0 : requestAnimationFrame(tick);
  }
  function to(open: boolean) {
    window.clearTimeout(wait);
    wait = undefined;
    want = Number(open);
    book.setAttribute("aria-expanded", String(open));
    if (still) {
      x = want;
      pose(x);
    } else if (!frame && want !== x) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  book.addEventListener(
    "click",
    () => {
      touched = true;
      to(!want);
    },
    { signal }
  );

  let stop: (() => void) | undefined;
  if (still) to(true);
  else {
    stop = bringAlive(book, tilt, signal, {
      // Out of sight: close at once, and forget that the reader touched it.
      gone() {
        touched = false;
        to(false);
        x = velocity = 0;
        pose(x);
      },
      shown() {
        if (!want && wait === undefined && !touched)
          wait = window.setTimeout(() => to(true), WAIT);
      },
      partly() {
        window.clearTimeout(wait);
        wait = undefined;
      },
    });
    pose(x);
  }
  return () => {
    abort.abort();
    stop?.();
    window.clearTimeout(wait);
    cancelAnimationFrame(frame);
  };
}
