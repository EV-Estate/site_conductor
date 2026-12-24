import { localePath, type Locale, type Translate } from "@evinvest/i18n";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { getBuildingShape, type Building } from "@/entities/building";

import { Elevation } from "./elevation";

export function Turns({
  previous,
  next,
  locale,
  t,
}: {
  previous?: Building;
  next?: Building;
  locale: Locale;
  t: Translate;
}) {
  const turns = [
    {
      to: previous,
      word: t("building.previous", "Previous building"),
      Icon: ArrowLeft,
    },
    { to: next, word: t("building.next", "Next building"), Icon: ArrowRight },
  ];
  return (
    <nav className="turns" aria-label={t("building.others", "Other buildings")}>
      {turns.map(({ to, word, Icon }) => {
        if (!to) return null;
        const shape = getBuildingShape(to.slug);
        return (
          <Link
            key={word}
            href={localePath(locale, `/buildings/${to.slug}`)}
            data-group
          >
            <i className="fill" />
            <i className="hr" />
            <span className="way" data-pop>
              <Icon aria-hidden />
              {word}
            </span>
            <strong data-pop>{to.name}</strong>
            <span className="mini">{shape && <Elevation shape={shape} />}</span>
          </Link>
        );
      })}
    </nav>
  );
}
