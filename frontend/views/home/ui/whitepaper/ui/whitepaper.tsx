import { localePath, type Locale } from "@evinvest/i18n";
import Link from "next/link";

import { translate } from "@/shared/config/i18n";
import { SheetEntrance } from "@/shared/ui/sheet-entrance";
import { Book } from "./book";
import { BookLeaves } from "./book-leaves";

export function Whitepaper({ locale }: { locale: Locale }) {
  const t = translate(locale);
  return (
    <section id="whitepaper" className="paper">
      <SheetEntrance className="paper-text">
        <h2>
          {t("home.whitepaper.title", "Read why the fund looks at Vietnam")}
        </h2>
        <p data-rise>
          {t(
            "home.whitepaper.body",
            "The whitepaper asks what made Singapore and similar economies grow, tests countries on the same factors, and explains the case for Quy Nhon."
          )}
        </p>
        <div className="actions" data-rise>
          <Link
            className="link"
            href={localePath(locale, "/publications/whitepaper")}
          >
            <span>{t("home.whitepaper.read", "Read the whitepaper")}</span>
            <svg className="arr" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h11M9 4l4 4-4 4" />
            </svg>
          </Link>
          <a className="link" href="/whitepaper.pdf">
            <span>{t("home.whitepaper.pdf", "PDF")}</span>
          </a>
        </div>
      </SheetEntrance>
      <Book
        label={t(
          "home.whitepaper.book.label",
          "The report, a drawing: Macro Opportunity of the Decade, 7 pages. Open or close it."
        )}
        pages={t("home.whitepaper.book.pages", "7 pages")}
      >
        <BookLeaves t={t} />
      </Book>
    </section>
  );
}
