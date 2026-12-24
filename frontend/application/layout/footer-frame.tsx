"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { playFooter } from "./play-footer";

/** The title block's frame. The cells stay on the server. */
export function FooterFrame({ children }: { children: ReactNode }) {
  const block = useRef<HTMLDListElement>(null);
  const path = usePathname();
  // Per route: the footer outlives a navigation, and every page draws it anew.
  useEffect(() => {
    const footer = block.current?.closest("footer");
    return footer ? playFooter(footer) : undefined;
  }, [path]);
  return (
    <dl ref={block} className="ftr-block">
      {["t", "r", "b", "l"].map(side => (
        <i key={side} className={`ftr-fr ${side}`} />
      ))}
      {children}
    </dl>
  );
}
