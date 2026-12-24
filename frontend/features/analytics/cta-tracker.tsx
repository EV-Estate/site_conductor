"use client";

import type { MouseEvent, ReactNode } from "react";
import { useAnalytics } from "@evinvest/analytics/react";
import { useLocale } from "@evinvest/i18n/react";

/**
 * Reports a click on any `a[data-cta]` inside it, so the links themselves stay
 * Server Component markup.
 */
export function CtaTracker({
  event,
  props,
  names = {},
  children,
}: {
  event: "cta_clicked" | "hero_cta_clicked";
  props: { location: string; variant: string };
  /** `data-cta` → reported `cta`, where the dashboard's name differs. */
  names?: Readonly<Record<string, string>>;
  children: ReactNode;
}) {
  const capture = useAnalytics();
  const locale = useLocale();

  // Capture phase: runs before the browser starts the hard navigation.
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target instanceof Element ? e.target : null;
    const cta = target?.closest<HTMLAnchorElement>("a[data-cta]")?.dataset.cta;
    if (!cta) return;
    capture(event, { ...props, cta: names[cta] ?? cta, locale });
  };

  return (
    <div className="contents" onClickCapture={onClickCapture}>
      {children}
    </div>
  );
}
