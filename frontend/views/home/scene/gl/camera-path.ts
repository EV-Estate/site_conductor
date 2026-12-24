// The camera follows one smooth path through key frames pinned to scroll
// positions. A shot is: x, y, z, log V, azimuth, tilt, screen x, screen y.
import { clamp } from "./math";
import type { State } from "./state";

export const CH = 8;
const K = 9;
const MARK = 86; // px from the page margin to the ruler, room for its longest label
export const TILT = { hero: 28, show: 24 };

export function createCameraPath() {
  const ky = new Float64Array(K),
    kv = new Float64Array(K * CH),
    km = new Float64Array(K * CH),
    shot = new Float64Array(CH),
    plan = new Float64Array(CH);
  let keys = 0;
  const key = (
    y: number,
    x: number,
    py: number,
    z: number,
    V: number,
    az: number,
    tilt: number,
    sx: number,
    sy: number
  ) => {
    ky[keys] = keys ? Math.max(y, ky[keys - 1] + 1) : y;
    kv.set([x, py, z, Math.log(V), az, tilt, sx, sy], keys * CH);
    keys++;
  };

  function frames(st: State) {
    const { W, H, box, doc } = st;
    const T = doc.storyH - doc.pin,
      from = doc.story;
    const at = (left: number, V: number, off: number) =>
      (left + (off * H) / V) / W; // screen anchor that puts a point "off" units right of a pixel column
    keys = 0;
    if (st.small) {
      const free = Math.max(180, H - box.hero[3] - 150),
        wideV = clamp((58 * H) / free, 104, 190),
        heroSy = (box.hero[3] + 40) / H + 36.5 / wideV,
        mid = clamp((box.beat[1] / H) * 0.56, 0.3, 0.42),
        wide = Math.max(1, H / W / 2.1),
        clear = (V: number) =>
          Math.max(0.56, (box.hero[0] + MARK + (12.2 * H) / V) / W);
      key(0, 14, 17, -15, wideV, -30, 27, 0.5, heroSy);
      key(from, 0, 19, -14, 78 * wide, -30, 26, clear(78 * wide), mid + 0.05);
      key(
        from + 0.36 * T,
        0,
        20,
        -14,
        82 * wide,
        -33,
        26,
        clear(82 * wide),
        mid + 0.05
      );
      key(from + 0.54 * T, 0, 26, -14, 56 * wide, -35, 33, 0.5, mid);
      key(from + 0.74 * T, 0, 23.5, -13.5, 43 * wide, -38, 42, 0.5, mid);
      key(from + 0.97 * T, 0, 23.5, -13.5, 41 * wide, -40, 42, 0.5, mid);
    } else {
      const R = box.beat[2] + 40,
        c = (R + W) / 2 / W;
      key(
        0,
        17,
        18,
        -17,
        73,
        -30,
        TILT.hero,
        clamp(at(box.hero[2] + 36, 73, 25.5), 0.6, 0.86),
        0.56
      );
      key(from, 0, 20, -14, 62, -30, 26, c, 0.54);
      key(from + 0.36 * T, 0, 21, -14, 64, -33, 26, c, 0.54);
      key(from + 0.54 * T, 0, 26, -14, 44, -35, 33, c, 0.52);
      key(from + 0.74 * T, 0, 24, -13.5, 32, -38, 42, c, 0.5);
      key(from + 0.97 * T, 0, 24, -13.5, 30.5, -40, 42, c, 0.5);
    }
  }

  // Monotone cubic through the key frames: one smooth path, no overshoot, zero speed only where the path rests.
  function tangents() {
    for (let c = 0; c < CH; c++)
      for (let k = 0; k < keys; k++) {
        if (!k || k === keys - 1) {
          km[k * CH + c] = 0;
          continue;
        }
        const h0 = ky[k] - ky[k - 1],
          h1 = ky[k + 1] - ky[k],
          d0 = (kv[k * CH + c] - kv[(k - 1) * CH + c]) / h0,
          d1 = (kv[(k + 1) * CH + c] - kv[k * CH + c]) / h1;
        km[k * CH + c] =
          d0 * d1 <= 0
            ? 0
            : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
      }
  }

  // The whole row of buildings, scaled to the space between the closing text and the footer.
  function planShot(st: State) {
    const from = st.box.close[3] - st.doc.close + 8,
      free = Math.max(120, st.doc.closeH - from - 34),
      scale = Math.min(
        (st.W - (st.small ? 24 : 120)) / 194,
        (free - (st.small ? 74 : 46)) / 58
      );
    plan.set([
      80,
      0,
      -26,
      Math.log(st.H / scale),
      0,
      87,
      0.5,
      (from + (free - (st.small ? 70 : 40)) / 2) / st.H,
    ]);
  }

  return {
    shot,
    plan,
    layout(st: State) {
      frames(st);
      tangents();
      planShot(st);
    },
    /** Writes the shot for a scroll position into `shot`. */
    onPath(y: number) {
      let k = 0;
      while (k < keys - 2 && y > ky[k + 1]) k++;
      const h = ky[k + 1] - ky[k],
        t = clamp((y - ky[k]) / h, 0, 1),
        t2 = t * t,
        t3 = t2 * t;
      for (let c = 0; c < CH; c++)
        shot[c] =
          (2 * t3 - 3 * t2 + 1) * kv[k * CH + c] +
          (t3 - 2 * t2 + t) * h * km[k * CH + c] +
          (3 * t2 - 2 * t3) * kv[(k + 1) * CH + c] +
          (t3 - t2) * h * km[(k + 1) * CH + c];
    },
  };
}
export type CameraPath = ReturnType<typeof createCameraPath>;
