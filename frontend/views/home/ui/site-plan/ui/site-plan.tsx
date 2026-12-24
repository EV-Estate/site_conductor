import { localePath, type Locale } from "@evinvest/i18n";
import { Button } from "@evinvest/uikit";
import Link from "next/link";
import type { FC } from "react";

import type { Building } from "@/entities/building";
import { CtaTracker } from "@/features/analytics";
import { translate } from "@/shared/config/i18n";
import { CABINET_URL } from "@/shared/config/site";

import { Arrow } from "../../../scene/ui/arrow";
import { Entrance } from "../../../scene/ui/entrance";
import { FooterRoom } from "./footer-room";

export const SitePlan: FC<{ locale: Locale; buildings: Building[] }> = ({
  locale,
}) => {
  const t = translate(locale);
  return (
    <section id="site-plan" data-survey="close" className="sv-close">
      <FooterRoom />
      <div data-survey="close-text" className="sv-close-text">
        <div className="sv-drift">
          <Entrance className="sv-close-grid">
            <h2>
              {t(
                "home.survey.close.title",
                "See the posted NAV in your own cabinet."
              )}
            </h2>
            <div>
              <p data-rise>
                {t(
                  "home.survey.close.text",
                  "Sign in and complete the identity check to begin."
                )}
              </p>
              <div className="sv-actions" data-rise>
                <CtaTracker
                  event="cta_clicked"
                  props={{ location: "close", variant: "control" }}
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
                </CtaTracker>
                <Link
                  href={localePath(locale, "/publications/whitepaper")}
                  className="sv-link"
                >
                  <span>
                    {t("home.survey.whitepaperLink", "Read the whitepaper")}
                  </span>
                </Link>
              </div>
            </div>
          </Entrance>
        </div>
      </div>
    </section>
  );
};
