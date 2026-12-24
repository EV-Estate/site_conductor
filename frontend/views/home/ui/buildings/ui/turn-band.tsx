"use client";

import { useT } from "@evinvest/i18n/react";
import { useCallback, type FC } from "react";

import { DEG, useTurnBand } from "./use-turn-band";

// One full turn plus the visible part on both sides, so the band has no end.
const marks = Array.from({ length: 241 }, (_, i) => -60 + i * 2);
const ticks = (major: boolean) =>
  marks
    .filter(a => (a % 10 === 0) === major)
    .map(a => `M${(a + 60) * DEG + 0.5} 0V${major ? 13 : 7}`)
    .join("");

export const TurnBand: FC = () => {
  const t = useT();
  const label = t("home.survey.card.drag", "Drag to turn");
  const degrees = useCallback(
    (n: number) => t("home.survey.card.degrees", "{n} degrees", { n }),
    [t]
  );
  const { band, scale, word, home } = useTurnBand(label, degrees);
  return (
    <div className="sv-orbit">
      <i className="hr" />
      <div className="sv-turn">
        <span>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M13.5 8a5.5 5.5 0 1 1-1.7-4M12 1v3.2H8.8" />
          </svg>
          <span ref={word}>{label}</span>
        </span>
        <button type="button" className="sv-reset" onClick={home}>
          {t("home.survey.card.reset", "Reset")}
        </button>
      </div>
      <div
        ref={band}
        className="sv-band"
        role="slider"
        tabIndex={0}
        aria-label={t("home.survey.card.turn", "Turn the drawing")}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={330}
        aria-valuetext={degrees(330)}
      >
        <i className="sv-chev" aria-hidden="true">
          ‹
        </i>
        <span className="sv-window">
          <svg
            ref={scale}
            className="sv-scale"
            width="1921"
            height="28"
            aria-hidden="true"
          >
            <path className="sv-minor" d={ticks(false)} />
            <path d={ticks(true)} />
            {marks
              .filter(a => a % 30 === 0)
              .map(a => (
                <text key={a} x={(a + 60) * DEG + 0.5} y="25">
                  {(a + 360) % 360}°
                </text>
              ))}
          </svg>
        </span>
        <i className="sv-index-mark" aria-hidden="true" />
        <i className="sv-chev" aria-hidden="true">
          ›
        </i>
      </div>
    </div>
  );
};
