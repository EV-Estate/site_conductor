import type { BuildingShape, Point } from "@/entities/building";

const RISE_PER_FLOOR = 1.12;

export type ElevationPath = {
  d: string;
  cls: "body" | "win" | "slab" | "hatch" | "rule" | "ground";
  /** Set on parts that appear floor by floor. */
  floor?: number;
};

const round = (n: number) => Number(n.toFixed(1));
const extent = (poly: Point[]) => {
  const xs = poly.map(p => p[0]);
  return [Math.min(...xs), Math.max(...xs)] as const;
};

/**
 * Front elevation from the massing data. `scale` is the floor count to rule on
 * the left, or null for no floor scale; `zoned` leaves room for zone brackets.
 */
export function elevation(
  shape: BuildingShape,
  { scale, zoned }: { scale: number | null; zoned: boolean }
) {
  const parts = shape.parts
    .map(part => {
      const [ox, oz] = part.at ?? [0, 0];
      const [l, r] = extent(part.poly);
      const slab = part.slab && extent(part.slab);
      return {
        ...part,
        ox,
        l: l + ox,
        r: r + ox,
        s: slab && ([slab[0] + ox, slab[1] + ox] as const),
        z: oz + Math.max(...part.poly.map(p => p[1])),
      };
    })
    .sort((a, b) => a.z - b.z);
  const min = Math.min(...parts.map(p => p.s?.[0] ?? p.l));
  const max = Math.max(...parts.map(p => p.s?.[1] ?? p.r));
  const top = Math.max(...parts.map(p => p.to));
  const k = Math.min(548 / (top * RISE_PER_FLOOR), 300 / (max - min));
  const left = scale ? 58 : 16;
  const head = 18;
  const x = (v: number) => round(left + (v - min) * k);
  const y = (n: number) => round(head + (top - n) * RISE_PER_FLOOR * k);
  const width = round(left + (max - min) * k + (zoned ? 108 : 16));
  const height = round(head + top * RISE_PER_FLOOR * k + 26);
  const paths: ElevationPath[] = [];

  for (const p of parts) {
    paths.push({
      cls: "body",
      d: `M${x(p.l)} ${y(p.from)}V${y(p.to)}H${x(p.r)}V${y(p.from)}Z`,
    });
    if (p.poly.length <= 12) {
      const corners = [...new Set(p.poly.map(q => q[0] + p.ox))].filter(
        v => v > p.l && v < p.r
      );
      if (corners.length)
        paths.push({
          cls: "slab",
          d: corners.map(v => `M${x(v)} ${y(p.from)}V${y(p.to)}`).join(""),
        });
    }
    for (let n = p.from; n < p.to; n++) {
      if (p.bay) {
        const count = Math.max(2, Math.round((p.r - p.l) / p.bay));
        const bay = (p.r - p.l) / count;
        const w = round(bay * k * 0.56);
        const h = round(RISE_PER_FLOOR * k * 0.46);
        const sill = round(y(n + 1) + RISE_PER_FLOOR * k * 0.3);
        const d = Array.from(
          { length: count },
          (_, i) => `M${x(p.l + bay * (i + 0.22))} ${sill}h${w}v${h}h-${w}z`
        );
        paths.push({ cls: "win", floor: n, d: d.join("") });
      }
      if (p.s && n > p.from)
        paths.push({
          cls: "slab",
          floor: n,
          d: `M${x(p.s[0])} ${y(n)}H${x(p.s[1])}`,
        });
    }
  }

  const ground = y(0);
  const from = scale ? 40 : 0;
  paths.push({ cls: "ground", d: `M${from} ${ground}H${width}` });
  let hatch = "";
  for (let h = from + 6; h < width - 4; h += 9)
    hatch += `M${h} ${ground + 1}l-6 9`;
  paths.push({ cls: "hatch", d: hatch });

  const labels: { n: number; y: number }[] = [];
  if (scale) {
    let ticks = `M34 ${ground}V${y(scale)}`;
    for (let n = 0; n <= scale; n++) {
      const big = n % 10 === 0 || n === scale;
      ticks += `M${big ? 28 : 31} ${y(n)}H${big ? 40 : 37}`;
      if (big && n && (n === scale || scale - n > 2))
        labels.push({ n, y: y(n) + 4 });
    }
    paths.push({ cls: "rule", d: ticks });
  }

  return { width, height, paths, labels, y, zoneX: width - 94 };
}
