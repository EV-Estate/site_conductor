import type { Locale } from "@evinvest/i18n";

import { Dock } from "./dock";
import { HomeStructuredData } from "./structured-data";
import { SurveyView } from "./survey";

export function HomeView({ locale }: { locale: Locale }) {
  return (
    <>
      <HomeStructuredData locale={locale} />
      <SurveyView locale={locale} />
      <Dock locale={locale} />
    </>
  );
}
