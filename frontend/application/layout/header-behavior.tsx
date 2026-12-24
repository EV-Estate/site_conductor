"use client";

import { useEffect } from "react";

// The lighter sheet sections of the survey routes: over them the paper wash
// takes their colour.
const SHEETS = "#how, #figures, #whitepaper, .bld .lighter";
/** The line under the bar that decides which surface it is on, px. */
const UNDER_BAR = 30;

const spans = (element: Element, top: number, bottom: number) => {
  const box = element.getBoundingClientRect();
  return box.top <= top && box.bottom > bottom;
};

// The header's whole runtime: toggles `data-*` on the header root, which the
// server-rendered markup and chrome.css style off. Kept as a null-rendering leaf
// rather than state in the header, so only this effect ships to the browser.
export function HeaderBehavior() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(
      'header[data-slot="header"]'
    );
    if (!header) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      header.toggleAttribute("data-scrolled", y > 50);
      header.toggleAttribute(
        "data-on-sheet",
        [...document.querySelectorAll(SHEETS)].some(sheet =>
          spans(sheet, UNDER_BAR, UNDER_BAR)
        )
      );
      const delta = y - lastY;
      if (Math.abs(delta) < 6) return;
      lastY = y;
      // Leaves on the way down, returns on the way up. On a phone the showcase
      // keeps it away: its own title sits where the bar would.
      const show = document.getElementById("buildings");
      const showcase =
        window.innerWidth < 900 &&
        !!show &&
        spans(show, 0, window.innerHeight - 1);
      header.toggleAttribute(
        "data-away",
        !calm.matches &&
          !header.hasAttribute("data-menu-open") &&
          y > 160 &&
          (delta > 0 || showcase)
      );
    };

    // The drawer stays mounted and is hidden with `visibility`, which already
    // takes it out of the tab order and the accessibility tree — so open/close
    // needs no `inert` or `aria-hidden` bookkeeping. What CSS cannot do is move
    // focus: into the drawer on open, back to the trigger on close, or a
    // keyboard user is left focused on a button behind a scrim.
    const setOpen = (open: boolean) => {
      const toggle = header.querySelector<HTMLElement>(
        '[data-menu-toggle="open"]'
      );
      header.toggleAttribute("data-menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      toggle?.setAttribute("aria-expanded", String(open));
      if (open)
        // Next frame: the drawer is `visibility: hidden` until the style change
        // lands, and focus() on a hidden element is a no-op.
        requestAnimationFrame(() =>
          header
            .querySelector<HTMLElement>(
              '[data-slot="header-mobile-overlay"] [data-menu-toggle="close"]'
            )
            ?.focus()
        );
      else if (header.contains(document.activeElement)) toggle?.focus();
    };

    // Delegated, so the drawer's links and the CTA need no wiring of their own:
    // any link or button inside the open overlay dismisses it.
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const toggle = e.target.closest("[data-menu-toggle]");
      if (toggle)
        return setOpen(toggle.getAttribute("data-menu-toggle") === "open");
      if (
        e.target.closest('[data-slot="header-mobile-overlay"] :is(a, button)')
      )
        setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && header.hasAttribute("data-menu-open"))
        setOpen(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("click", onClick);
    window.addEventListener("keydown", onKeyDown);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
