import type { Translate } from "@evinvest/i18n";

import { UnitsDrawing } from "./units-drawing";
import { StepFigure } from "./step-figure";

export function UnitsStep({ t }: { t: Translate }) {
  return (
    <li>
      <StepFigure
        kind="units"
        label={t(
          "home.how.units.label",
          "Drawing of a floor divided into 28 units. Left and right arrows change the number of units, up and down explore the parts."
        )}
        rest={t(
          "home.how.units.rest",
          "Add funds in crypto, then buy units at the posted NAV."
        )}
        words={{
          nav: t(
            "home.how.units.nav",
            "Posted NAV: the fund’s price for one unit on a posting date."
          ),
          unit: t(
            "home.how.units.unit",
            "Unit: a share of the fund, not an apartment."
          ),
          sub: t(
            "home.how.units.sub",
            "Subscription: your cash is held, then the fund issues units to you."
          ),
        }}
      >
        <UnitsDrawing t={t} />
      </StepFigure>
      <h3>{t("home.how.units.title", "Add funds and buy units")}</h3>
    </li>
  );
}
