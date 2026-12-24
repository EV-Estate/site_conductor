"use client";

import { useEffect, useRef } from "react";

/** The last screen is the plan plus the footer: the plan takes what the footer leaves. */
export function FooterRoom() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = ref.current?.parentElement;
    const footer = document.querySelector("footer");
    if (!section || !footer) return;
    const watch = new ResizeObserver(() =>
      section.style.setProperty("--sv-foot", `${footer.offsetHeight}px`)
    );
    watch.observe(footer);
    return () => watch.disconnect();
  }, []);
  return <span ref={ref} hidden />;
}
