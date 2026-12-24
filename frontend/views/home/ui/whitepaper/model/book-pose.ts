const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Degrees per leaf, the cover last. */
const OPEN = [-126, -131, -136, -140] as const;

/** Places the leaves for an opening amount: 0 closed, 1 open. */
export function createPose(book: HTMLElement, tilt: HTMLElement) {
  const leaves = Array.from(book.querySelectorAll<HTMLElement>("[data-leaf]"));
  return (amount: number) => {
    for (const leaf of leaves) {
      const i = Number(leaf.dataset.leaf);
      // Each leaf starts a little after the one above it.
      const t = ease(clamp((amount - (3 - i) * 0.11) / 0.67));
      leaf.style.transform = `translateZ(${i + 1 + (2 - 2 * i) * t}px) rotateY(${(OPEN[i] ?? 0) * t}deg)`;
    }
    tilt.style.setProperty("--open", String(ease(clamp(amount))));
  };
}
