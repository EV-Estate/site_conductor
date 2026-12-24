// The close view of the selected building and the flight between two of them.
import type { SheetItem } from "../model";

import type { State } from "./state";

/** x, y, z, V, screen x. */
export function createShowcase(st: State, items: SheetItem[]) {
  const from = new Float64Array(5),
    to = new Float64Array(5),
    now = new Float64Array(5);
  let t = 1,
    bulge = 0;
  const aim = (out: Float64Array) => {
    const { W, H, box, doc } = st,
      b = items[st.sel],
      F = b.drawn;
    out[0] = b.at[0];
    out[1] = F * 0.46;
    out[2] = b.at[1];
    if (st.small) {
      const left = b.floors ? box.hero[0] + 86 : 8,
        d = b.floors ? b.r + 3.2 : b.r;
      out[3] = Math.max(
        ((F * 1.02 + 16) * H) / Math.max(200, doc.list - box.title[3]),
        (H * (d + 0.9 * b.r)) / Math.max(150, W - left - 8)
      );
      out[4] = Math.max(0.54, (left + (d * H) / out[3]) / W);
      return;
    }
    // Between the list and the card there must be room for the ruler, its labels and the widest plan.
    const left = box.index[2] + 104,
      room = Math.max(200, box.card[0] - 16 - left);
    out[3] = Math.max(F * 1.02 + 34, (H * (2 * b.r + 4)) / room);
    out[4] =
      Math.max(
        (box.index[2] + box.card[0]) / 2 + W * 0.012,
        left + ((b.r + 3.2) * H) / out[3]
      ) / W;
  };
  const settle = () => {
    aim(now);
    t = 1;
  };
  const start = () => {
    from.set(now);
    t = 0;
  };
  return {
    now,
    settle,
    /** After a resize, unless a flight is on. */
    refit() {
      if (t >= 1) aim(now);
    },
    fly(previous: SheetItem) {
      const b = items[st.sel];
      start();
      aim(to);
      bulge = Math.min(
        0.32,
        Math.hypot(b.at[0] - previous.at[0], b.at[1] - previous.at[1]) / 300
      );
    },
    /** A small lean in before the building page opens. */
    approach() {
      start();
      to.set(now);
      to[3] *= 0.84;
      t = 0.22;
      bulge = 0;
    },
    /** True while the flight is on. */
    step(dt: number) {
      if (t >= 1) return false;
      t = Math.min(1, t + dt / 0.7);
      const k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      for (let c = 0; c < 5; c++) now[c] = from[c] + (to[c] - from[c]) * k;
      now[3] *= 1 + bulge * Math.sin(Math.PI * k);
      return true;
    },
  };
}
export type Showcase = ReturnType<typeof createShowcase>;
