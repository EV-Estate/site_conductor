import type { Locale } from "@evinvest/i18n";

import {
  BUILDING_SLUGS,
  getBuildingShape,
  resolveImageSrc,
  type Building,
  type BuildingSlug,
} from "@/entities/building";
import { translate } from "@/shared/config/i18n";

import { SHEET_CONTENT } from "../model/content";
import { imageLabel, missingPicture } from "../model/image-label";
import { localizeBuilding } from "../model/localize";
import { About } from "./about";
import { FloorPlans } from "./floor-plans";
import { Pictures } from "./pictures";
import { SheetMotion } from "./sheet-motion";
import { TitleBlock } from "./title-block";
import { Turns } from "./turns";
import { Viewer } from "./viewer";

export function BuildingView({
  slug,
  buildings,
  locale,
}: {
  slug: BuildingSlug;
  buildings: Building[];
  locale: Locale;
}) {
  const at = (step: number) => {
    const n = BUILDING_SLUGS.length;
    const wanted =
      BUILDING_SLUGS[(BUILDING_SLUGS.indexOf(slug) + step + n) % n];
    return buildings.find(b => b.slug === wanted);
  };
  const record = at(0);
  const shape = getBuildingShape(slug);
  if (!record || !shape) return null;

  const t = translate(locale);
  const building = localizeBuilding(record, slug, locale);
  const content = SHEET_CONTENT[slug](t);
  const gallery = building.images.filter(image => image.kind !== "plan");
  const order = [
    ...gallery.filter(i => i.cover),
    ...gallery.filter(i => !i.cover),
  ];

  return (
    <SheetMotion key={slug}>
      <Viewer
        pictures={order.map((image, i) => ({
          id: image.id,
          src: resolveImageSrc(image.src),
          alt: image.alt,
          label: imageLabel(image, t),
          caption: image.caption,
          credit: image.credit,
          missing: missingPicture(t),
          count: t("building.viewer.count", "{n} of {total}", {
            n: i + 1,
            total: order.length,
          }),
        }))}
        labels={{
          title: t("building.viewer.title", "Pictures of {name}", {
            name: building.name,
          }),
          previous: t("building.viewer.previous", "Previous picture"),
          next: t("building.viewer.next", "Next picture"),
          close: t("building.viewer.close", "Close"),
        }}
      >
        <TitleBlock
          building={building}
          shape={shape}
          zones={content.zones}
          locale={locale}
          t={t}
        />
        <div className="lighter">
          <Pictures building={building} content={content} t={t} />
          <FloorPlans building={building} t={t} />
          <About building={building} t={t} />
        </div>
        <Turns previous={at(-1)} next={at(1)} locale={locale} t={t} />
      </Viewer>
    </SheetMotion>
  );
}
