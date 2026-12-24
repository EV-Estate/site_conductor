import { ease } from "./math";
import type { Segments } from "./segments";

export const JIB = 15;
export const COUNTER = 4.8;
export const HEAD = 2.7;

export function makeCrane(pen: Segments) {
  const { seg, back } = pen;
  /** Hammerhead tower crane. "ang" is the slew angle, "reach" and "drop" place the trolley and the hook. */
  return function crane(
    x: number,
    z: number,
    h: number,
    ang: number,
    reach: number,
    drop: number,
    ink: number,
    ties: number[]
  ) {
    const { rx, rz, ppu, uy } = pen.view(),
      W = 0.4,
      BAY = 1.05,
      EDGE = 1,
      HATCH = 0.6;
    const fine = ink * ease((BAY * uy * ppu - 6) / 5),
      mid = ink * ease((ppu - 6) / 4); // bracing goes out before it can shimmer
    const ca = Math.cos(ang),
      sa = -Math.sin(ang),
      top = h - 0.7,
      near = (sx: number, sz: number) => sz * rx - sx * rz > 0;

    const F = 1.5;
    back(
      x - F * 0.9 * rx,
      0.25,
      z - F * 0.9 * rz,
      x + F * 0.9 * rx,
      0.25,
      z + F * 0.9 * rz,
      1.2,
      ink
    );
    for (let i = 0; i < 4; i++) {
      const nx = i === 0 ? 1 : i === 1 ? -1 : 0,
        nz = i === 2 ? 1 : i === 3 ? -1 : 0,
        a0 = x + (nx - nz) * F,
        a2 = z + (nz - nx) * F,
        b0 = x + (nx + nz) * F,
        b2 = z + (nz + nx) * F;
      seg(a0, 0.5, a2, b0, 0.5, b2, ink * 0.9, 0.9);
      if (near(nx, nz)) {
        seg(a0, 0, a2, b0, 0, b2, ink * 0.9, 0.9);
        seg(a0, 0, a2, a0, 0.5, a2, ink * 0.9, 0.9);
        seg(b0, 0, b2, b0, 0.5, b2, ink * 0.9, 0.9);
      }
    }

    back(x, 0.5, z, x, top, z, 2 * W * (Math.abs(rx) + Math.abs(rz)), ink);
    for (let i = 0; i < 4; i++) {
      const sx = i & 1 ? 1 : -1,
        sz = i & 2 ? 1 : -1,
        side = sx * rx * (sz * rz) > 0;
      if (side || near(sx, sz))
        seg(
          x + sx * W,
          0.5,
          z + sz * W,
          x + sx * W,
          top,
          z + sz * W,
          side ? ink : mid * 0.8,
          side ? EDGE : HATCH
        );
    }
    const bays = Math.round((top - 0.5) / BAY),
      step = (top - 0.5) / bays;
    if (fine > 0.02)
      for (let i = 0; i < 4; i++) {
        const nx = i === 0 ? 1 : i === 1 ? -1 : 0,
          nz = i === 2 ? 1 : i === 3 ? -1 : 0;
        if (!near(nx, nz)) continue;
        const tx = nz * W,
          tz = nx * W,
          cx = x + nx * W,
          cz = z + nz * W,
          broad = Math.abs(tx * rx + tz * rz) * ppu > 2.6;
        for (let q = 0; q < bays; q++) {
          const y0 = 0.5 + q * step,
            y1 = y0 + step;
          seg(cx - tx, y0, cz - tz, cx + tx, y1, cz + tz, fine * 0.5, HATCH);
          if (broad)
            seg(cx + tx, y0, cz + tz, cx - tx, y1, cz - tz, fine * 0.5, HATCH);
        }
      }
    for (const y of ties) {
      seg(x - W, y, z + W, x - W - 0.8, y, z + 4.2, ink * 0.8, 0.9);
      seg(x + W, y, z + W, x + W + 0.8, y, z + 4.2, ink * 0.8, 0.9);
      seg(x - W, y, z + W, x + W + 0.8, y, z + 4.2, ink * 0.6, HATCH);
    }

    const f = near(-sa, ca) ? 1 : -1,
      hx = -sa * f,
      hz = ca * f,
      L = JIB,
      K = COUNTER,
      D = 0.62,
      S = 0.26,
      apex = h + HEAD;
    const J = (
      r0: number,
      y0: number,
      s0: number,
      r1: number,
      y1: number,
      s1: number,
      i: number,
      w = EDGE
    ) =>
      seg(
        x + r0 * ca + s0 * hx,
        y0,
        z + r0 * sa + s0 * hz,
        x + r1 * ca + s1 * hx,
        y1,
        z + r1 * sa + s1 * hz,
        i,
        w
      );
    const B = (r0: number, y0: number, r1: number, y1: number, w: number) =>
      back(x + r0 * ca, y0, z + r0 * sa, x + r1 * ca, y1, z + r1 * sa, w, ink);
    B(0, top, 0, h, 1.1);
    J(-0.6, top, S, 0.6, top, S, ink, 1.4);
    J(-0.6, top + 0.3, S, 0.6, top + 0.3, S, ink, 0.9);
    J(-0.6, top, S, -0.6, h, S, ink, 0.9);
    J(0.6, top, S, 0.6, h, S, ink, 0.9);

    B(0.6, h + D * 0.45, L - 0.4, h + D * 0.3, D * 0.95);
    J(-0.6, h, S, L, h, S, ink);
    J(0.4, h, -S, L, h, -S, mid * 0.5, HATCH);
    J(0.4, h + D, 0, L - 0.9, h + D, 0, ink);
    J(L - 0.9, h + D, 0, L, h, S, ink);
    const n0 = 16,
      dr = (L - 1.3) / n0;
    if (mid > 0.02)
      for (let q = 0; q < n0; q++) {
        const r = 0.4 + q * dr;
        J(r, h, S, r + dr / 2, h + D, 0, mid * 0.6, HATCH);
        J(r + dr / 2, h + D, 0, r + dr, h, S, mid * 0.6, HATCH);
      }

    B(-0.5, h + 0.12, -K, h + 0.12, 0.34);
    J(-0.4, h, S, -K, h, S, ink);
    J(-0.4, h + 0.3, S, -K, h + 0.3, S, ink * 0.8, HATCH);
    J(-K, h, S, -K, h + 0.3, S, ink);
    B(-K + 0.65, h - 1.1, -K + 0.65, h + 0.25, 1.1);
    for (let q = 0; q < 4; q++) {
      const r = -K + 0.1 + q * 0.37,
        rim = q % 3 === 0;
      J(
        r,
        h + 0.3,
        S,
        r,
        h - 1.1,
        S,
        rim ? ink : mid * 0.7,
        rim ? EDGE : HATCH
      );
    }
    J(-K + 0.1, h - 1.1, S, -K + 1.21, h - 1.1, S, ink);
    J(-2.3, h + 0.3, 0, -2.3, h + 0.8, 0, ink * 0.8, 0.8);
    J(-1.5, h + 0.3, 0, -1.5, h + 0.8, 0, ink * 0.8, 0.8);
    J(-2.3, h + 0.8, 0, -1.5, h + 0.8, 0, ink * 0.8, 0.8);

    J(-0.5, h + 0.1, 0, 0, apex, 0, ink);
    J(0.5, h + 0.1, 0, 0, apex, 0, ink);
    for (const k of [0.3, 0.55])
      J(
        -0.5 * (1 - k),
        h + k * HEAD,
        0,
        0.5 * (1 - k),
        h + k * HEAD,
        0,
        mid * 0.7,
        HATCH
      );
    J(0, apex, 0, L * 0.4, h + D, 0, ink * 0.8, 0.7);
    J(0, apex, 0, L * 0.76, h + D, 0, ink * 0.8, 0.7);
    J(0, apex, 0, -K + 0.4, h + 0.3, 0, ink * 0.8, 0.7);

    B(1.05, h - 0.95, 1.05, h - 0.12, 0.8);
    J(0.65, h - 0.95, S, 0.65, h - 0.1, S, ink, 0.9);
    J(0.65, h - 0.95, S, 1.3, h - 0.95, S, ink, 0.9);
    J(1.3, h - 0.95, S, 1.5, h - 0.5, S, ink, 0.9);
    J(1.5, h - 0.5, S, 1.5, h - 0.1, S, ink, 0.9);
    J(0.95, h - 0.5, S, 1.5, h - 0.5, S, mid * 0.7, HATCH);
    J(0.95, h - 0.5, S, 0.95, h - 0.1, S, mid * 0.7, HATCH);

    const y = h - drop,
      X = x + reach * ca,
      Z = z + reach * sa,
      H = (
        r0: number,
        y0: number,
        r1: number,
        y1: number,
        i: number,
        w: number
      ) =>
        seg(X + r0 * rx, y0, Z + r0 * rz, X + r1 * rx, y1, Z + r1 * rz, i, w);
    J(reach - 0.4, h - 0.12, S, reach + 0.4, h - 0.12, S, ink, 1.8);
    H(0, h - 0.15, 0, y + 0.3, ink * 0.8, 0.7);
    H(0, y + 0.35, 0, y, ink, 2.2);
    H(0, y, -0.8, y - 0.75, ink * 0.7, HATCH);
    H(0, y, 0.8, y - 0.75, ink * 0.7, HATCH);
    back(
      X - 0.95 * rx,
      y - 0.95,
      Z - 0.95 * rz,
      X + 0.95 * rx,
      y - 0.95,
      Z + 0.95 * rz,
      0.4,
      ink
    );
    for (let q = 0; q < 3; q++)
      H(
        -1,
        y - 0.75 - q * 0.2,
        1,
        y - 0.75 - q * 0.2,
        q === 1 ? mid * 0.6 : ink,
        q === 1 ? HATCH : 0.9
      );
    H(-1, y - 0.75, -1, y - 1.15, ink, 0.9);
    H(1, y - 0.75, 1, y - 1.15, ink, 0.9);
  };
}
