import { localePath, type Locale, type Translate } from "@evinvest/i18n";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import type { Building, BuildingShape } from "@/entities/building";

import type { Zone } from "../model/content";
import { Elevation } from "./elevation";
import { Facts } from "./facts";
import { Print } from "./print";

export function TitleBlock({
  building,
  shape,
  zones = [],
  locale,
  t,
}: {
  building: Building;
  shape: BuildingShape;
  zones?: Zone[];
  locale: Locale;
  t: Translate;
}) {
  const { name, floors } = building;
  const cover = building.images.find(image => image.cover);
  const drawing = (
    <Elevation
      shape={shape}
      floors={floors}
      label={
        floors
          ? t(
              "building.drawing.floors",
              "Simplified front view of {name}, {floors} floors. Not to scale.",
              { name, floors }
            )
          : t(
              "building.drawing.plain",
              "Simplified front view of {name}. Not to scale.",
              { name }
            )
      }
      zones={zones.map(z => ({
        ...z,
        range: t("building.zone.range", "{from} to {to}", {
          from: z.from,
          to: z.to,
        }),
      }))}
    />
  );
  return (
    <section className={cover ? "b-hero" : "b-hero no-print"} data-group>
      <Link className="crumb" href={`${localePath(locale, "/")}#buildings`}>
        <ArrowLeft aria-hidden />
        <span>{t("building.all", "All buildings")}</span>
      </Link>
      <h1 data-head>{name}</h1>
      <div className="sheet-grid">
        {cover ? (
          <>
            <Print
              className="print"
              image={cover}
              t={t}
              lead
              sizes="(min-width: 1200px) 900px, 94vw"
            />
            {drawing}
          </>
        ) : (
          <figure className="print drawn">
            <p className="dim">
              {t("building.drawn.label", "Our own drawing")}
            </p>
            <div className="frame">{drawing}</div>
            <figcaption className="cap" data-pop>
              <b>{t("building.drawn.title", "No exterior picture yet.")}</b>{" "}
              {t(
                "building.drawn.note",
                "This is a simplified drawing that EV Estate made. It is not the architect’s design."
              )}
            </figcaption>
          </figure>
        )}
        <Facts building={building} t={t} />
      </div>
    </section>
  );
}
