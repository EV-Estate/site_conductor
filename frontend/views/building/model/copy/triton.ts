import type { Translate } from "@evinvest/i18n";

import type { BuildingCopy } from "./types";

export const triton = (t: Translate): BuildingCopy => ({
  address: t("building.triton.address", "72B Tây Sơn, Quy Nhơn Nam"),
  about: [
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
  images: {
    interior: {
      alt: t(
        "building.triton.interior.alt",
        "Computer-generated living room with marble panels, a curved sofa and tall windows."
      ),
      caption: t(
        "building.triton.interior.caption",
        "It shows a mood, not a finished or planned apartment."
      ),
      credit: t(
        "building.credit.ai",
        "Image: project marketing material, with the mark of an AI image tool"
      ),
    },
  },
});
