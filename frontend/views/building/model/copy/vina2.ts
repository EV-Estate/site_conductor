import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const vina2 = (t: Translate): BuildingCopy => ({
  address: t("building.vina2.address", "Đê Đông area, Nhơn Bình, Quy Nhơn"),
  type: t("building.vina2.type", "Apartments, studio to 3 bedrooms"),
  about: [
    t(
      "building.vina2.about.1",
      "A 20-floor riverside building in the Đê Đông area of Nhơn Bình."
    ),
    t(
      "building.vina2.about.2",
      "It has a pool and a podium of shophouses. Homes range from studios to three bedrooms and look to the Hà Thanh river and the Thị Nại lagoon."
    ),
    t(
      "building.vina2.about.3",
      "VINA2 built and developed the project. It was handed over from early 2024, and residents live there now."
    ),
  ],
  images: {
    river: {
      alt: t(
        "building.vina2.river.alt",
        "Render of a white tower with a rounded corner and a patterned dark podium, above a line of trees and water."
      ),
      caption: t(
        "building.vina2.river.caption",
        "The tower from across the water."
      ),
      credit: t(
        "building.credit.agency",
        "Image: developer’s materials, via quynhonhomes.vn"
      ),
    },
    street: {
      alt: t(
        "building.vina2.street.alt",
        "Render of the tower from the street, with people, trees and a pond. An agency logo lies over the picture."
      ),
      caption: t(
        "building.vina2.street.caption",
        "The tower from the street. The logo belongs to the agency that published the image."
      ),
      credit: t(
        "building.credit.agency",
        "Image: developer’s materials, via quynhonhomes.vn"
      ),
    },
    "plan-floor": {
      alt: t(
        "building.vina2.plan-floor.alt",
        "Coloured plan of a triangular floor with homes around a central core with lifts."
      ),
      caption: t(
        "building.vina2.plan-floor.caption",
        "Floors 5 to 16. Blue marks a studio, pink a one-bedroom home and green a two-bedroom home."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
  },
});
