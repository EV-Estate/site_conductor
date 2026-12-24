import { animate } from "motion";

import { reducedMotion } from "./reduced-motion";
import { DUR, EASE } from "./tokens";

export type CountUpOptions = {
  locale: string;
  decimals?: number;
  delay?: number;
};

/** Counts the text of `node` from zero to `value`. */
export function countUp(
  node: HTMLElement,
  value: number,
  { locale, decimals = 0, delay = 0 }: CountUpOptions
): () => void {
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const settle = () => {
    node.textContent = format.format(value);
  };
  if (reducedMotion()) {
    settle();
    return () => {};
  }
  const controls = animate(0, value, {
    duration: DUR.count,
    delay,
    ease: EASE.survey,
    onUpdate: n => (node.textContent = format.format(n)),
  });
  return () => {
    controls.stop();
    settle();
  };
}
