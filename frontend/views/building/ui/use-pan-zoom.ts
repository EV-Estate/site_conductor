"use client";

import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { DUR, EASE } from "@/shared/ui/motion";

import { bindGestures } from "../lib/pan-gestures";
import { createPanZoom, type PanZoom } from "../lib/pan-zoom";

export const MAX_ZOOM = 5;
export const STEP = 1.6;

export function usePanZoom({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const desk = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const controller = useRef<PanZoom | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const box = desk.current;
    const picture = image.current;
    if (!box || !picture) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let run: { stop: () => void } | undefined;
    const view = createPanZoom({
      box,
      size: { width, height },
      max: MAX_ZOOM,
      onScale: setScale,
      paint: (from, to, glide) => {
        run?.stop();
        const draw = (t: number) => {
          const at = (a: number, b: number) => a + (b - a) * t;
          picture.style.transform = `translate(${at(from.x, to.x)}px, ${at(from.y, to.y)}px) scale(${at(from.k, to.k)})`;
        };
        if (glide && !calm.matches)
          run = animate(0, 1, {
            duration: DUR.base,
            ease: EASE.survey,
            onUpdate: draw,
          });
        else draw(1);
      },
    });
    controller.current = view;
    const unbind = bindGestures(box, view, STEP);
    const observer = new ResizeObserver(view.fit);
    observer.observe(box);
    return () => {
      run?.stop();
      observer.disconnect();
      unbind();
    };
  }, [width, height]);

  return {
    desk,
    image,
    scale,
    zoom: (factor: number) => controller.current?.zoom(factor),
    reset: () => controller.current?.reset(),
  };
}
