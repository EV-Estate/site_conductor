import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const ecolife = (t: Translate): BuildingCopy => ({
  address: t("building.ecolife.address", "Điện Biên Phủ street, Quy Nhơn"),
  type: t("building.ecolife.type", "Apartments"),
  about: [
    t(
      "building.ecolife.about.1",
      "A 27-floor building on Điện Biên Phủ street, along the Hà Thanh river."
    ),
    t(
      "building.ecolife.about.2",
      "Capital House, the developer, is a Hà Nội company that specialises in green buildings. It is behind the Ecolife and Ecohome brands."
    ),
    t(
      "building.ecolife.about.3",
      "The building is completed and handed over. Ownership certificates are issued."
    ),
  ],
  images: {
    aerial: {
      alt: t(
        "building.ecolife.aerial.alt",
        "Daytime aerial photo of a white tower on a city street, with a river, a bridge and a lagoon behind it."
      ),
      caption: t(
        "building.ecolife.aerial.caption",
        "The completed tower and the Hà Thanh river. The logo belongs to the agency that published the photo."
      ),
      credit: t(
        "building.credit.agency",
        "Image: developer’s materials, via quynhonhomes.vn"
      ),
    },
    advert: {
      alt: t(
        "building.ecolife.advert.alt",
        "Advertising picture of the white tower against a painted sky with birds."
      ),
      caption: t(
        "building.ecolife.advert.caption",
        "A retouched picture, not a plain photo."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
    "plan-floor": {
      alt: t(
        "building.ecolife.plan-floor.alt",
        "Coloured plan of a typical floor: a long corridor joins two mirrored blocks, CT1 and CT2."
      ),
      caption: t(
        "building.ecolife.plan-floor.caption",
        "A typical floor with two joined blocks, CT1 and CT2. Colours mark the home types."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
  },
});
