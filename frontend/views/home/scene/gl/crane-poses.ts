// A crane is drawn only where its whole head has room: inside the sheet, off the
// text and off the panels.
import { COUNTER, HEAD, JIB } from "./crane";
import type { CraneSite } from "./life";
import { smooth } from "./math";
import type { Projection } from "./projection";
import type { CranePose } from "./segments";
import { CRANE, type Stages } from "./stages";
import { pinned, type Box, type State } from "./state";

const RIGHT = -0.31,
  LEFT = 2.8;

// Px from a point to the outside of a box; negative inside.
const clearOf = (b: Box, off: number, x: number, y: number) =>
  Math.max(b[0] - x, x - b[2], b[1] + off - y, y - b[3] - off);

export function createCranePoses(
  st: State,
  view: Projection,
  stages: Stages,
  cranes: CraneSite[]
) {
  const poses: CranePose[] = cranes.map(q => ({
    ink: 0,
    h: q.tall,
    dir: LEFT,
    sky: true,
  }));

  function room(q: CraneSite, h: number, dir: number, y: number) {
    if (st.zone === "plan") return 0;
    const { W, box, doc, small, zone } = st;
    let d = 99;
    const ca = Math.cos(dir),
      sa = -Math.sin(dir),
      sp = pinned(st, doc.show, doc.showH, y);
    for (let k = 0; k < 3; k++) {
      const r = k === 0 ? JIB + 0.5 : k === 1 ? -COUNTER : 0;
      view.set(q.x + r * ca, h + (k === 2 ? HEAD : 0), q.z + r * sa);
      const x = view.px(),
        v = view.py();
      d = Math.min(
        d,
        x - 6,
        W - 6 - x,
        v - 70,
        clearOf(box.hero, -y, x, v) - 24
      );
      if (zone === "show" && !small) {
        view.set(q.x, 0, q.z);
        d = Math.min(
          d,
          clearOf(box.card, sp, view.px(), view.py()),
          view.px() - box.index[2] - 20
        );
      }
      if (zone === "show")
        d = Math.min(
          d,
          small ? doc.list + sp - v : clearOf(box.index, sp, x, v) - 24,
          clearOf(box.card, sp, x, v),
          small ? clearOf(box.title, sp, x, v) : 99
        );
      if (zone === "story" && !small)
        d = Math.min(
          d,
          clearOf(box.beat, pinned(st, doc.story, doc.storyH, y), x, v) - 24
        );
    }
    return smooth(d, 0, 22);
  }

  return {
    poses,
    update(y: number, dt: number) {
      cranes.forEach((q, i) => {
        const P = poses[i],
          full =
            st.zone === "hero" || (st.zone === "show" && st.sel === q.slot);
        const h = full ? q.tall : q.low,
          dir = st.zone === "hero" || (st.small && !full) ? LEFT : RIGHT,
          k = CRANE + i;
        const same = P.h === h && P.dir === dir;
        stages.chase(
          k,
          same
            ? room(q, h, dir, y) *
                (full ? smooth(stages.X[q.slot], 0.5, 0.95) : 1)
            : 0,
          3,
          dt
        );
        // A crane changes its height or side only while it is off the sheet.
        if (!same && stages.X[k] < 0.02) {
          P.h = h;
          P.dir = dir;
          stages.flags.busy = true;
        }
        P.sky = st.zone === "hero";
        P.ink = stages.X[k];
      });
    },
  };
}
