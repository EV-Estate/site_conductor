import type { Locale } from "@evinvest/i18n";

import { translate } from "@/shared/config/i18n";
import { FUND_FIGURES } from "@/shared/config/fund-figures";
import {
  formatCalendarDate,
  formatDecimal,
  LOCALE_TAG,
} from "@/shared/lib/intl";
import { SheetEntrance } from "@/shared/ui/sheet-entrance";
import { BigFigure } from "./big-figure";
import { Fact } from "./fact";

export function Figures({ locale }: { locale: Locale }) {
  const t = translate(locale);
  const { targetIrrPct, closingTargetUsdM, asOf } = FUND_FIGURES;
  const irr = formatDecimal(targetIrrPct, locale, 1);
  const closing = formatDecimal(closingTargetUsdM, locale, 0);
  return (
    <section id="figures" className="figs">
      <SheetEntrance>
        <h2>{t("home.figures.title", "Two figures to start from")}</h2>
      </SheetEntrance>
      <SheetEntrance>
        <dl>
          <BigFigure
            className="f1"
            name={t("home.figures.irr", "Target IRR")}
            spoken={t("home.figures.irr.spoken", "{value} percent or more", {
              value: irr,
            })}
            figure={{
              value: targetIrrPct,
              text: irr,
              locale: LOCALE_TAG[locale],
              suffix: "%+",
            }}
            note={t(
              "home.figures.irr.note",
              "IRR is a yearly rate of return that counts when money goes in and when it comes out. This is a target, not a promise."
            )}
          />
          <BigFigure
            className="f2"
            name={t("home.figures.closing", "Fund closing")}
            spoken={t(
              "home.figures.closing.spoken",
              "{value} million US dollars",
              { value: closing }
            )}
            figure={{
              value: closingTargetUsdM,
              text: closing,
              locale: LOCALE_TAG[locale],
              prefix: "$",
              suffix: "M",
            }}
            note={t(
              "home.figures.closing.note",
              "The size at which the fund closes."
            )}
          />
          {asOf !== undefined && (
            <Fact name={t("home.figures.as_of", "As of")}>
              <time dateTime={asOf}>
                {formatCalendarDate(asOf, locale, "label")}
              </time>
            </Fact>
          )}
          <Fact name={t("home.figures.property", "Property")}>
            {t("home.figures.property.value", "Coastal rental")}
          </Fact>
          <Fact name={t("home.figures.location", "Location")}>
            {t("home.figures.location.value", "Quy Nhon, Vietnam")}
          </Fact>
        </dl>
      </SheetEntrance>
    </section>
  );
}
