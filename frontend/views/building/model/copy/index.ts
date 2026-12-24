import type { Translate } from "@evinvest/i18n";

import type { BuildingSlug } from "@/entities/building";

import { tms } from "./tms";
import { q1 } from "./q1";
import { melody } from "./melody";
import { triton } from "./triton";
import { calla } from "./calla";
import { ecolife } from "./ecolife";
import { vina2 } from "./vina2";
import type { BuildingCopy } from "./types";

export const BUILDING_COPY: Record<
  BuildingSlug,
  (t: Translate) => BuildingCopy
> = {
  tms,
  q1,
  melody,
  triton,
  calla,
  ecolife,
  vina2,
};
