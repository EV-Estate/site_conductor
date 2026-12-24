"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Shows the dock only where nothing else sits at the bottom of the screen: past
 * most of the hero, and outside the buildings showcase and the closing screen.
 * `data-dock` on `<html>` lets the header hide its own button meanwhile.
 */
export function DockShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dock = ref.current;
    if (!dock) return;
    const root = document.documentElement;
    const sync = () => {
      const hero = document.getElementById("hero");
      const show = document
        .getElementById("buildings")
        ?.getBoundingClientRect();
      const close = document
        .getElementById("site-plan")
        ?.getBoundingClientRect();
      const foot = window.innerHeight - 80;
      const inShow = !!show && show.top < foot && show.bottom > foot;
      const on =
        !!hero &&
        window.scrollY > hero.offsetHeight * 0.75 &&
        !inShow &&
        !(close && close.top < window.innerHeight);
      dock.inert = !on;
      dock.toggleAttribute("data-on", on);
      root.toggleAttribute("data-dock", on);
    };
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      root.removeAttribute("data-dock");
    };
  }, []);

  return (
    <div
      ref={ref}
      inert
      className="light invisible fixed inset-x-5 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-[55] translate-y-24 data-[on]:visible data-[on]:translate-y-0 motion-safe:transition-[translate,visibility] motion-safe:duration-300 min-[900px]:hidden"
    >
      {children}
    </div>
  );
}
