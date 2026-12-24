import type { Locale } from "@evinvest/i18n";

import { getBuildings } from "@/entities/building/server";

import { sheetItems, SurveyStage } from "../scene";
import { BuildStory } from "./build-story";
import { Buildings } from "./buildings";
import { Figures } from "./figures";
import { HeroSurvey } from "./hero-survey";
import { HowItWorks } from "./how-it-works";
import { SitePlan } from "./site-plan";
import { Whitepaper } from "./whitepaper";

// `light` is uikit's u2 Light palette; `survey` adds the sheet's own tokens.
export async function SurveyView({ locale }: { locale: Locale }) {
  const buildings = await getBuildings();
  return (
    <div className="survey light">
      <SurveyStage items={sheetItems(buildings)} />
      <HeroSurvey locale={locale} />
      <BuildStory locale={locale} buildings={buildings} />
      <Buildings locale={locale} buildings={buildings} />
      <HowItWorks locale={locale} />
      <Figures locale={locale} />
      <Whitepaper locale={locale} />
      <SitePlan locale={locale} buildings={buildings} />
    </div>
  );
}
