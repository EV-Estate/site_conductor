import type { Translate } from "@evinvest/i18n";
import { Button } from "@evinvest/uikit";
import { ArrowRight } from "lucide-react";

import type { Building } from "@/entities/building";
import { CtaTracker } from "@/features/analytics";
import { CABINET_URL } from "@/shared/config/site";

export function About({ building, t }: { building: Building; t: Translate }) {
  return (
    <>
      <section className="band about" data-group>
        <h2 data-head>{t("building.about", "About this building")}</h2>
        <div className="notes">
          {building.description.map(text => (
            // A number stays on the line of its unit ("240 m", "5,246 m²").
            <p key={text} data-pop>
              {text.replace(/([0-9]) (?=m)/g, "$1\xa0")}
            </p>
          ))}
        </div>
      </section>
      <section className="band part" data-group>
        <i className="hr" />
        <h2 data-head>{t("building.part.title", "How you take part")}</h2>
        <div>
          <p data-pop>
            {t(
              "building.part.units",
              "You buy units of the fund at the posted NAV, the net asset value of one unit. You hold units in the fund, not an apartment in {name}.",
              { name: building.name }
            )}
          </p>
          <p data-pop>
            {t(
              "building.part.pipeline",
              "This building is one of seven in the fund’s pipeline."
            )}
          </p>
          <CtaTracker
            event="cta_clicked"
            props={{ location: "building", variant: "control" }}
          >
            <Button href={CABINET_URL} size="lg" data-pop data-cta="cabinet">
              {t("building.part.cta", "Open the cabinet")}
              <ArrowRight aria-hidden />
            </Button>
          </CtaTracker>
        </div>
      </section>
    </>
  );
}
