import type { Translate } from "@evinvest/i18n";

import { resolveImageSrc, type Building } from "@/entities/building";

import { missingPicture } from "../model/image-label";
import { PlanTabs } from "./plan-tabs";

export function FloorPlans({
  building,
  t,
}: {
  building: Building;
  t: Translate;
}) {
  const plans = building.images.filter(image => image.kind === "plan");
  if (plans.length === 0) return null;
  const tabs: Record<string, string> = {
    "plan-floor": t("building.plan.floor", "Typical floor"),
    "plan-home": t("building.plan.home", "Three-bedroom home"),
  };
  return (
    <section className="band floorplan">
      <h2 data-head>
        {plans.length > 1
          ? t("building.plan.headingBoth", "The floor, and one home on it")
          : t("building.plan.heading", "A typical floor")}
      </h2>
      <PlanTabs
        labels={{
          choose: t("building.plan.choose", "Choose a plan"),
          desk: t(
            "building.plan.desk",
            "Floor plan. Use plus and minus to zoom, arrow keys to move, 0 to reset."
          ),
          zoom: t("building.zoom", "Zoom"),
          zoomIn: t("building.zoom.in", "Zoom in"),
          zoomOut: t("building.zoom.out", "Zoom out"),
          reset: t("building.zoom.reset", "Reset"),
          missing: missingPicture(t),
        }}
        plans={plans.map((plan, i) => ({
          id: plan.id,
          tab:
            tabs[plan.id] ?? t("building.plan.other", "Plan {n}", { n: i + 1 }),
          src: resolveImageSrc(plan.src),
          alt: plan.alt,
          width: plan.width,
          height: plan.height,
          label: t("building.label.plan", "Floor plan"),
          caption: plan.caption,
          note: t("building.plan.vietnamese", "Labels are in Vietnamese."),
          credit: plan.credit,
        }))}
      />
    </section>
  );
}
