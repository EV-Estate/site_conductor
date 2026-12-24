import type { Point } from "@/entities/building";

import { CONTEXT, type Cell, type Solids, type Strokes } from "./buffers";

export const rect = (w: number, d: number): Point[] => [
  [-w / 2, -d / 2],
  [w / 2, -d / 2],
  [w / 2, d / 2],
  [-w / 2, d / 2],
];

export const plotAt = (slot: number, level: number) =>
  0.2 + slot * 0.035 + level * 0.0085;

const cache = new Map<Point[], ReturnType<typeof outlineOf>>();
function analyse(poly: Point[], bay: number) {
  const hit = cache.get(poly);
  if (hit && hit.bay === bay) return hit;
  const res = outlineOf(poly, bay);
  cache.set(poly, res);
  return res;
}

function outlineOf(poly: Point[], bay: number) {
  let area = 0;
  poly.forEach(([x, z], i) => {
    const [x2, z2] = poly[(i + 1) % poly.length];
    area += x * z2 - x2 * z;
  });
  const P = area > 0 ? poly : [...poly].reverse(),
    N = P.length,
    nrm: Point[] = [],
    len: number[] = [];
  for (let i = 0; i < N; i++) {
    const a = P[i],
      b = P[(i + 1) % N],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz);
    nrm.push([dz / l, -dx / l]);
    len.push(l);
  }
  const sharp = P.map((_, i) => {
    const a = nrm[(i + N - 1) % N],
      b = nrm[i];
    return a[0] * b[0] + a[1] * b[1] < 0.8;
  });
  const out = P.map((_, i) => {
    const a = nrm[(i + N - 1) % N],
      b = nrm[i],
      x = a[0] + b[0],
      z = a[1] + b[1],
      l = Math.hypot(x, z) || 1;
    return [x / l, z / l];
  });
  // Bays are fitted to each run between sharp corners, so a window never splits at an edge.
  const start = Math.max(0, sharp.indexOf(true)),
    along: number[] = [],
    bays: number[] = [];
  for (let k = 0; k < N; ) {
    let j = k,
      total = 0;
    do {
      total += len[(start + j) % N];
      j++;
    } while (j < N && !sharp[(start + j) % N]);
    let acc = 0;
    for (let m = k; m < j; m++) {
      const i = (start + m) % N;
      along[i] = acc;
      acc += len[i];
      bays[i] = bay ? total / Math.max(1, Math.round(total / bay)) : 0;
    }
    k = j;
  }
  return { bay, P, N, nrm, len, sharp, out, along, bays, tris: ear(P) };
}

// Small ear clipper for counter-clockwise plans: keeps three's shape code out of the bundle.
function ear(P: Point[]) {
  const idx = P.map((_, i) => i),
    out: number[][] = [];
  const cr = (a: number, b: number, c: number) =>
    (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) -
    (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
  let guard = 9999;
  while (idx.length > 3 && guard--)
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length],
        b = idx[i],
        c = idx[(i + 1) % idx.length];
      if (cr(a, b, c) <= 1e-9) continue;
      if (
        idx.some(
          p =>
            p !== a &&
            p !== b &&
            p !== c &&
            cr(a, b, p) >= 0 &&
            cr(b, c, p) >= 0 &&
            cr(c, a, p) >= 0
        )
      )
        continue;
      out.push([a, b, c]);
      idx.splice(i, 1);
      break;
    }
  out.push([idx[0], idx[1], idx[2]]);
  return out;
}

/** One storey, slab or box: a plan polygon at (ox, y0, oz) with height h. */
type Prism = {
  slot: number;
  level: number;
  ox?: number;
  oz?: number;
  y?: number;
  h?: number;
  bay?: number;
  kind?: number;
  cell?: Cell;
  flip?: number;
  width?: number;
  ink?: number;
  foot?: boolean;
  top?: boolean;
  storeys?: number;
  at?: number;
};

export function prism(
  S: Solids,
  L: Strokes,
  poly: Point[],
  {
    ox = 0,
    oz = 0,
    y = 0,
    h = 1,
    bay = 0,
    slot,
    level,
    kind = 0,
    cell,
    flip = 1,
    width = 0.8,
    ink = 0.8,
    foot = false,
    top = true,
    storeys = 1,
    at,
  }: Prism
) {
  const g = analyse(poly, bay),
    { P, N } = g,
    t0 = at ?? plotAt(slot, Math.max(0, level));
  const X = (i: number) => ox + P[i][0] * flip,
    Z = (i: number) => oz + P[i][1] * flip;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N,
      nx = g.nrm[i][0] * flip,
      nz = g.nrm[i][1] * flip,
      u0 = g.along[i],
      u1 = u0 + g.len[i],
      b = g.bays[i];
    const v = (k: number, yy: number, u: number, w: number) =>
      S.vert(
        X(k),
        y + yy * h,
        Z(k),
        nx,
        0,
        nz,
        g.out[k][0] * flip,
        yy ? 0.7 : -0.7,
        g.out[k][1] * flip,
        u,
        w,
        b,
        slot,
        level,
        kind,
        cell
      );
    const a0 = v(i, 0, u0, 0),
      b0 = v(j, 0, u1, 0),
      b1 = v(j, 1, u1, storeys),
      a1 = v(i, 1, u0, storeys);
    S.fill.push(a0, a1, b1, a0, b1, b0);
    S.edge.push(a0, a1, b1, a0, b1, b0);
    const o = {
      slot,
      level,
      kind,
      cell,
      width,
      ink,
      at: t0 + (i / N) * 0.14,
      len: 0.14 / N,
    };
    if (top) L.add(X(i), y + h, Z(i), X(j), y + h, Z(j), o);
    if (foot) L.add(X(i), y, Z(i), X(j), y, Z(j), o);
    if (g.sharp[i])
      L.add(X(i), y, Z(i), X(i), y + (top ? h : h * 0.75), Z(i), {
        ...o,
        len: 0.06,
      });
  }
  for (const yy of [0, 1]) {
    const s = S.n,
      ny = yy ? 1 : -1;
    for (let i = 0; i < N; i++)
      S.vert(
        X(i),
        y + yy * h,
        Z(i),
        0,
        ny,
        0,
        g.out[i][0] * flip,
        yy ? 0.7 : -0.7,
        g.out[i][1] * flip,
        0,
        0,
        0,
        slot,
        level,
        kind,
        cell
      );
    for (const [a, b, c] of g.tris) {
      const tri = yy ? [s + a, s + c, s + b] : [s + a, s + b, s + c];
      S.edge.push(...tri);
      if (yy) S.fill.push(...tri);
    }
  }
}

/** Small house with eaves: ridge along x, or along z when turned. */
type House = {
  x: number;
  z: number;
  w: number;
  d: number;
  wall: number;
  roof: number;
  turned: boolean;
  at: number;
};

export function house(
  S: Solids,
  L: Strokes,
  { x, z, w, d, wall, roof, turned, at }: House
) {
  const o = { width: 0.75, ink: 0.9, at, len: 0.15, slot: CONTEXT },
    r = (px: number, pz: number): Point =>
      turned ? [x + pz, z - px] : [x + px, z + pz];
  const box = [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ].map(([a, b]): Point => {
    const q = r(a, b);
    return [q[0] - x, q[1] - z];
  });
  prism(S, L, box, {
    ox: x,
    oz: z,
    h: wall,
    bay: 1.05,
    slot: CONTEXT,
    level: -1,
    width: 0.75,
    ink: 0.9,
    at,
    top: false,
  }); // the eaves draw this edge
  const e = 0.28,
    W = w / 2 + e,
    D = d / 2 + e,
    y0 = wall - 0.05,
    y1 = wall + roof;
  const V: Record<string, [number, number, number]> = {
    e: [-W, y0, D],
    f: [W, y0, D],
    g: [W, y0, -D],
    k: [-W, y0, -D],
    r: [-W, y1, 0],
    s: [W, y1, 0],
  };
  const pt = (c: string): [number, number, number] => {
    const v = V[c],
      q = r(v[0], v[2]);
    return [q[0], v[1], q[1]];
  };
  for (const f of ["efsr", "gkrs", "fgs", "ker", "ekgf"]) {
    const p = [...f].map(pt),
      ux = p[1][0] - p[0][0],
      uy = p[1][1] - p[0][1],
      uz = p[1][2] - p[0][2],
      vx = p[2][0] - p[0][0],
      vy = p[2][1] - p[0][1],
      vz = p[2][2] - p[0][2];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    nx /= l;
    ny /= l;
    nz /= l;
    const s = S.n;
    for (const q of p) {
      const ox = q[0] - x,
        oy = q[1] - (y0 + y1) / 2,
        oz = q[2] - z,
        m = Math.hypot(ox, oy, oz);
      S.vert(
        q[0],
        q[1],
        q[2],
        nx,
        ny,
        nz,
        ox / m,
        oy / m,
        oz / m,
        0,
        0,
        0,
        CONTEXT,
        -1,
        0
      );
    }
    for (let i = 1; i < p.length - 1; i++) {
      S.edge.push(s, s + i, s + i + 1);
      if (f !== "ekgf") S.fill.push(s, s + i, s + i + 1);
    }
  }
  for (const [a, b] of ["ef", "gk", "rs", "er", "kr", "fs", "gs"]) {
    const p = pt(a),
      q = pt(b);
    L.add(...p, ...q, o);
  }
}
