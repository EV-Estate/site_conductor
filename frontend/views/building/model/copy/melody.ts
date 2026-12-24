import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const melody = (t: Translate): BuildingCopy => ({
  address: t(
    "building.melody.address",
    "An Dương Vương and Chương Dương streets, Quy Nhơn"
  ),
  type: t("building.melody.type", "Apartments and shops"),
  about: [
    t(
      "building.melody.about.1",
      "Two 35-floor towers on the An Dương Vương and Chương Dương beachfront. They are named Tropical and Flamenco."
    ),
    t(
      "building.melody.about.2",
      "The buildings follow a four-star standard for seafront tourism apartments, with shops at street level."
    ),
    t(
      "building.melody.about.3",
      "The structure reached its full height in 2021. The project was completed in December 2023 and handed over in early 2024."
    ),
  ],
  images: {
    exterior: {
      alt: t(
        "building.melody.exterior.alt",
        "Aerial render of two towers, marked Tropical and Flamenco and shown with a gold glow, near a long beach."
      ),
      caption: t(
        "building.melody.exterior.caption",
        "The gold glow and the tower names are part of the developer’s image."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
  },
});
