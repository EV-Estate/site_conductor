import type { Translate } from "@evinvest/i18n";
import { BrandMark } from "@/shared/ui/brand-mark";

import { CONTOURS } from "../model/contours";

export function BookCover({ t }: { t: Translate }) {
  return (
    <span className="leaf cover" data-leaf={3}>
      <span className="face">
        <BrandMark className="book-logo" />
        <svg
          viewBox="0 0 300 180"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {CONTOURS.map((d, i) => (
            <path key={d} d={d} opacity={1 - i * 0.05} />
          ))}
        </svg>
        <strong>
          {t("home.whitepaper.book.title", "Macro Opportunity of the Decade")}
        </strong>
        <small>
          {t("home.whitepaper.book.subtitle", "EV Investment whitepaper")}
        </small>
      </span>
      <span className="face back" />
    </span>
  );
}
