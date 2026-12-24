import type { Translate } from "@evinvest/i18n";

import type { BuildingSlug } from "@/entities/building";

import { pictures } from "./pictures";
import { addresses, descriptions, types } from "./text";
import type { BuildingCopy } from "./types";

export function buildingCopy(slug: BuildingSlug, t: Translate): BuildingCopy {
  const typed: Partial<Record<BuildingSlug, string>> = types(t);
  const all = pictures(t);
  return {
    address: addresses(t)[slug],
    type: typed[slug],
    about: descriptions(t)[slug],
    image: id => all[`${slug}/${id}`],
  };
}
