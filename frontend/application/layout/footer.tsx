// The footer of every page, as a drawing's title block. Its own markup rather
// than the uikit `Footer`: that one is a sitemap with no ruled cells.
import type { Locale } from "@evinvest/i18n";
import Link from "next/link";

import { translate } from "@/shared/config/i18n";
import { formatFundFigures } from "@/shared/lib/fund-figures";
import { BrandMark } from "@/shared/ui/brand-mark";
import { BuildVersionLog } from "./build-version-log";
import { FooterCell } from "./footer-cell";
import { FooterFrame } from "./footer-frame";
import { FooterSheetCells } from "./footer-sheet-cells";
import { FooterTide } from "./footer-tide";
import { localizeNav, NAV_ITEMS } from "./nav-items";

export function Footer({ locale }: { locale: Locale }) {
  const t = translate(locale);
  return (
    <footer className="ftr light">
      <FooterTide />
      <FooterFrame>
        <FooterCell
          label={t("footer.stamp.project", "Project")}
          labelHidden
          className="ftr-brand"
        >
          <span className="ftr-logo">
            <BrandMark className="h-6 w-auto" />
          </span>
          <span>
            EV Estate
            <br />
            Expected Value Investment
          </span>
        </FooterCell>
        <FooterSheetCells asOf={formatFundFigures(locale).asOf} />
        <FooterCell
          label={t("footer.stamp.pages", "Pages")}
          labelHidden
          className="ftr-nav"
        >
          {localizeNav(NAV_ITEMS, locale, t).map(link => (
            <Link key={link.href} href={link.href}>
              <span>{link.label}</span>
            </Link>
          ))}
        </FooterCell>
        <FooterCell label={t("footer.stamp.risk", "Risk")} className="ftr-risk">
          {t(
            "footer.stamp.riskText",
            "You can lose money when you invest. The target IRR is a target, not a promise. Drawings and diagrams are illustrations."
          )}
        </FooterCell>
      </FooterFrame>
      <BuildVersionLog />
    </footer>
  );
}
