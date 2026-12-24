"use client";

import { useT } from "@evinvest/i18n/react";
import { useEffect, useRef, type FC } from "react";

import { rise } from "@/shared/ui/motion";

import type { SheetItem } from "../../../scene/model";

export const CardData: FC<{
  item: SheetItem;
  index: number;
  total: number;
}> = ({ item, index, total }) => {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRef(item.slug);
  useEffect(() => {
    if (shown.current === item.slug) return;
    shown.current = item.slug;
    return rise([...(ref.current?.children ?? [])], {
      gap: 0.022,
      distance: 7,
    });
  }, [item.slug]);
  return (
    <div ref={ref} className="sv-card-data" aria-live="polite">
      <p className="sv-tag">
        <span>
          <b>{String(index + 1).padStart(2, "0")}</b> /{" "}
          {String(total).padStart(2, "0")}
        </span>
        <span className="sv-state" data-built={item.completed ? "yes" : "part"}>
          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
            <path className="sv-full" d="M1 1H13V13H1Z" />
            <path
              className="sv-half"
              d="M1 7L7 1M1 11.5L11.5 1M3 13L13 3M7.5 13L13 7.5"
            />
            <path d="M1 1H13V13H1Z" />
          </svg>
          {item.completed
            ? t("home.survey.status.completed", "Completed")
            : t("home.survey.status.underConstruction", "Under construction")}
        </span>
      </p>
      <h3>{item.name}</h3>
      <p className="sv-addr">{item.address}</p>
    </div>
  );
};
