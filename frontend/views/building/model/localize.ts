import type { Locale } from "@evinvest/i18n";

import type { Building, BuildingSlug } from "@/entities/building";
import { translate } from "@/shared/config/i18n";

import { buildingCopy } from "./copy";

/**
 * The API speaks English only. A string is translated while it still equals the
 * English that was translated; once the record changes, the new English shows.
 */
export function localizeBuilding(
  building: Building,
  slug: BuildingSlug,
  locale: Locale
): Building {
  const english = buildingCopy(slug, translate("en"));
  const local = buildingCopy(slug, translate(locale));
  const pick = (live: string, source?: string, translated?: string) =>
    live === source && translated !== undefined ? translated : live;

  return {
    ...building,
    address: pick(building.address, english.address, local.address),
    building_type:
      building.building_type &&
      pick(building.building_type, english.type, local.type),
    description: building.description.map((text, i) =>
      pick(text, english.about[i], local.about[i])
    ),
    images: building.images.map(image => {
      const from = english.image(image.id);
      const to = local.image(image.id);
      return {
        ...image,
        alt: pick(image.alt, from?.alt, to?.alt),
        caption: pick(image.caption, from?.caption, to?.caption),
        credit: pick(image.credit, from?.credit, to?.credit),
      };
    }),
  };
}
