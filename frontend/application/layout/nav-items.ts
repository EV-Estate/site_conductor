import { localePath, type Locale } from "@evinvest/i18n";

import type { Translate } from "@evinvest/i18n";
import { CABINET_URL } from "@/shared/config/site";
import type { HeaderCabinetLink } from "./header-shared";

// One entry's label, deferred until a translator exists. A plain string would
// force the catalogue key back out of the call site, which is what the inline
// English exists to avoid; a `(t) => t(key, english)` thunk keeps both halves
// here beside the href they belong to.
export interface NavEntry {
  label: (t: Translate) => string;
  href: string;
  /**
   * A target owned by another app (the cabinet): rendered as a plain `<a>`,
   * never `next/link`, and never locale-prefixed, see CABINET_URL.
   */
  hard?: boolean;
}

/** A {@link NavEntry} resolved for one locale: translated label, prefixed href. */
export interface LocalizedNavEntry {
  label: string;
  href: string;
  hard?: boolean;
}

// Header navigation. The bar carries the home page's sections (root-relative
// anchors, so they work from any route) and the whitepaper, the same four the
// footer repeats; the drawer adds the
// company pages. The cabinet entry is rendered separately, from `cabinetLink` below (header-cta.tsx).
const BUILDINGS: NavEntry = {
  label: t => t("nav.buildings", "Buildings"),
  href: "/#buildings",
};
const HOW: NavEntry = {
  label: t => t("nav.how", "How it works"),
  href: "/#how",
};
const FIGURES: NavEntry = {
  label: t => t("nav.figures", "Figures"),
  href: "/#figures",
};
const WHITEPAPER: NavEntry = {
  label: t => t("footer.whitepaper", "Whitepaper"),
  href: "/publications/whitepaper",
};
const TEAM: NavEntry = { label: t => t("nav.team", "Team"), href: "/team" };
const HIRING: NavEntry = {
  label: t => t("nav.hiring", "Hiring"),
  href: "/hiring",
};
const CONTACT: NavEntry = {
  label: t => t("nav.contact", "Contact"),
  href: "/contact",
};

export const NAV_ITEMS: readonly NavEntry[] = [
  BUILDINGS,
  HOW,
  FIGURES,
  WHITEPAPER,
];

export const MENU_ITEMS: readonly NavEntry[] = [
  ...NAV_ITEMS,
  { label: t => t("nav.publications", "Publications"), href: "/publications" },
  TEAM,
  HIRING,
  CONTACT,
];

// One place that turns the nav into what a given locale renders: translated
// label + locale-prefixed href. Without the href half, a reader on /ru/
// clicking "Команда" would land on the English /team.
export function localizeNav(
  items: readonly NavEntry[],
  locale: Locale,
  t: Translate
): LocalizedNavEntry[] {
  return items.map(item => ({
    label: item.label(t),
    href: item.hard ? item.href : localePath(locale, item.href),
    ...(item.hard && { hard: true }),
  }));
}

// The header's entry into the cabinet (header-cta.tsx). One link to the
// cabinet root: the cabinet decides itself whether a reader sees sign-in or
// their account. The label is kept within 20 characters in every locale — it shares
// the bar with the burger below `sm`, where a longer one overflows a 320px
// viewport.
export function cabinetLink(t: Translate): HeaderCabinetLink {
  return {
    href: CABINET_URL,
    label: t("header.openCabinet", "Open the cabinet"),
  };
}
