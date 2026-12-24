"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, type PointerEvent } from "react";

import { DUR, EASE } from "@/shared/ui/motion";

import type { BoxPicture } from "./box";
import { SheetImage } from "./sheet-image";

/** How far a finger travels, in pixels, before it turns the picture. */
const SWIPE = 48;

export function BoxView({
  picture,
  from,
  onStep,
  origin,
}: {
  picture: BoxPicture;
  /** The side the picture arrives from; 0 for no travel. */
  from: number;
  onStep?: (by: 1 | -1) => void;
  /** Where the opening picture flies from. */
  origin?: DOMRect;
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

  useLayoutEffect(() => {
    const node = slide.current;
    if (!node || from || !origin || calm) return;
    const view = node.getBoundingClientRect();
    // The picture is contained: its drawn width follows the tighter side.
    const drawn = Math.min(
      view.width,
      (view.height * origin.width) / origin.height
    );
    if (!drawn) return;
    const run = animate(
      node,
      {
        x: [origin.x + origin.width / 2 - view.x - view.width / 2, 0],
        y: [origin.y + origin.height / 2 - view.y - view.height / 2, 0],
        scale: [origin.width / drawn, 1],
      },
      { duration: 0.6, ease: EASE.survey }
    );
    return () => run.complete();
  }, [from, origin, calm]);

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
