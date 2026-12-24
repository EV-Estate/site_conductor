import type { Locale } from "@evinvest/i18n";
import type { FC } from "react";

import type { Building } from "@/entities/building";

export const BuildStory: FC<{ locale: Locale; buildings: Building[] }> = () => (
  <section id="units" />
);
