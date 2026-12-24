import type { CSSProperties } from "react";

import type { BuildingShape } from "@/entities/building";

import type { Zone } from "../model/content";
import { elevation } from "../lib/elevation";

export type ZoneLabel = Zone & { range: string };

/** A drawing without a `label` is decoration: no floor scale, no zones. */
export function Elevation({
  shape,
  label,
  floors = null,
  zones = [],
}: {
  shape: BuildingShape;
  label?: string;
  floors?: number | null;
  zones?: ZoneLabel[];
}) {
  const e = elevation(shape, {
    scale: label ? floors : null,
    zoned: zones.length > 0,
  });
  const svg = (
    <svg
      className="ink"
      data-scale
      viewBox={`0 0 ${e.width} ${e.height}`}
      width={e.width}
      height={e.height}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    >
      {e.paths.map((p, i) => (
        <path key={i} className={p.cls} d={p.d} data-floor={p.floor} />
      ))}
      {e.labels.length > 0 && (
        <g className="scale">
          {e.labels.map(l => (
            <text key={l.n} x={22} y={l.y} textAnchor="end">
              {l.n}
            </text>
          ))}
        </g>
      )}
      {zones.map(zone => {
        const bottom = e.y(zone.from - 1) - 3;
        const top = e.y(zone.to) + 3;
        const mid = (bottom + top) / 2;
        return (
          <g key={zone.name} className="zone">
            <path
              d={`M${e.zoneX} ${top}h6V${bottom}h-6M${e.zoneX + 6} ${mid}h7`}
            />
            <text x={e.zoneX + 18} y={mid - 4}>
              {zone.name}
            </text>
            <text x={e.zoneX + 18} y={mid + 16}>
              {zone.range}
            </text>
          </g>
        );
      })}
    </svg>
  );
  if (!label) return svg;
  const box = { "--w": e.width, "--r": e.width / e.height } as CSSProperties;
  return (
    <div className="elev" style={box}>
      {svg}
    </div>
  );
}
