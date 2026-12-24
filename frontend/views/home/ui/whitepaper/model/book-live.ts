import { animate, inView, scroll } from "motion";

type Sight = { gone: () => void; shown: () => void; partly: () => void };

/** The book's ambient motion: it reports how much of it is in view, drifts with the scroll, leans to the pointer. */
export function bringAlive(
  book: HTMLElement,
  tilt: HTMLElement,
  signal: AbortSignal,
  sight: Sight
) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry) return;
      if (!entry.isIntersecting) sight.gone();
      else if (entry.intersectionRatio >= 0.58) sight.shown();
      else sight.partly();
    },
    { threshold: [0, 0.58] }
  );
  observer.observe(book);
  const drift = scroll(
    animate(
      tilt,
      { "--sx": ["5deg", "-5deg"], "--sy": ["10px", "-10px"] },
      { ease: "linear" }
    ),
    {
      target: book,
      offset: ["start end", "end start"],
    }
  );
  const lean = (a: number, b: number) =>
    animate(
      tilt,
      { "--tx": `${a}deg`, "--ty": `${b}deg` },
      { type: "spring", stiffness: 160, damping: 20 }
    );
  book.addEventListener(
    "pointermove",
    event => {
      if (event.pointerType === "touch") return;
      const box = book.getBoundingClientRect();
      lean(
        -7 * ((event.clientY - box.top) / box.height - 0.5),
        9 * ((event.clientX - box.left) / box.width - 0.5)
      );
    },
    { signal }
  );
  book.addEventListener("pointerleave", () => lean(0, 0), { signal });
  const stopFade = inView(
    book,
    () => void animate(book, { opacity: [0, 1] }, { duration: 0.6 }),
    { amount: 0.1 }
  );
  return () => {
    observer.disconnect();
    drift();
    stopFade();
  };
}
