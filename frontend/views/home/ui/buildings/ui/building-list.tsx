"use client";

import { useT } from "@evinvest/i18n/react";
import { animate } from "motion";
import { useEffect, useRef, type FC } from "react";

import { SPRING } from "./spring";
import { useCalm } from "../../../scene/use-media";
import { useSurveyStore } from "../../../scene/store";
import type { SheetItem } from "../../../scene/model";
import { BuildingRow } from "./building-row";

/** Native radios give the arrow keys, and the list works without the drawing. */
export const BuildingList: FC<{ items: SheetItem[] }> = ({ items }) => {
  const t = useT();
  const calm = useCalm();
  const list = useRef<HTMLFieldSetElement>(null);
  const cursor = useRef<HTMLElement>(null);
  const selected = useSurveyStore(s => s.selected);
  const placed = useRef(false);

  useEffect(() => {
    const box = list.current,
      mark = cursor.current;
    if (!box || !mark) return;
    const place = (spring: boolean) => {
      const row = box.querySelectorAll<HTMLElement>(".sv-row")[selected];
      if (!row) return;
      animate(
        mark,
        {
          x: row.offsetLeft,
          y: row.offsetTop,
          scaleX: row.offsetWidth / 100,
          scaleY: row.offsetHeight / 100,
        },
        spring && !calm ? SPRING : { duration: 0 }
      );
      if (spring && box.scrollWidth > box.clientWidth)
        box.scrollTo({
          left: row.offsetLeft - 20,
          behavior: calm ? "auto" : "smooth",
        });
    };
    place(placed.current);
    placed.current = true;
    const watch = new ResizeObserver(() => place(false));
    watch.observe(box);
    return () => watch.disconnect();
  }, [selected, calm]);

  return (
    <fieldset
      ref={list}
      data-survey="index"
      data-lenis-prevent-touch
      className="sv-index"
      aria-label={t("home.survey.buildings.list", "Select a building")}
    >
      <i ref={cursor} className="sv-cursor" aria-hidden="true" />
      {items.map((item, i) => (
        <BuildingRow key={item.slug} item={item} index={i} />
      ))}
    </fieldset>
  );
};
