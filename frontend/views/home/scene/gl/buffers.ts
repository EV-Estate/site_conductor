// The two buffers the site is baked into: solids (fill, outline) and pen strokes
// (every line on the sheet). slot: 0-6 buildings, 7 surroundings, 8 level ruler.
// level: the floor at which a piece appears.
import type { Point } from "@/entities/building";

export const RULER = 8;
export const CONTEXT = 7;

export type Cell = [number, number, number];

export class Solids {
  pos: number[] = [];
  nor: number[] = [];
  out: number[] = [];
  uvb: number[] = [];
  tag: number[] = [];
  cell: number[] = [];
  fill: number[] = [];
  edge: number[] = [];
  n = 0;
  vert(
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    ox: number,
    oy: number,
    oz: number,
    u: number,
    v: number,
    bay: number,
    slot: number,
    level: number,
    kind: number,
    cell?: Cell
  ) {
    this.pos.push(x, y, z);
    this.nor.push(nx, ny, nz);
    this.out.push(ox, oy, oz);
    this.uvb.push(u, v, bay);
    this.tag.push(slot, level, kind);
    this.cell.push(...(cell ?? [0, 0, 0]));
    return this.n++;
  }
}

/** at/len place a stroke on the plot-in timeline, 0 to 1. */
export type Pen = {
  slot?: number;
  level?: number;
  width?: number;
  ink?: number;
  at?: number;
  len?: number;
  accent?: number;
  kind?: number;
  cell?: Cell;
};

export class Strokes {
  a: number[] = [];
  b: number[] = [];
  k: number[] = [];
  p: number[] = [];
  c: number[] = [];
  n = 0;
  add(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    o: Pen
  ) {
    this.a.push(ax, ay, az);
    this.b.push(bx, by, bz);
    this.k.push(o.slot ?? CONTEXT, o.level ?? -1, o.width ?? 0.8, o.ink ?? 1);
    this.p.push(o.at ?? 0, o.len ?? 0.2, o.accent ?? 0, o.kind ?? 0);
    this.c.push(...(o.cell ?? [0, 0, 0]));
    this.n++;
  }
}

type Vertex = number[];

const hull = (pts: Vertex[]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Vertex[]) => {
    const h: Vertex[] = [];
    for (const q of list) {
      while (h.length > 1) {
        const a = h[h.length - 2],
          b = h[h.length - 1];
        if (
          (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >
          1e-9
        )
          break;
        h.pop();
      }
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half(p.reverse())];
};

/** Ground shadows: far vertices slide along the sun direction with the height of the building. */
export class Shadows {
  pos: number[] = [];
  far: number[] = [];
  idx: number[] = [];
  constructor(private dir: [number, number]) {}
  add(poly: Point[], ox: number, oz: number, slot: number, max: number) {
    const K = 1000,
      [dx, dz] = this.dir,
      near = poly.map(([x, z]) => [x + ox, z + oz, 0]);
    const h = hull([
        ...near,
        ...near.map(([x, z]) => [x + dx * K, z + dz * K, 1]),
      ]),
      s = this.pos.length / 3;
    h.forEach(([x, z, f], i) => {
      this.pos.push(x - f * dx * K, 0.02, z - f * dz * K);
      this.far.push(f, slot, max);
      if (i > 1) this.idx.push(s, s + i - 1, s + i);
    });
  }
}
