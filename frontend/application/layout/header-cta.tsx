// The header's entry into the cabinet, SSR'd as plain markup so the homepage
// HTML carries a crawlable href to it. The cabinet is another app on its own
// host, so the link is a hard `<a>`, never `next/link`.
//
// uikit `Button` with `href`, not `asChild`: it renders a plain
// `<a data-slot="button">` with no Slot, so the §7 sibling-hydration trap (a
// Slot thing) does not apply. `data-cta` is what the CabinetEntryTracker reads
// to name the click in the funnel.
import { Button } from "@evinvest/uikit";
import type { HeaderCabinetLink } from "./header-shared";

// The solid focus ring: the button base ships a tinted `ring-ring/50`, which
// measures ~2:1 on these surfaces and misses the 3:1 floor.
const HEADER_BUTTON =
  "rounded-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

// The bar's only action. It shares the row with the burger, so the label stays
// within 20 characters in every locale. On a phone it steps aside while the
// home page's dock (`data-dock`) offers the same button at the thumb.
export function HeaderBarCta({ link }: { link: HeaderCabinetLink }) {
  return (
    <Button
      href={link.href}
      size="md"
      data-cta="cabinet"
      className={`h-11 px-4 text-[0.9375rem] max-[900px]:[html[data-dock]_&]:invisible ${HEADER_BUTTON}`}
    >
      {link.label}
    </Button>
  );
}

// The drawer's top row: the same entry, full width. The system `outline`
// variant, not a hand-rolled primary-outline.
export function HeaderMenuCta({ link }: { link: HeaderCabinetLink }) {
  return (
    <Button
      href={link.href}
      variant="outline"
      size="md"
      data-cta="cabinet"
      className={`w-full ${HEADER_BUTTON}`}
    >
      {link.label}
    </Button>
  );
}
