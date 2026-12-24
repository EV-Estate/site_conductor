import { localePath, type Locale } from "@evinvest/i18n";
import { Button } from "@evinvest/uikit";
import Link from "next/link";
import type { FC } from "react";

import { CtaTracker } from "@/features/analytics";
import { translate } from "@/shared/config/i18n";
import { CABINET_URL } from "@/shared/config/site";

import { Arrow } from "../../../scene/ui/arrow";

export const HeroSurvey: FC<{ locale: Locale }> = ({ locale }) => {
  const t = translate(locale);
  return (
    <section id="hero" data-survey="hero" className="sv-hero">
      <div data-survey="hero-text" className="sv-hero-text">
        <div className="sv-drift">
          <h1>
            {t(
              "home.survey.hero.title",
              "Coastal buildings, divided into units you can hold."
            )}
          </h1>
          <p className="sv-lead">
            {t(
              "home.survey.hero.lead",
              "EV Estate is a fund that buys rental property on the coast of Quy Nhon, Vietnam. You buy units in the fund, then follow their value, reports and payouts online."
            )}
          </p>
          <div className="sv-actions">
            {/* The names the funnel already has for the hero row. */}
            <CtaTracker
              event="hero_cta_clicked"
              props={{ location: "hero", variant: "a" }}
              names={{ cabinet: "open_cabinet" }}
            >
              <Button
                href={CABINET_URL}
                data-cta="cabinet"
                size="lg"
                className="sv-cta h-13 rounded-none px-6.5"
              >
                {t("home.survey.cta", "Open the cabinet")}
                <Arrow />
              </Button>
              <Link
                href={localePath(locale, "/publications/whitepaper")}
                data-cta="whitepaper"
                className="sv-link"
              >
                <span>
                  {t("home.survey.whitepaperLink", "Read the whitepaper")}
                </span>
              </Link>
            </CtaTracker>
          </div>
          <p className="sv-quiet">
            {t(
              "home.survey.hero.note",
              "Illustration, simplified and not to scale"
            )}
          </p>
        </div>
      </div>
    </section>
  );
};
