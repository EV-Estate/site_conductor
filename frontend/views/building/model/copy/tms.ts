import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const tms = (t: Translate): BuildingCopy => ({
  address: t("building.tms.address", "28 Nguyễn Huệ, Quy Nhơn"),
  type: t("building.tms.type", "Hotel and tourist apartments"),
  about: [
    t(
      "building.tms.about.1",
      "A 42-floor beachfront tower at 28 Nguyễn Huệ, about 240 m from the city beach."
    ),
    t(
      "building.tms.about.2",
      "Floors 4 to 28 hold apartments. The five-star rooms on floors 29 to 41 are run as the Grand Hyams Hotel, and there is a sky bar at the top."
    ),
    t(
      "building.tms.about.3",
      "Construction started in 2017, and the building has operated since 2022. Ownership certificates are still being issued."
    ),
  ],
  images: {
    aerial: {
      alt: t(
        "building.tms.aerial.alt",
        "Night aerial photo of Quy Nhơn. The TMS tower is lit red and stands behind the city beach, with a lagoon and hills beyond."
      ),
      caption: t(
        "building.tms.aerial.caption",
        "The city at night, with the lit tower behind the beach."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
  },
});
