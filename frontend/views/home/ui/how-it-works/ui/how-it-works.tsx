import type { Locale } from "@evinvest/i18n";

import { translate } from "@/shared/config/i18n";
import { SheetEntrance } from "@/shared/ui/sheet-entrance";
import { IdentityDrawing } from "./identity-drawing";
import { NavDrawing } from "./nav-drawing";
import { Step } from "./step";
import { StepsRail } from "./steps-rail";
import { UnitsDrawing } from "./units-drawing";

export function HowItWorks({ locale }: { locale: Locale }) {
  const t = translate(locale);
  return (
    <section id="how" className="how">
      <StepsRail
        title={t("home.how.title", "From sign-in to your first report")}
        hint={t("home.how.hint", "Hover or tap the drawings")}
        dots={[1, 2, 3].map(step =>
          t("home.how.dot", "Show step {step} of 3", { step })
        )}
      >
        <Step kind="identity" t={t}>
          <IdentityDrawing />
        </Step>
        <Step kind="units" t={t}>
          <UnitsDrawing t={t} />
        </Step>
        <Step kind="nav" t={t}>
          <NavDrawing t={t} />
        </Step>
      </StepsRail>
      <SheetEntrance>
        <p className="quiet">
          <span data-rise>
            {t(
              "home.how.schematic",
              "Diagrams are schematic and show no real values."
            )}
          </span>
        </p>
      </SheetEntrance>
    </section>
  );
}
