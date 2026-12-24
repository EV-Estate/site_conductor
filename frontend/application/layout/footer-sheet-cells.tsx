"use client";

import { useT } from "@evinvest/i18n/react";
import { FooterCell } from "./footer-cell";
import { useSheetRoute } from "./use-sheet-route";

/**
 * The top row of the title block. Only a drawn page names a drawing and a scale;
 * elsewhere the date takes the whole row.
 */
export function FooterSheetCells({ asOf }: { asOf?: string }) {
  const t = useT();
  const sheet = useSheetRoute();
  const date = asOf && (
    <FooterCell
      label={t("footer.stamp.asOf", "Figures as of")}
      className={sheet ? "" : "col-span-3"}
    >
      {asOf}
    </FooterCell>
  );
  if (!sheet) return date;
  return (
    <>
      <FooterCell label={t("footer.stamp.drawing", "Drawing")}>
        {sheet === "home"
          ? t("footer.stamp.sitePlan", "Site plan")
          : t("footer.stamp.buildingSheet", "Building sheet")}
      </FooterCell>
      <FooterCell
        label={t("footer.stamp.scale", "Scale")}
        className={asOf ? "" : "col-span-2"}
      >
        {t("footer.stamp.notToScale", "Not to scale")}
      </FooterCell>
      {date}
    </>
  );
}
