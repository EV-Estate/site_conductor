"use client";

import { useT } from "@evinvest/i18n/react";
import { Button } from "@evinvest/uikit";
import type { FC } from "react";

import type { SheetItem } from "../../../scene/model";
import { useSurveyStore } from "../../../scene/store";
import { Arrow } from "../../../scene/ui/arrow";
import { CardFacts } from "./card-facts";
import { TurnBand } from "./turn-band";

export const CardBody: FC<{
  items: SheetItem[];
  index: number;
  href: string;
}> = ({ items, index, href }) => {
  const t = useT();
  const set = useSurveyStore(s => s.set);
  const prev = (index + items.length - 1) % items.length;
  const next = (index + 1) % items.length;
  return (
    <>
      <CardFacts item={items[index] ?? items[0]} />
      <Button
        href={href}
        data-open
        className="sv-open mt-3.5 h-12 w-full rounded-none"
      >
        {t("home.survey.card.open", "Open building sheet")}
        <Arrow />
      </Button>
      <div className="sv-steps">
        <button
          type="button"
          className="sv-step sv-prev"
          aria-label={t("home.survey.card.previous", "Previous building")}
          onClick={() => set({ selected: prev })}
        >
          <Arrow />
          {items[prev].short}
        </button>
        <button
          type="button"
          className="sv-step"
          aria-label={t("home.survey.card.next", "Next building")}
          onClick={() => set({ selected: next })}
        >
          {items[next].short}
          <Arrow />
        </button>
      </div>
      <TurnBand />
    </>
  );
};
