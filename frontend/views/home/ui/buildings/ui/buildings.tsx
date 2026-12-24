import type { Locale } from "@evinvest/i18n";
import type { FC } from "react";

import type { Building } from "@/entities/building";
import { translate } from "@/shared/config/i18n";

import { sheetItems } from "../../../scene/model";
import { Showcase } from "./showcase";

export const Buildings: FC<{ locale: Locale; buildings: Building[] }> = ({
  locale,
  buildings,
}) => {
  const t = translate(locale);
  return (
    <section
      id="buildings"
      data-survey="show"
      className="sv-show"
      aria-labelledby="sv-index-title"
    >
      <div data-survey="show-pin" className="sv-pin sv-show-pin">
        <div data-survey="stage" className="sv-stage" />
        <Showcase
          items={sheetItems(buildings)}
          title={t(
            "home.survey.buildings.title",
            "Seven buildings in the pipeline"
          )}
        />
      </div>
    </section>
  );
};
