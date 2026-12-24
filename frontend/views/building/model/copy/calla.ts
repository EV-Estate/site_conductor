import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const calla = (t: Translate): BuildingCopy => ({
  address: t(
    "building.calla.address",
    "Vũng Chua green urban area, road QL1D, Ghềnh Ráng"
  ),
  type: t("building.calla.type", "Apartments and shophouses"),
  about: [
    t(
      "building.calla.about.1",
      "A 29-floor tower, about 100 m tall, in the Vũng Chua green urban area. The beach is about 800 m away."
    ),
    t(
      "building.calla.about.2",
      "It stands between the hills and the sea, so homes look to the mountains, the water or the city. They have one to three bedrooms, above a podium with shophouses."
    ),
    t(
      "building.calla.about.3",
      "The building is completed, and ownership certificates are available. Armo, the developer, is based in Bình Định."
    ),
  ],
  images: {
    exterior: {
      alt: t(
        "building.calla.exterior.alt",
        "Render of a white tower with two angled wings at dusk, above a dark shop podium."
      ),
      caption: t(
        "building.calla.exterior.caption",
        "The tower at dusk, beside a shopping centre."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
    interior: {
      alt: t(
        "building.calla.interior.alt",
        "Render of a narrow living room with a brown sofa, a small table, a plant and long curtains."
      ),
      caption: t(
        "building.calla.interior.caption",
        "A typical living room, as the developer drew it."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
    "plan-floor": {
      alt: t(
        "building.calla.plan-floor.alt",
        "Coloured plan of a typical floor with two wings of homes and the lifts in the corner between the wings."
      ),
      caption: t(
        "building.calla.plan-floor.caption",
        "Most floors from 5 to 27. Colours show the home type: yellow has three bedrooms, pink and orange have two, and cream has one."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
    "plan-home": {
      alt: t(
        "building.calla.plan-home.alt",
        "Plan and cutaway view of a home with three bedrooms, two bathrooms, a living room and a balcony."
      ),
      caption: t(
        "building.calla.plan-home.caption",
        "A typical home with three bedrooms and two bathrooms. The small key plan shows its place on the floor."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
  },
});
