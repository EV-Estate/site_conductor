"use client";

import { Button } from "@evinvest/uikit";
import { Minus, Plus } from "lucide-react";

import { SheetImage } from "./sheet-image";
import { MAX_ZOOM, STEP, usePanZoom } from "./use-pan-zoom";

export type Plan = {
  id: string;
  tab: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  label: string;
  caption: string;
  note: string;
  credit: string;
};
export type DeskLabels = {
  desk: string;
  zoom: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
  missing: string;
};

export function Desk({ plan, labels }: { plan: Plan; labels: DeskLabels }) {
  const { desk, image, scale, zoom, reset } = usePanZoom(plan);
  const fitted = scale <= 1.001;
  return (
    <>
      <div className="tools" role="group" aria-label={labels.zoom}>
        <output className="count" aria-live="polite">
          {Math.round(scale * 100)}%
        </output>
        {/* aria-disabled, not disabled: a button that disables itself at the limit drops the keyboard focus. */}
        <Button
          variant="outline"
          icon
          aria-label={labels.zoomOut}
          aria-disabled={fitted}
          onClick={() => zoom(1 / STEP)}
        >
          <Minus aria-hidden />
        </Button>
        <Button
          variant="outline"
          icon
          aria-label={labels.zoomIn}
          aria-disabled={scale >= MAX_ZOOM - 0.001}
          onClick={() => zoom(STEP)}
        >
          <Plus aria-hidden />
        </Button>
        <Button variant="outline" aria-disabled={fitted} onClick={reset}>
          {labels.reset}
        </Button>
      </div>
      <div
        ref={desk}
        className={fitted ? "desk" : "desk in"}
        tabIndex={0}
        role="group"
        aria-label={labels.desk}
        data-lenis-prevent-touch
      >
        <SheetImage
          missing={labels.missing}
          ref={image}
          src={plan.src}
          alt={plan.alt}
          width={plan.width}
          height={plan.height}
          unoptimized
          draggable={false}
        />
      </div>
      <p className="cap">
        <b>{plan.label}.</b> {plan.caption} {plan.note}
        <span className="credit">{plan.credit}</span>
      </p>
    </>
  );
}
