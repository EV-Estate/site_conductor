// The write end of the moving-lines buffers.
import { CONTEXT } from "./buffers";

const MAX = 1200;

/** Camera right vector, px per unit, screen height of a vertical unit. */
export type View = { rx: number; rz: number; ppu: number; uy: number };
export type CranePose = { ink: number; h: number; dir: number; sky: boolean };

export function makeSegments() {
  const a = new Float32Array(MAX * 3),
    b = new Float32Array(MAX * 3),
    k = new Float32Array(MAX * 4),
    p = new Float32Array(MAX * 4),
    c = new Float32Array(MAX * 3);
  for (let i = 0; i < MAX; i++) {
    k[i * 4] = CONTEXT;
    k[i * 4 + 1] = -1;
    k[i * 4 + 2] = 0.8;
    p[i * 4 + 1] = 0.01;
  }
  let n = 0,
    tone = 1;
  let view: View = { rx: 1, rz: 0, ppu: 1, uy: 1 };
  const seg = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    ink: number,
    width = 0.8,
    accent = 0
  ) => {
    ink *= tone;
    if (ink < 0.012 || n === MAX) return;
    const i = n * 3,
      j = n * 4;
    a[i] = ax;
    a[i + 1] = ay;
    a[i + 2] = az;
    b[i] = bx;
    b[i + 1] = by;
    b[i + 2] = bz;
    k[j + 2] = width;
    k[j + 3] = ink;
    p[j + 2] = accent;
    n++;
  };
  // Paper under the linework, so the hills do not show through it. Width is in units.
  const back = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    w: number,
    ink: number
  ) => seg(ax, ay, az, bx, by, bz, ink * 3, w * view.ppu, -1);
  return {
    buffers: { a, b, k, p, c },
    seg,
    back,
    view: () => view,
    count: () => n,
    begin(camera: View, ink: number) {
      view = camera;
      tone = ink;
      n = 0;
    },
  };
}
export type Segments = ReturnType<typeof makeSegments>;
