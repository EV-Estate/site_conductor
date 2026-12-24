"use client";

import { localePath } from "@evinvest/i18n";
import { useLocale, useT } from "@evinvest/i18n/react";
import { useMemo } from "react";

import type { SceneCopy } from "./copy";

export function useSceneCopy(): SceneCopy {
  const t = useT();
  const locale = useLocale();
  return useMemo<SceneCopy>(() => {
    const status = (completed: boolean) =>
      completed
        ? t("home.survey.status.completed", "Completed")
        : t("home.survey.status.underConstruction", "Under construction");
    const floors = (n: number) =>
      t("home.survey.drawing.floors", "{n} floors", { n });
    return {
      crownLine: item =>
        item.floors
          ? t("home.survey.drawing.crown", "{floors}, {status}", {
              floors: floors(item.floors),
              status: status(item.completed).toLocaleLowerCase(locale),
            })
          : status(item.completed),
      status: item => status(item.completed),
      yourUnits: t("home.survey.drawing.yourUnits", "Your units"),
      level: n => t("home.survey.drawing.level", "Level {n}", { n }),
      floors,
      select: name =>
        t("home.survey.drawing.select", "Select {name}", { name }),
      href: item => localePath(locale, `/buildings/${item.slug}`),
    };
  }, [t, locale]);
}
