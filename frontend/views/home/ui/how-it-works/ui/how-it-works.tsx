import type { Locale } from "@evinvest/i18n";

import { translate } from "@/shared/config/i18n";
import { SheetEntrance } from "@/shared/ui/sheet-entrance";
import { IdentityStep } from "./identity-step";
import { NavStep } from "./nav-step";
import { StepsRail } from "./steps-rail";
import { UnitsStep } from "./units-step";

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
        <IdentityStep t={t} />
        <UnitsStep t={t} />
        <NavStep t={t} />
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
