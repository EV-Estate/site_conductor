import type { Translate } from "@evinvest/i18n";

import type { DiagramKind } from "./use-diagram";

// Tables by field, not by step: a block per step reads as duplicated code.
const titles = (t: Translate) => ({
  identity: t("home.how.id.title", "Sign in and confirm who you are"),
  units: t("home.how.units.title", "Add funds and buy units"),
  nav: t("home.how.nav.title", "Follow NAV, reports and payouts"),
});

const labels = (t: Translate) => ({
  identity: t(
    "home.how.id.label",
    "Drawing of an identity card and a key. Use the arrow keys to explore its parts."
  ),
  units: t(
    "home.how.units.label",
    "Drawing of a floor divided into 28 units. Left and right arrows change the number of units, up and down explore the parts."
  ),
  nav: t(
    "home.how.nav.label",
    "Drawing of a line over time. Left and right arrows move the pen, up and down explore the parts."
  ),
});

const rests = (t: Translate) => ({
  identity: t(
    "home.how.id.rest",
    "Use email, a passkey, Google or GitHub, then confirm who you are."
  ),
  units: t(
    "home.how.units.rest",
    "Add funds in crypto, then buy units at the posted NAV."
  ),
  nav: t(
    "home.how.nav.rest",
    "Follow your units’ value, the fund’s reports and your payouts."
  ),
});

const words = (t: Translate) => ({
  identity: {
    key: t(
      "home.how.id.key",
      "Sign-in key: a passkey stays on your device. No password to type."
    ),
    check: t(
      "home.how.id.check",
      "Identity check: the fund must know who its investors are."
    ),
    ready: t(
      "home.how.id.ready",
      "Ready: after the check, you can add funds and buy units."
    ),
  },
  units: {
    nav: t(
      "home.how.units.nav",
      "Posted NAV: the fund’s price for one unit on a posting date."
    ),
    unit: t(
      "home.how.units.unit",
      "Unit: a share of the fund, not an apartment."
    ),
    sub: t(
      "home.how.units.sub",
      "Subscription: your cash is held, then the fund issues units to you."
    ),
  },
  nav: {
    line: t("home.how.nav.line", "NAV line: the value of one unit over time."),
    report: t("home.how.nav.report", "Report: the fund’s periodic statement."),
    payout: t(
      "home.how.nav.payout",
      "Payout: cash that the fund pays to unit holders."
    ),
  },
});

export const stepCopy = (kind: DiagramKind, t: Translate) => ({
  title: titles(t)[kind],
  label: labels(t)[kind],
  rest: rests(t)[kind],
  words: words(t)[kind],
});
