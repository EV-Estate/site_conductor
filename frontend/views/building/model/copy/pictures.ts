import type { Translate } from "@evinvest/i18n";

import type { BuildingSlug } from "@/entities/building";

import type { Picture } from "./types";

export function pictures(
  t: Translate
): Partial<Record<`${BuildingSlug}/${string}`, Picture>> {
  const picture = (alt: string, caption: string, credit: string): Picture => ({
    alt,
    caption,
    credit,
  });
  const own = t("building.credit.own", "Image: developer’s materials");
  const ai = t(
    "building.credit.ai",
    "Image: project marketing material, with the mark of an AI image tool"
  );
  const agency = t(
    "building.credit.agency",
    "Image: developer’s materials, via quynhonhomes.vn"
  );

  // One flat level: nested by building, equal picture sets read as duplicated code.
  return {
    "tms/aerial": picture(
      t(
        "building.tms.aerial.alt",
        "Night aerial photo of Quy Nhơn. The TMS tower is lit red and stands behind the city beach, with a lagoon and hills beyond."
      ),
      t(
        "building.tms.aerial.caption",
        "The city at night, with the lit tower behind the beach."
      ),
      own
    ),
    "q1/exterior": picture(
      t(
        "building.q1.exterior.alt",
        "Render of two tall towers with wavy white balconies beside a beach and a wide public square."
      ),
      t(
        "building.q1.exterior.caption",
        "The two towers beside Quy Nhơn beach and the square."
      ),
      own
    ),
    "q1/square": picture(
      t(
        "building.q1.square.alt",
        "Render of the same two towers from the landward side, with a round garden and the sea behind."
      ),
      t(
        "building.q1.square.caption",
        "The towers from above the road, with pools on the podium and on an upper floor."
      ),
      own
    ),
    "q1/interior": picture(
      t(
        "building.q1.interior.alt",
        "Render of a living room with a sofa, a round dining table and a glass wall that looks to the sea."
      ),
      t(
        "building.q1.interior.caption",
        "A planned living room with a view of the sea."
      ),
      own
    ),
    "melody/exterior": picture(
      t(
        "building.melody.exterior.alt",
        "Aerial render of two towers, marked Tropical and Flamenco and shown with a gold glow, near a long beach."
      ),
      t(
        "building.melody.exterior.caption",
        "The gold glow and the tower names are part of the developer’s image."
      ),
      own
    ),
    "triton/interior": picture(
      t(
        "building.triton.interior.alt",
        "Computer-generated living room with marble panels, a curved sofa and tall windows."
      ),
      t(
        "building.triton.interior.caption",
        "It shows a mood, not a finished or planned apartment."
      ),
      ai
    ),
    "calla/exterior": picture(
      t(
        "building.calla.exterior.alt",
        "Render of a white tower with two angled wings at dusk, above a dark shop podium."
      ),
      t(
        "building.calla.exterior.caption",
        "The tower at dusk, beside a shopping centre."
      ),
      own
    ),
    "calla/interior": picture(
      t(
        "building.calla.interior.alt",
        "Render of a narrow living room with a brown sofa, a small table, a plant and long curtains."
      ),
      t(
        "building.calla.interior.caption",
        "A typical living room, as the developer drew it."
      ),
      own
    ),
    "calla/plan-floor": picture(
      t(
        "building.calla.plan-floor.alt",
        "Coloured plan of a typical floor with two wings of homes and the lifts in the corner between the wings."
      ),
      t(
        "building.calla.plan-floor.caption",
        "Most floors from 5 to 27. Colours show the home type: yellow has three bedrooms, pink and orange have two, and cream has one."
      ),
      own
    ),
    "calla/plan-home": picture(
      t(
        "building.calla.plan-home.alt",
        "Plan and cutaway view of a home with three bedrooms, two bathrooms, a living room and a balcony."
      ),
      t(
        "building.calla.plan-home.caption",
        "A typical home with three bedrooms and two bathrooms. The small key plan shows its place on the floor."
      ),
      own
    ),
    "ecolife/aerial": picture(
      t(
        "building.ecolife.aerial.alt",
        "Daytime aerial photo of a white tower on a city street, with a river, a bridge and a lagoon behind it."
      ),
      t(
        "building.ecolife.aerial.caption",
        "The completed tower and the Hà Thanh river. The logo belongs to the agency that published the photo."
      ),
      agency
    ),
    "ecolife/advert": picture(
      t(
        "building.ecolife.advert.alt",
        "Advertising picture of the white tower against a painted sky with birds."
      ),
      t(
        "building.ecolife.advert.caption",
        "A retouched picture, not a plain photo."
      ),
      own
    ),
    "ecolife/plan-floor": picture(
      t(
        "building.ecolife.plan-floor.alt",
        "Coloured plan of a typical floor: a long corridor joins two mirrored blocks, CT1 and CT2."
      ),
      t(
        "building.ecolife.plan-floor.caption",
        "A typical floor with two joined blocks, CT1 and CT2. Colours mark the home types."
      ),
      own
    ),
    "vina2/river": picture(
      t(
        "building.vina2.river.alt",
        "Render of a white tower with a rounded corner and a patterned dark podium, above a line of trees and water."
      ),
      t("building.vina2.river.caption", "The tower from across the water."),
      agency
    ),
    "vina2/street": picture(
      t(
        "building.vina2.street.alt",
        "Render of the tower from the street, with people, trees and a pond. An agency logo lies over the picture."
      ),
      t(
        "building.vina2.street.caption",
        "The tower from the street. The logo belongs to the agency that published the image."
      ),
      agency
    ),
    "vina2/plan-floor": picture(
      t(
        "building.vina2.plan-floor.alt",
        "Coloured plan of a triangular floor with homes around a central core with lifts."
      ),
      t(
        "building.vina2.plan-floor.caption",
        "Floors 5 to 16. Blue marks a studio, pink a one-bedroom home and green a two-bedroom home."
      ),
      own
    ),
  };
}
