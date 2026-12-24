import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const q1 = (t: Translate): BuildingCopy => ({
  address: t("building.q1.address", "1 Ngô Mây, Quy Nhơn"),
  type: t("building.q1.type", "Hotel and tourist apartments"),
  about: [
    t(
      "building.q1.about.1",
      "A beachfront building at 1 Ngô Mây, also marketed as Cadia Quy Nhơn. It faces Quy Nhơn beach and Nguyễn Tất Thành square."
    ),
    t(
      "building.q1.about.2",
      "The plot covers 5,246 m². The plan combines tourism apartments and a hotel to a five-star standard, operated to the Wyndham standard, with smart-home systems."
    ),
    t(
      "building.q1.about.3",
      "Construction started in June 2022. The building is not handed over yet, and the number of floors is to be confirmed."
    ),
  ],
  images: {
    exterior: {
      alt: t(
        "building.q1.exterior.alt",
        "Render of two tall towers with wavy white balconies beside a beach and a wide public square."
      ),
      caption: t(
        "building.q1.exterior.caption",
        "The two towers beside Quy Nhơn beach and the square."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
    square: {
      alt: t(
        "building.q1.square.alt",
        "Render of the same two towers from the landward side, with a round garden and the sea behind."
      ),
      caption: t(
        "building.q1.square.caption",
        "The towers from above the road, with pools on the podium and on an upper floor."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
    interior: {
      alt: t(
        "building.q1.interior.alt",
        "Render of a living room with a sofa, a round dining table and a glass wall that looks to the sea."
      ),
      caption: t(
        "building.q1.interior.caption",
        "A planned living room with a view of the sea."
      ),
      credit: t("building.credit.own", "Image: developer’s materials"),
    },
  },
});
