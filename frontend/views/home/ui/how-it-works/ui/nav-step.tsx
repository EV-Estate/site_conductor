import type { Translate } from "@evinvest/i18n";

import { NavDrawing } from "./nav-drawing";
import { StepFigure } from "./step-figure";

export function NavStep({ t }: { t: Translate }) {
  return (
    <li>
      <StepFigure
        kind="nav"
        label={t(
          "home.how.nav.label",
          "Drawing of a line over time. Left and right arrows move the pen, up and down explore the parts."
        )}
        rest={t(
          "home.how.nav.rest",
          "Follow your units’ value, the fund’s reports and your payouts."
        )}
        words={{
          line: t(
            "home.how.nav.line",
            "NAV line: the value of one unit over time."
          ),
          report: t(
            "home.how.nav.report",
            "Report: the fund’s periodic statement."
          ),
          payout: t(
            "home.how.nav.payout",
            "Payout: cash that the fund pays to unit holders."
          ),
        }}
      >
        <NavDrawing t={t} />
      </StepFigure>
      <h3>{t("home.how.nav.title", "Follow NAV, reports and payouts")}</h3>
    </li>
  );
}
