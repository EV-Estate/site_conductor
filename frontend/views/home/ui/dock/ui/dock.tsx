import type { Locale } from "@evinvest/i18n";
import { Button } from "@evinvest/uikit";
import { ArrowRight } from "lucide-react";

import { CtaTracker } from "@/features/analytics";
import { translate } from "@/shared/config/i18n";
import { CABINET_URL } from "@/shared/config/site";

import { DockShell } from "./dock-shell";

/** The phone's one button at the thumb. */
export function Dock({ locale }: { locale: Locale }) {
  const t = translate(locale);
  return (
    <DockShell>
      <CtaTracker
        event="cta_clicked"
        props={{ location: "dock", variant: "control" }}
      >
        <Button
          href={CABINET_URL}
          data-cta="cabinet"
          size="lg"
          className="h-13 w-full rounded-none"
        >
          {t("home.survey.cta", "Open the cabinet")}
          <ArrowRight aria-hidden />
        </Button>
      </CtaTracker>
    </DockShell>
  );
}
