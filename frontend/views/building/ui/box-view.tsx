"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";

import { DUR, EASE } from "@/shared/ui/motion";

import type { BoxPicture } from "./box";
import { SheetImage } from "./sheet-image";

/** How far a finger travels, in pixels, before it turns the picture. */
const SWIPE = 48;

export function BoxView({
  picture,
  from,
  onStep,
}: {
  picture: BoxPicture;
  /** The side the picture arrives from; 0 for no travel. */
  from: number;
  onStep?: (by: 1 | -1) => void;
}) {
  const slide = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const calm = useReducedMotion();

  useEffect(() => {
    if (!slide.current || !from || calm) return;
    const run = animate(
      slide.current,
      { x: [from * 60, 0], opacity: [0, 1] },
      { duration: DUR.base, ease: EASE.survey }
    );
    return () => run.complete();
  }, [from, calm]);

  const drag = (e: PointerEvent) => {
    if (start.current === null || !onStep || calm || !slide.current) return;
    animate(slide.current, { x: e.clientX - start.current }, { duration: 0 });
  };
  const drop = (e: PointerEvent) => {
    if (start.current === null) return;
    const moved = e.clientX - start.current;
    start.current = null;
    if (onStep && e.type === "pointerup" && Math.abs(moved) > SWIPE)
      onStep(moved < 0 ? 1 : -1);
    else if (!calm && slide.current)
      animate(slide.current, { x: 0 }, { duration: DUR.fast });
  };

  return (
    <div
      className="box-view"
      onPointerDown={e => {
        start.current = e.isPrimary ? e.clientX : null;
      }}
      onPointerMove={drag}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <div ref={slide} className="box-slide">
        <SheetImage
          missing={picture.missing}
          src={picture.src}
          alt={picture.alt}
          fill
          sizes="100vw"
          draggable={false}
        />
      </div>
    </div>
  );
}
