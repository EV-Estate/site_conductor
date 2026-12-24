// Building work around the towers: cranes, survey marks, dimension lines, a block
// in pencil and ink, a plotter pen, a boat. One instanced stroke mesh whose
// buffers are allocated once and rewritten in place.
import type { SheetItem } from "../model";

import { makeCrane } from "./crane";
import { clamp, ease } from "./math";
import { makeSegments, type CranePose, type View } from "./segments";

const TAU = Math.PI * 2;
/** Ground kept free of houses: x, z, radius. */
export const SITES: [number, number, number][] = [
  [22, -26, 5],
  [62, -41, 11],
  [93, -27, 5],
];
/** One tower crane at each building under construction. "tall" serves the finished building, "low" the bare podium. */
export const CRANES = [
  { slot: 1, x: 22, z: -26, tall: 47, low: 26 },
  { slot: 3, x: 93, z: -27, tall: 55, low: 26 },
];
export type CraneSite = (typeof CRANES)[number];
const CROSSES = [
  [-22, -32],
  [-1, -32],
  [41, -32],
  [83, -32],
  [20, -62],
  [62, -62],
  [-43, -32],
  [125, -32],
  [146, -32],
  [-22, -3],
  [41, -3],
  [83, -3],
  [125, -3],
  [167, -32],
];

export function makeLife(items: SheetItem[], cranes: CraneSite[]) {
  const pen = makeSegments();
  const { seg } = pen;
  const crane = makeCrane(pen);
  const wave = (T: number, period: number, phase: number) =>
    0.5 + 0.5 * Math.sin(TAU * (T / period + phase));
  const turnOf = (T: number, period: number, phase: number) => {
    const u = T / period + phase;
    return u - Math.floor(u);
  };
  // The open end of the last outline, where the plotter pen stands.
  const tip = { x: 0, z: 0 };

  // Draws a rectangle on the plan as one pen path, up to the share "u" of its length.
  function outline(
    x: number,
    z: number,
    w: number,
    d: number,
    y: number,
    u: number,
    ink: number,
    width: number
  ) {
    let left = clamp(u, 0, 1) * 2 * (w + d),
      px = x - w / 2,
      pz = z + d / 2;
    for (let i = 0; i < 4 && left > 0; i++) {
      const len = i & 1 ? d : w,
        go = Math.min(len, left),
        s = i < 2 ? 1 : -1,
        qx = i & 1 ? px : px + s * go,
        qz = i & 1 ? pz - s * go : pz;
      seg(px, y, pz, qx, y, qz, ink, width);
      px = qx;
      pz = qz;
      left -= len;
    }
    tip.x = px;
    tip.z = pz;
  }
  function frameUp(T: number) {
    const [x, z] = SITES[1],
      w = 9,
      d = 7,
      t = turnOf(T, 30, 0.32) * 30,
      gone = 1 - ease((t - 25) / 4);
    if (gone < 0.02) return;
    for (let f = 0; f <= 6; f++) {
      const s = t - f * 2.6;
      if (s < 0) break;
      const y = f * 1.5,
        inked = ease((s - 1.8) / 1.2);
      outline(
        x,
        z,
        w,
        d,
        y,
        ease(s / 1.8),
        (0.32 + 0.5 * inked) * gone,
        0.7 + 0.3 * inked
      );
      if (f === 6) break;
      const up = ease((s - 1.5) / 1.2) * 1.5;
      if (up < 0.02) continue;
      for (let i = 0; i <= 3; i++)
        seg(
          x - w / 2 + (i * w) / 3,
          y,
          z + d / 2,
          x - w / 2 + (i * w) / 3,
          y + up,
          z + d / 2,
          0.6 * gone
        );
      for (let i = 1; i <= 2; i++)
        seg(
          x - w / 2,
          y,
          z + d / 2 - (i * d) / 2,
          x - w / 2,
          y + up,
          z + d / 2 - (i * d) / 2,
          0.6 * gone
        );
      if (inked > 0.02)
        for (let i = 0; i < 3; i++)
          seg(
            x - w / 2 + ((i + (f & 1)) * w) / 3 - (f & 1 ? 0 : 0),
            y,
            z + d / 2,
            x - w / 2 + ((i + 1 - (f & 1)) * w) / 3,
            y + 1.5 * inked,
            z + d / 2,
            0.3 * gone,
            0.6
          );
    }
  }

  /** view: camera right vector, px per unit, screen height of a vertical unit. poses: ink, height and direction of each crane. */
  const update = (T: number, ink: number, camera: View, poses: CranePose[]) => {
    pen.begin(camera, ink);
    // Seen from above, upright work turns into stray marks, so the plan stays clean.
    if (camera.uy < 0.3) return;
    items.forEach((q, i) => {
      const x0 = q.at[0] - q.r * 0.86,
        x1 = q.at[0] + q.r * 0.86,
        z = -5.2,
        t = turnOf(T, 16 + i * 1.7, i * 0.37) * (16 + i * 1.7),
        g = ease(t / 1.6),
        o = 0.9 * (1 - ease((t - 7) / 1.8));
      if (o > 0.02) {
        const m = (x0 + x1) / 2,
          h = ((x1 - x0) / 2) * g;
        seg(m - h, 0.03, z, m + h, 0.03, z, o);
        for (let s = -1; s < 2; s += 2) {
          const e = m + s * h;
          seg(e, 0.03, z - 0.9 * g, e, 0.03, z + 0.9 * g, o);
          seg(e - 0.4, 0.03, z + 0.4, e + 0.4, 0.03, z - 0.4, o, 1.1);
        }
      }
    });
    cranes.forEach((q, i) => {
      const { ink: k, h, dir, sky } = poses[i];
      if (k < 0.02) return;
      // Slow moves with a rest at each end, like a driver who waits for a signal.
      const sway = (period: number, phase: number) =>
          ease(wave(T, period, phase) * 1.5 - 0.25),
        tall = h === q.tall;
      crane(
        q.x,
        q.z,
        h,
        dir + 0.16 * (sway(30, i * 0.37) - 0.5),
        5 + 5 * sway(23, 0.2 + i * 0.4),
        sky
          ? 2.2 + 2.6 * sway(17, i * 0.3)
          : 3.4 + (tall ? 2 : 13) * sway(19, 0.1 + i * 0.3),
        1.4 * k,
        tall ? [12, 24, 36] : []
      );
    });
    frameUp(T);
    CROSSES.forEach(([x, z], i) => {
      const P = 11 + ((i * 1.9) % 9),
        t = turnOf(T, P, i * 0.618) * P,
        g = ease(t / 0.7),
        o = 1.1 * g * (1 - ease((t - 5) / 1.6)),
        r = 1.5 * g;
      if (o < 0.02) return;
      seg(x - r, 0.03, z, x + r, 0.03, z, o);
      seg(x, 0.03, z - r, x, 0.03, z + r, o);
      if (i % 3 === 0) {
        seg(x, 0, z, x, 2.6 * g, z, o);
        seg(x, 2.6 * g, z, x + 1.1, 2.1 * g, z, o);
        seg(x + 1.1, 2.1 * g, z, x, 1.6 * g, z, o);
      }
    });
    {
      const t = turnOf(T, 19, 0.1) * 19,
        lap = Math.floor(T / 19 + 0.1) % 3,
        x = 30.5 + lap * 42,
        o = 1 - ease((t - 13) / 3),
        on = ease(t / 0.5) * (1 - ease((t - 9.5) / 0.8));
      if (o > 0.02) {
        outline(x, -17.5, 21, 29, 0.03, ease(t / 9), 0.9 * o, 1);
        const hx = tip.x,
          hz = tip.z;
        seg(hx, 0.03, hz, hx, 3, hz, on, 1.2);
        seg(hx - 0.7, 3, hz, hx + 0.7, 3, hz, on);
        seg(hx - 0.7, 3, hz, hx, 0, hz, on);
        seg(hx + 0.7, 3, hz, hx, 0, hz, on);
      }
    }
    {
      const u = turnOf(T, 30, 0.45),
        x = 26 + (Math.floor(T / 30 + 0.45) % 3) * 34 + u * 26,
        z = 18,
        y = 0.12 * Math.sin(T * 1.1),
        o = 1.2 * ease(u * 7) * ease((1 - u) * 7);
      seg(x - 1.8, y + 0.6, z, x + 2.1, y + 0.6, z, o);
      seg(x - 1.8, y + 0.6, z, x - 1.2, y, z, o);
      seg(x - 1.2, y, z, x + 1.4, y, z, o);
      seg(x + 1.4, y, z, x + 2.1, y + 0.6, z, o);
      seg(x, y + 0.6, z, x, y + 4.6, z, o);
      seg(x + 0.2, y + 4.4, z, x + 1.8, y + 1.1, z, o);
      seg(x + 1.8, y + 1.1, z, x + 0.2, y + 1.1, z, o);
      seg(x - 0.2, y + 4, z, x - 1.4, y + 1.1, z, o);
      seg(x - 1.4, y + 1.1, z, x - 0.2, y + 1.1, z, o);
    }
  };
  return { ...pen.buffers, count: pen.count, update };
}
