/** A ground-plane point, [x, z]. */
export type Point = [number, number];

export type ShapePart = {
  poly: Point[];
  /** Floor slab outline, where it overhangs the walls. */
  slab?: Point[];
  from: number;
  to: number;
  /** Offset from the building's own centre. */
  at?: Point;
  /** Window spacing; 0 draws a blank band. */
  bay: number;
};

export const rect = (w: number, d: number): Point[] => [
  [-w / 2, -d / 2],
  [w / 2, -d / 2],
  [w / 2, d / 2],
  [-w / 2, d / 2],
];

/** A rectangle with rounded corners; `wave` ripples the outline (balcony edges). */
export function rounded(
  w: number,
  d: number,
  r: number,
  seg = 5,
  wave = 0
): Point[] {
  const corners = [
    [w / 2 - r, -d / 2 + r, -90],
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, 90],
    [-w / 2 + r, -d / 2 + r, 180],
  ] as const;
  const out = corners.flatMap(([cx, cz, a0]) =>
    Array.from({ length: seg + 1 }, (_, i): Point => {
      const a = ((a0 + (90 * i) / seg) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    })
  );
  if (!wave) return out;
  return out.flatMap(([px, pz], i) => {
    const [qx, qz] = out[(i + 1) % out.length]!; // the index is taken modulo the length
    const n = Math.max(1, Math.round(Math.hypot(qx - px, qz - pz) / 0.7));
    return Array.from({ length: n }, (_, k): Point => {
      const x = px + ((qx - px) * k) / n;
      const z = pz + ((qz - pz) * k) / n;
      const m = 1 + wave * Math.sin(Math.atan2(z, x) * 5 + 0.6);
      return [x * m, z * m];
    });
  });
}

export const vShape: Point[] = [
  [-11, -3],
  [-7, -6],
  [0, -1],
  [7, -6],
  [11, -3],
  [5, 5],
  [-5, 5],
];
export const hShape: Point[] = [
  [-8, -6],
  [-3, -6],
  [-3, -3.6],
  [3, -3.6],
  [3, -6],
  [8, -6],
  [8, 6],
  [3, 6],
  [3, 3.6],
  [-3, 3.6],
  [-3, 6],
  [-8, 6],
];
