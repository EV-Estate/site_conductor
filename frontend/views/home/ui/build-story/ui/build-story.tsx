import type { Locale } from "@evinvest/i18n";
import type { FC } from "react";

import type { Building } from "@/entities/building";
import { translate } from "@/shared/config/i18n";

import { Beats } from "./beats";

export const BuildStory: FC<{ locale: Locale; buildings: Building[] }> = ({
  locale,
  buildings,
}) => {
  const t = translate(locale);
  // The drawing raises the TMS tower, so the story names it from the record.
  const tower = buildings.find(building => building.slug === "tms");
  const beats = [
    {
      title: t("home.survey.story.buildingTitle", "Start with a building."),
      text: tower?.floors
        ? t(
            "home.survey.story.buildingText",
            "The fund buys coastal rental property in Quy Nhon. Here is {name}, a {floors}-floor tower in the pipeline.",
            { name: tower.name, floors: tower.floors }
          )
        : t(
            "home.survey.story.buildingTextPlain",
            "The fund buys coastal rental property in Quy Nhon."
          ),
    },
    {
      title: t("home.survey.story.unitsTitle", "Divide it into units."),
      text: t(
        "home.survey.story.unitsText",
        "The fund issues allocation units. Each unit has a posted price, called NAV: the net asset value of one unit."
      ),
    },
    {
      title: t("home.survey.story.yoursTitle", "Some of them are yours."),
      text: t(
        "home.survey.story.yoursText",
        "You buy units at the posted NAV. You hold units in the fund, not a specific apartment. The green ones show one investor’s holding."
      ),
    },
  ];
  return (
    <section
      id="units"
      data-survey="story"
      className="sv-story"
      aria-label={t("home.survey.story.label", "How a building becomes units")}
    >
      <div data-survey="pin" className="sv-pin">
        <Beats>
          {beats.map(beat => (
            <article key={beat.title} className="sv-beat">
              <h2>{beat.title}</h2>
              <p className="sv-lead">{beat.text}</p>
            </article>
          ))}
        </Beats>
      </div>
    </section>
  );
};
