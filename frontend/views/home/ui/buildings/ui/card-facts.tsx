"use client";

import { useLocale, useT } from "@evinvest/i18n/react";
import { useEffect, useRef, type FC } from "react";

import { countUp, rules } from "@/shared/ui/motion";

import type { SheetItem } from "../../../scene/model";
import { Elevation } from "./elevation";

export const CardFacts: FC<{ item: SheetItem }> = ({ item }) => {
  const t = useT();
  const locale = useLocale();
  const list = useRef<HTMLDListElement>(null);
  const floors = useRef<HTMLSpanElement>(null);
  const shown = useRef(item.slug);
  const tbc = t("home.survey.card.tbc", "To be confirmed");

  useEffect(() => {
    if (shown.current === item.slug || !list.current) return;
    shown.current = item.slug;
    const stops = [rules(list.current)];
    if (floors.current && item.floors)
      stops.push(countUp(floors.current, item.floors, { locale }));
    return () => stops.forEach(stop => stop());
  }, [item.slug, item.floors, locale]);

  return (
    <div className="sv-facts">
      <Elevation key={item.slug} item={item} />
      <dl ref={list}>
        <div>
          <i className="hr" />
          <dt>{t("home.survey.card.developer", "Developer")}</dt>
          <dd>{item.developer ?? tbc}</dd>
        </div>
        <div>
          <i className="hr" />
          <dt>{t("home.survey.card.floors", "Floors")}</dt>
          {/* A new node for each building: the count writes its text directly. */}
          <dd>
            <span key={item.slug} ref={floors}>
              {item.floors ?? tbc}
            </span>
          </dd>
        </div>
        <div>
          <i className="hr" />
          <dt>{t("home.survey.card.type", "Type")}</dt>
          <dd>{item.type ?? tbc}</dd>
        </div>
      </dl>
    </div>
  );
};
