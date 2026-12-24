import type { Translate } from "@evinvest/i18n";

import type { Building } from "@/entities/building";

/** A fact the record does not state has no row. */
export function Facts({ building, t }: { building: Building; t: Translate }) {
  const rows: [string, string | number | null][] = [
    [t("building.fact.developer", "Developer"), building.developer],
    [t("building.fact.address", "Address"), building.address],
    [t("building.fact.floors", "Floors"), building.floors],
    [t("building.fact.type", "Type"), building.building_type],
    [
      t("building.fact.status", "Status"),
      building.construction === "completed"
        ? t("building.status.completed", "Completed")
        : t("building.status.building", "Under construction"),
    ],
  ];
  return (
    <dl className="facts">
      {rows.map(([term, value]) =>
        value === null ? null : (
          <div key={term}>
            <i className="hr" />
            <dt data-pop>{term}</dt>
            <dd data-pop>{value}</dd>
          </div>
        )
      )}
    </dl>
  );
}
