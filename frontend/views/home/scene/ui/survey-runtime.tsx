"use client";

import { useT } from "@evinvest/i18n/react";
import { useRef } from "react";

import type { SheetItem } from "../model";
import { useBuildingLinks } from "../use-building-links";
import { useDrift } from "../use-drift";
import { useCalm } from "../use-media";
import { useSurveyScene } from "../use-survey-scene";

/** The fixed layers of the drawing: canvas, callouts, pointer readout, veil. */
export default function SurveyRuntime({ items }: { items: SheetItem[] }) {
  const t = useT();
  const calm = useCalm();
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const scene = useSurveyScene(items, { canvas, labels, readout }, calm);
  useDrift(canvas, calm);
  useBuildingLinks(canvas, veil, scene, calm);

  return (
    <>
      <canvas
        ref={canvas}
        className="sv-canvas"
        role="img"
        aria-label={t(
          "home.survey.drawing.label",
          "Line drawing of the Quy Nhon seafront with seven buildings, a few houses, palms, hills and the sea. As you scroll, one tower rises floor by floor, one floor opens into units, and three units turn green."
        )}
      />
      <div ref={labels} className="sv-labels" aria-hidden="true" />
      <div ref={readout} className="sv-readout" aria-hidden="true" />
      <div ref={veil} className="sv-veil" aria-hidden="true" />
    </>
  );
}
