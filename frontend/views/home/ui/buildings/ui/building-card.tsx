"use client";

import { localePath } from "@evinvest/i18n";
import { useLocale, useT } from "@evinvest/i18n/react";
import { Button } from "@evinvest/uikit";
import { useRef, type FC } from "react";

import type { SheetItem } from "../../../scene/model";
import { useSurveyStore } from "../../../scene/store";
import { CardBody } from "./card-body";
import { CardData } from "./card-data";
import { useBottomSheet } from "./use-bottom-sheet";

/** The title block of the selected building. On a phone it is a bottom sheet. */
export const BuildingCard: FC<{ items: SheetItem[] }> = ({ items }) => {
  const t = useT();
  const locale = useLocale();
  const card = useRef<HTMLElement>(null);
  const index = useSurveyStore(s => s.selected);
  const item = items[index] ?? items[0];
  const sheet = useBottomSheet(card);
  const href = localePath(locale, `/buildings/${item.slug}`);
  return (
    <article
      ref={card}
      data-survey="card"
      data-up={sheet.up}
      className="sv-card"
      aria-label={t("home.survey.card.label", "Selected building")}
      onKeyDown={sheet.onKeyDown}
    >
      <i className="sv-reg" aria-hidden="true" />
      <div className="sv-peek">
        <button
          type="button"
          className="sv-grab"
          aria-expanded={sheet.up}
          aria-controls="sv-card-more"
          aria-label={t("home.survey.card.details", "Building details")}
          {...sheet.grab}
        />
        <CardData item={item} index={index} total={items.length} />
        <Button
          href={href}
          data-open
          className="sv-mini mt-6.5 h-11 rounded-none px-4 min-[900px]:hidden"
        >
          {t("home.survey.card.openShort", "Open sheet")}
        </Button>
      </div>
      <div
        id="sv-card-more"
        className="sv-more"
        inert={sheet.folded}
        data-lenis-prevent
      >
        <CardBody items={items} index={index} href={href} />
      </div>
    </article>
  );
};
