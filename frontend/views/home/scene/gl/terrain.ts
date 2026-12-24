// The fixed ground of the sheet: sea, roads, sand and hill contours.
import { CONTEXT, type Cell, type Solids, type Strokes } from "./buffers";

// Marks for the stroke shader: these lines breathe.
const CONTOUR: Cell = [0, 0, 1];
const SEA: Cell = [0, 0, 2];

const smooth = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const HILLS = [
  [84, -80, 17, 22],
  [118, -92, 24, 36],
  [166, -78, 22, 28],
  [50, -112, 22, 24],
  [205, -96, 24, 30],
];
export const hillAt = (x: number, z: number) => {
  let h = 0;
  for (const [a, b, r, t] of HILLS)
    h += t * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * r * r));
  return h * (1 + 0.07 * Math.sin(x * 0.21 + z * 0.13)) * smooth(x, 26, 84) - 3;
};
const coast = (x: number) =>
  9 + 2.4 * Math.sin(x * 0.028 + 1) + 1.1 * Math.sin(x * 0.071);
export const sweep = (x: number) => Math.max(0, Math.min(0.5, (x + 70) / 420));

export function bakeTerrain(
  S: Solids,
  L: Strokes,
  rnd: () => number,
  lite: boolean
) {
  const X0 = -190,
    X1 = 320;
  /* sea: water-lining, one stroke weight, fading with the distance from the shore */
  for (let k = 0; k < 20; k++) {
    const off = 1.7 * Math.pow(k, 1.25),
      ink = k ? 0.6 * Math.pow(0.88, k) + 0.07 : 0.95,
      flat = Math.exp(-k * 0.07),
      z = (x: number) => 9 + off + (coast(x) - 9) * flat;
    for (let x = X0; x < X1; x += 5)
      L.add(x, 0, z(x), x + 5, 0, z(x + 5), {
        width: k ? 0.8 : 1.3,
        ink,
        accent: 1,
        at: sweep(x) + k * 0.008,
        len: 0.06,
        cell: SEA,
      });
  }
  const long = (z: number, o: { width: number; ink: number }) => {
    for (let x = X0; x < X1; x += 30)
      L.add(x, 0, z, x + 30, 0, z, { ...o, at: sweep(x), len: 0.08 });
  };
  long(3.4, { width: 0.8, ink: 0.5 });
  long(0, { width: 0.8, ink: 0.5 });
  long(-3, { width: 0.8, ink: 0.5 });
  for (let x = X0; x < X1; x += 6)
    L.add(x, 0, -1.5, x + 2.4, 0, -1.5, {
      width: 0.7,
      ink: 0.4,
      at: sweep(x),
      len: 0.05,
    });
  for (let x = -154; x < X1; x += 21)
    L.add(x, 0, -3, x, 0, -62, {
      width: 0.6,
      ink: 0.2,
      at: sweep(x),
      len: 0.15,
    });
  for (const z of [-32, -62]) long(z, { width: 0.6, ink: 0.2 });
  for (let i = 0; i < (lite ? 260 : 900); i++) {
    const x = -120 + rnd() * 330,
      z = 4 + Math.pow(rnd(), 1.5) * (coast(x) - 5);
    L.add(x, 0, z, x + 0.22, 0, z, {
      width: 1.1,
      ink: 0.42,
      at: 0.3 + sweep(x),
      len: 0.01,
    });
  }

  /* hills: contours by marching triangles over the same mesh that hides what is behind it */
  const D = 2.5,
    hx = 15,
    hz = -170,
    nx = 98,
    nz = 48,
    yAt: number[] = [],
    base = S.n;
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = hx + i * D,
        z = hz + j * D,
        y = Math.max(-0.6, hillAt(x, z));
      yAt.push(y);
      S.vert(x, y - 0.12, z, 0, 0, 0, 0, 1, 0, 0, 0, 0, CONTEXT, -1, 3);
    }
  const P = new Float64Array(9),
    cut = new Float64Array(4);
  const contour = () => {
    const lo = Math.min(P[1], P[4], P[7]),
      hi = Math.max(P[1], P[4], P[7]);
    for (let h = 1; h < 46; h += 1.8) {
      if (h <= lo || h > hi) continue;
      let n = 0;
      for (let e = 0; e < 3; e++) {
        const a = e * 3,
          b = ((e + 1) % 3) * 3;
        if (P[a + 1] < h !== P[b + 1] < h) {
          const t = (h - P[a + 1]) / (P[b + 1] - P[a + 1]);
          cut[n++] = P[a] + (P[b] - P[a]) * t;
          cut[n++] = P[a + 2] + (P[b + 2] - P[a + 2]) * t;
        }
      }
      const bold = Math.round((h - 1) / 1.8) % 5 === 0;
      if (n === 4)
        L.add(cut[0], h, cut[1], cut[2], h, cut[3], {
          width: bold ? 1 : 0.7,
          ink: bold ? 0.5 : 0.28,
          at: 0.15 + h * 0.012,
          len: 0.1,
          cell: CONTOUR,
        });
    }
  };
  const put = (o: number, i: number, j: number) => {
    P[o] = hx + i * D;
    P[o + 1] = yAt[j * (nx + 1) + i];
    P[o + 2] = hz + j * D;
  };
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = base + j * (nx + 1) + i,
        c = a + nx + 1;
      if (
        Math.max(
          yAt[a - base],
          yAt[a + 1 - base],
          yAt[c - base],
          yAt[c + 1 - base]
        ) < -0.5
      )
        continue;
      S.fill.push(a, c, a + 1, a + 1, c, c + 1);
      put(0, i, j);
      put(3, i, j + 1);
      put(6, i + 1, j);
      contour();
      put(0, i + 1, j);
      put(3, i, j + 1);
      put(6, i + 1, j + 1);
      contour();
    }
}
