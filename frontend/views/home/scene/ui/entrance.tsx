"use client";

import { inView } from "motion";
import { useEffect, useRef, type FC, type ReactNode } from "react";

import {
  heading,
  reducedMotion,
  rise,
  rules,
  type Cleanup,
} from "@/shared/ui/motion";

/**
 * Plays the sheet's entrance when the block scrolls into view. A block that is
 * on screen at mount stays as it is: its text is never hidden after it was read.
 * Under reduced motion nothing is ever hidden.
 */
export const Entrance: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (
      !node ||
      reducedMotion() ||
      node.getBoundingClientRect().top < window.innerHeight
    )
      return;
    let running: Cleanup[] = [];
    const parts = [...node.querySelectorAll<HTMLElement>("h2, [data-rise]")];
    parts.forEach(part => (part.style.opacity = "0"));
    const show = () => parts.forEach(part => (part.style.opacity = ""));
    const stop = inView(
      node,
      () => {
        show();
        running = [
          ...[...node.querySelectorAll("h2")].map(h => heading(h)),
          rules(node),
          rise([...node.querySelectorAll("[data-rise]")], { delay: 0.28 }),
        ];
        stop();
      },
      { margin: "0px 0px -14% 0px" }
    );
    return () => {
      stop();
      running.forEach(cleanup => cleanup());
      show();
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
