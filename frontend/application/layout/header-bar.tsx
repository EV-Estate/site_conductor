// The bar itself: brand lockup, desktop nav, and the actions cluster that
// carries the CTA and the below-`lg` menu toggle. Its backgrounds and its
// hide-on-scroll are chrome.css, off the attributes header-behavior.tsx sets.
import type { ElementType, ReactNode } from "react";
import { Container } from "@evinvest/uikit";

import { BrandMark } from "@/shared/ui/brand-mark";
import type { HeaderMenuLabels, HeaderNavItem } from "./header-shared";

interface HeaderBarProps {
  nav: readonly HeaderNavItem[];
  cta?: ReactNode;
  linkComponent: ElementType;
  homeHref: string;
  homeLabel: string;
  menuLabels: HeaderMenuLabels;
}

export function HeaderBar({
  nav,
  cta,
  linkComponent: L,
  homeHref,
  homeLabel,
  menuLabels,
}: HeaderBarProps) {
  return (
    <div className="hdr-bar">
      <Container className="flex h-full items-center justify-between gap-3">
        <L
          href={homeHref}
          className="flex min-h-11 items-center gap-2.5"
          data-slot="header-logo"
          aria-label={homeLabel}
        >
          <BrandMark className="h-[1.125rem] w-auto text-ink" />
          {/* Mark only below 360px, where the word, the cabinet button and the
              burger do not fit one row. */}
          <span className="text-[1.1875rem] font-medium tracking-tight max-[359px]:hidden">
            Estate
          </span>
        </L>

        {/* The underline is a scaled pseudo-element, not a border: scaling a
            composited transform costs no layout, and `origin-left` makes it
            wipe in from the start of the word rather than grow from centre. */}
        <nav className="hidden items-center gap-8 text-[0.9375rem] font-medium lg:mr-5 lg:ml-auto lg:flex">
          {nav.map(item => (
            <L
              key={item.href}
              href={item.href}
              className="relative flex min-h-11 items-center outline-none after:absolute after:bottom-2.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
            >
              {item.label}
            </L>
          ))}
        </nav>

        {/* Below `lg` it spans the rest of the row and packs its content to the
            end, so its own box never moves when route-owned actions
            (HeaderActions) come and go — a moving edge counts as a layout
            shift even though the burger stays put. From `lg` the nav sits
            against it, as the design has it. */}
        <div
          data-slot="header-actions"
          className="flex flex-1 items-center justify-end gap-3 lg:flex-none"
        >
          {cta}
          <button
            type="button"
            data-menu-toggle="open"
            aria-label={menuLabels.open}
            aria-expanded="false"
            aria-haspopup="menu"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <svg
              className="size-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </Container>
    </div>
  );
}
