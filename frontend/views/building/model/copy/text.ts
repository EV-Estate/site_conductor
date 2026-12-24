import type { Translate } from "@evinvest/i18n";

/**
 * One literal `t()` call per string: the i18n extractor reads keys and English
 * from the source, so they cannot be assembled from the slug.
 */
export const addresses = (t: Translate) => ({
  tms: t("building.tms.address", "28 Nguyễn Huệ, Quy Nhơn"),
  q1: t("building.q1.address", "1 Ngô Mây, Quy Nhơn"),
  melody: t(
    "building.melody.address",
    "An Dương Vương and Chương Dương streets, Quy Nhơn"
  ),
  triton: t("building.triton.address", "72B Tây Sơn, Quy Nhơn Nam"),
  calla: t(
    "building.calla.address",
    "Vũng Chua green urban area, road QL1D, Ghềnh Ráng"
  ),
  ecolife: t("building.ecolife.address", "Điện Biên Phủ street, Quy Nhơn"),
  vina2: t("building.vina2.address", "Đê Đông area, Nhơn Bình, Quy Nhơn"),
});

/** A building with no entry has no type in its record. */
export const types = (t: Translate) => ({
  tms: t("building.tms.type", "Hotel and tourist apartments"),
  q1: t("building.q1.type", "Hotel and tourist apartments"),
  melody: t("building.melody.type", "Apartments and shops"),
  calla: t("building.calla.type", "Apartments and shophouses"),
  ecolife: t("building.ecolife.type", "Apartments"),
  vina2: t("building.vina2.type", "Apartments, studio to 3 bedrooms"),
});

export const descriptions = (t: Translate) => ({
  tms: [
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
  q1: [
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
  melody: [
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
  triton: [
    t(
      "building.triton.about.1",
      "A planned 48-storey tower with four basement levels at 72B Tây Sơn, on a central main road."
    ),
    t(
      "building.triton.about.2",
      "The project launched in 2025. The specification is not final yet, so details on this sheet can change."
    ),
    t(
      "building.triton.about.3",
      "The building is under construction and is not handed over. We will add photos when we have them."
    ),
  ],
  calla: [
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
  ecolife: [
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
  vina2: [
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
});
