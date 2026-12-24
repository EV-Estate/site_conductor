"use client";

import { useT } from "@evinvest/i18n/react";
import { animate, stagger } from "motion";
import { useEffect, useRef, type FC } from "react";

import { DUR, EASE } from "@/shared/ui/motion";

import type { SheetItem } from "../../../scene/model";
import { elevationPaths, WIDTH } from "./elevation-paths";

/** Front elevation from the same floor plans that the drawing uses. */
export const Elevation: FC<{ item: SheetItem }> = ({ item }) => {
  const t = useT();
  const ref = useRef<SVGSVGElement>(null);
  const { boxes, rule, labels, ground } = elevationPaths(item);

  useEffect(() => {
    const paths = [...(ref.current?.querySelectorAll("path") ?? [])];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const drawing = animate(
      paths,
      { pathLength: [0, 1] },
      { duration: DUR.rule, delay: stagger(0.05), ease: EASE.survey }
    );
    return () => drawing.complete();
  }, []);

  return (
    <svg
      ref={ref}
      className="sv-elev"
      viewBox={`-4 0 ${WIDTH + 4} 154`}
      role="img"
      aria-label={t(
        "home.survey.card.elevation",
        "Front elevation of {name}, schematic",
        { name: item.name }
      )}
    >
      {boxes.map(box => (
        <g key={box.outline}>
          <path className="sv-solid" d={box.outline} />
          <path className="sv-thin" d={box.floors} />
        </g>
      ))}
      <path className="sv-rule" d={rule} />
      {labels.map(label => (
        <text
          key={label.text}
          className={label.top ? "sv-top" : undefined}
          x="14"
          y={label.y}
        >
          {label.text}
        </text>
      ))}
      <path d={ground} />
    </svg>
  );
};
