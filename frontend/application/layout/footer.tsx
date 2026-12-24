// The footer of every page, as a drawing's title block. Its own markup rather
// than the uikit `Footer`: that one is a 12-column sitemap with no ruled cells.
import { Logo } from "@evinvest/uikit";
import type { Locale } from "@evinvest/i18n";

import { config } from "@/config";
import { translate } from "@/shared/config/i18n";
import { formatFundFigures } from "@/shared/lib/fund-figures";
import { BuildVersionLog } from "./build-version-log";
import { FooterCell } from "./footer-cell";
import { FooterLinks } from "./footer-links";
import { FooterOffices } from "./footer-offices";
import { FooterSheetCells } from "./footer-sheet-cells";
import { FooterTide } from "./footer-tide";
import { FOOTER_NAV, LEGAL_NAV, localizeNav } from "./nav-items";
import { NewsletterForm } from "./newsletter-form";

const version = config.public.buildVersion ?? "unknown";
const commit = config.public.buildCommit || version;

export function Footer({ locale }: { locale: Locale }) {
  const t = translate(locale);
  return (
    <footer className="light relative z-[2] bg-ink px-5 pt-5 pb-[max(1.125rem,env(safe-area-inset-bottom))] text-sm leading-snug text-muted md:px-12 md:pt-8 md:pb-7">
      <FooterTide />
      <div className="mx-auto grid max-w-[90rem] grid-cols-3 gap-px border border-muted/55 bg-muted/25 md:grid-cols-[2.4fr_1fr_1fr_1fr]">
        <FooterCell className="col-span-full md:col-span-1">
          <div className="flex items-center gap-4">
            <Logo className="h-7 w-auto" />
            <p>
              EV Estate
              <br />
              Expected Value Investment
            </p>
          </div>
          <p className="mt-2 max-w-md text-[0.8125rem] text-muted/75">
            {t(
              "footer.description",
              "EV Investment is a registered real estate advisory and investment management fund specializing in premium coastal developments in Quy Nhon, Binh Dinh province, Vietnam."
            )}
          </p>
        </FooterCell>
        <FooterSheetCells asOf={formatFundFigures(locale).asOf} />
        <FooterCell
          label={t(
            "footer.newsletter.blurb",
            "Subscribe, to receive our macro reports"
          )}
          className="col-span-full md:col-span-1"
        >
          <div className="mt-2 max-w-sm">
            <NewsletterForm />
          </div>
        </FooterCell>
        {FOOTER_NAV.map(column => (
          <FooterCell key={column.heading(t)} label={column.heading(t)}>
            <FooterLinks links={localizeNav(column.links, locale, t)} />
          </FooterCell>
        ))}
        <FooterOffices t={t} />
        <FooterCell
          label={t("footer.stamp.risk", "Risk")}
          className="col-span-full"
        >
          <p className="max-w-[60rem] text-[0.8125rem]">
            {t(
              "footer.stamp.riskText",
              "You can lose money when you invest. The target IRR is a target, not a promise. Drawings and diagrams are illustrations."
            )}
          </p>
        </FooterCell>
        <FooterCell className="col-span-full flex flex-wrap items-center justify-between gap-x-6 text-[0.8125rem]">
          <p>
            © {new Date().getFullYear()} EV Investment.{" "}
            {t("footer.rights", "All rights reserved.")}
          </p>
          <FooterLinks
            links={localizeNav(LEGAL_NAV, locale, t)}
            className="flex flex-wrap gap-x-5"
          />
          <a
            href={`https://github.com/EV-Fund/landing/commit/${commit}`}
            className="inline-flex min-h-11 items-center text-muted/75 hover:underline"
          >
            {version}
          </a>
          <BuildVersionLog />
        </FooterCell>
      </div>
    </footer>
  );
}
