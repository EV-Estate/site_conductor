"use client";

import { useT } from "@evinvest/i18n/react";
import type { FC } from "react";

import { Arrow } from "../../../scene/ui/arrow";
import { useSurveyStore } from "../../../scene/store";
import type { SheetItem } from "../../../scene/model";

export const BuildingRow: FC<{ item: SheetItem; index: number }> = ({
  item,
  index,
}) => {
  const t = useT();
  const selected = useSurveyStore(s => s.selected === index);
  const hot = useSurveyStore(s => s.hover === index);
  const set = useSurveyStore(s => s.set);
  const light = (on: boolean) => set({ listHover: on ? index : -1 });
  return (
    <label
      className="sv-row"
      data-hot={hot}
      onPointerEnter={e => e.pointerType !== "touch" && light(true)}
      onPointerLeave={() => light(false)}
    >
      <input
        type="radio"
        name="sv-building"
        value={item.slug}
        checked={selected}
        onChange={() => set({ selected: index })}
        onKeyDown={e => e.key === "Enter" && set({ selected: index })}
        onFocus={e => e.target.matches(":focus-visible") && light(true)}
        onBlur={() => light(false)}
      />
      <span>{item.name}</span>
      <span className="sv-num">
        {item.floors ? (
          <>
            {item.floors}
            <span className="sr-only">
              {" "}
              {t("home.survey.buildings.floorsUnit", "floors")}
            </span>
          </>
        ) : (
          <>
            <span className="sr-only">
              {t(
                "home.survey.buildings.floorsUnknown",
                "Floors to be confirmed"
              )}
            </span>
            <span aria-hidden="true">
              {t("home.survey.buildings.tbcShort", "TBC")}
            </span>
          </>
        )}
      </span>
      <Arrow className="sv-go" />
      <i className="hr" aria-hidden="true" />
    </label>
  );
};
