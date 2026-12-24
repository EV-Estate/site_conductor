// Places the callouts each frame and keeps them off the panels and the margins.
import { CRANES } from "./life";
import { say, type Note } from "./note";
import { createNotes, type NoteContext } from "./note-list";
import type { CranePose } from "./segments";

export function createCallouts(ctx: NoteContext, poses: CranePose[]) {
  const { st, view, stages, items, ruled, copy } = ctx;
  const { notes, count, crown } = createNotes(ctx);

  // A name label stays off the list, the card and the selected tower.
  function hidden(k: Note) {
    const x = view.px() - (k.side ? k.w : 0),
      y = view.py(),
      r = x + k.w,
      t = y - 56,
      I = st.box.index,
      c = st.box.card,
      b = items[st.sel];
    if (y > st.H - 52 || t < 80) return true;
    if (x < I[2] + 8 && y > I[1] && t < I[3] + 8) return true;
    if (r > c[0] - 8 && x < c[2] && y > c[1] - 8 && t < c[3] + 8) return true;
    // A pose with ink belongs to a crane that stands, so its site is in the list.
    for (let i = 0; i < poses.length; i++)
      if (poses[i].ink > 0.05) {
        view.set(CRANES[i].x, 0, CRANES[i].z);
        const m = view.px(),
          foot = view.py();
        view.p[1] = poses[i].h;
        if (m > x - 14 && m < r + 14 && y > view.py() && t < foot) return true;
      }
    view.set(b.at[0], 0, b.at[1]);
    const X = view.px(),
      y0 = view.py();
    view.p[1] = stages.seen[st.sel];
    return (
      r > X - b.r * view.axes.ppu * 0.9 &&
      x < X + b.r * view.axes.ppu * 0.9 &&
      y > view.py() - 20 &&
      t < y0
    );
  }

  // A callout opens to its own side, and to the other side when it would cross the page margin.
  function fits(k: Note) {
    const x = view.px(),
      M = Math.min(st.box.hero[0], 88),
      left = x - k.w >= M && x <= st.W - M,
      right = x + k.w <= st.W - M && x >= M;
    if (!left && !right) return false;
    const side = k.home ? (left ? 1 : 0) : right ? 0 : 1;
    if (side !== k.side) {
      k.side = side;
      k.node.classList.toggle("sv-left", !!side);
    }
    return true;
  }

  return {
    measure() {
      for (const k of notes)
        if (k.lead)
          k.w =
            ((k.node.firstElementChild as HTMLElement | null)?.offsetWidth ??
              0) + 8;
    },
    place(ready: boolean) {
      if (ruled.ink > 0.5) {
        say(count, copy.level(ruled.level));
        const floors = items[ruled.host].floors;
        if (floors)
          say(
            crown,
            ruled.level === floors
              ? copy.floors(ruled.level)
              : copy.level(ruled.level)
          );
      }
      for (const k of notes) {
        let on = ready && k.on();
        if (on && k.lead) {
          k.at();
          on =
            fits(k) &&
            !(k.i >= 0 && st.zone === "show" && hidden(k)) &&
            !(
              st.zone === "plan" &&
              view.py() - 8 < st.box.close[3] - window.scrollY
            );
        }
        if (on !== k.shown) {
          k.shown = on;
          k.node.classList.toggle("sv-on", on);
        }
        if (!on) continue;
        k.at();
        const x = Math.round(view.px() * 2) / 2,
          y = Math.round(view.py() * 2) / 2;
        if (x !== k.x || y !== k.y) {
          k.x = x;
          k.y = y;
          k.node.style.transform = `translate3d(${x}px,${y}px,0)`;
        }
        if (k.i >= 0) {
          const hot = st.hover === k.i;
          if (hot !== k.hot) {
            k.hot = hot;
            k.node.classList.toggle("sv-hot", hot);
          }
        }
      }
    },
  };
}
