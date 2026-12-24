"use client";

import { inView } from "motion";
import { useEffect, useRef, type ReactNode } from "react";

import {
  countUp,
  heading,
  reducedMotion,
  rise,
  rules,
} from "@/shared/ui/motion";

/**
 * Plays the survey sheet's entrance once, when the block scrolls into view:
 * headings by line, hairlines, `[data-rise]` parts, `[data-count]` figures.
 * The markup stays visible until this hides it, so nothing is lost without JS,
 * and a block that is already on screen at mount is left alone. Under reduced
 * motion nothing is ever hidden.
 */
export function SheetEntrance({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (
      !root ||
      reducedMotion() ||
      root.getBoundingClientRect().top < window.innerHeight * 0.86
    )
      return;
    const all = (selector: string) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector));
    const heads = all("h2, h3");
    const rising = all("[data-rise]");
    const hidden = [...heads, ...rising];
    const across = all(".hr");
    const down = all(".vr");
    hidden.forEach(node => (node.style.opacity = "0"));
    across.forEach(node => (node.style.transform = "scaleX(0)"));
    down.forEach(node => (node.style.transform = "scaleY(0)"));

    const cleanups: (() => void)[] = [];
    const stop = inView(
      root,
      () => {
        cleanups.push(...heads.map((node, i) => heading(node, i * 0.1)));
        cleanups.push(rules(root));
        cleanups.push(rise(rising, { delay: heads.length > 0 ? 0.28 : 0.1 }));
        for (const node of all("[data-count]")) {
          const { count = "0", locale = "en" } = node.dataset;
          const decimals = count.split(".")[1]?.length ?? 0;
          cleanups.push(
            countUp(node, Number(count), { locale, decimals, delay: 0.15 })
          );
        }
      },
      { margin: "0px 0px -14% 0px" }
    );
    return () => {
      stop();
      cleanups.forEach(cleanup => cleanup());
      hidden.forEach(node => (node.style.opacity = ""));
      [...across, ...down].forEach(node => (node.style.transform = ""));
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
