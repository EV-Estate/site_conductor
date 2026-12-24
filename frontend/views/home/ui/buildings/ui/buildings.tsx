import type { Locale } from "@evinvest/i18n";
import type { FC } from "react";

import type { Building } from "@/entities/building";

export const Buildings: FC<{ locale: Locale; buildings: Building[] }> = () => (
  <section id="buildings" />
);
