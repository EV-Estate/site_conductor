// Drag turns the selected building, a click picks one, the hover readout names a
// building or a level.
import type { SceneCopy } from "../copy";
import type { SheetItem } from "../model";
import type { SurveyDom } from "../dom";

import { around, clamp } from "./math";
import type { Projection } from "./projection";
import type { Stages } from "./stages";
import type { State } from "./state";

export type PointerContext = {
  dom: SurveyDom;
  items: SheetItem[];
  copy: SceneCopy;
  st: State;
  view: Projection;
  stages: Stages;
  calm: boolean;
  kick: () => void;
  onTurn: (value: number) => void;
  onPick: (i: number) => void;
  onHover: (i: number) => void;
};

export function attachPointer(ctx: PointerContext) {
  const { dom, items, copy, st, view, stages, calm, kick } = ctx;
  const stage = dom.stage;
  let drag: {
    x: number;
    turn: number;
    lx: number;
    lt: number;
    moved: boolean;
    id: number;
  } | null = null;
  let mx = -1,
    my = -1,
    speed = 0;

  function hit(X: number, Y: number) {
    let best = -1,
      near = -Infinity;
    items.forEach((b, i) => {
      view.set(b.at[0], 0, b.at[1]);
      const x = view.px(),
        y0 = view.py();
      view.p[1] = stages.seen[i];
      const y1 = view.py(),
        r = b.r * view.axes.ppu,
        d = y0;
      if (
        Math.abs(X - x) < r &&
        Y < y0 + r * 0.4 &&
        Y > y1 - r * 0.4 - (i === st.sel ? 0 : 40) &&
        d > near
      ) {
        near = d;
        best = i;
      }
    });
    return best;
  }
  const setHover = (i: number) => {
    if (i === st.hover) return;
    st.hover = i;
    stage.dataset.over = String(i >= 0 && i !== st.sel);
    ctx.onHover(i);
    kick();
  };
  const release = () => {
    drag = null;
    delete stage.dataset.turning;
  };

  const off = new AbortController(),
    signal = off.signal;
  stage.addEventListener(
    "pointerdown",
    e => {
      if (e.button) return;
      drag = {
        x: e.clientX,
        turn: st.turn,
        lx: e.clientX,
        lt: e.timeStamp,
        moved: false,
        id: e.pointerId,
      };
      speed = 0;
    },
    { signal }
  );
  window.addEventListener(
    "pointermove",
    e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        drag.moved = true;
        stage.setPointerCapture(drag.id);
        stage.dataset.turning = "true";
        setHover(-1);
      }
      const dt = Math.max(8, e.timeStamp - drag.lt) / 1000;
      speed =
        speed * 0.6 +
        clamp((-(e.clientX - drag.lx) * 0.2) / dt, -220, 220) * 0.4;
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      st.turn = around(drag.turn - dx * 0.2);
      ctx.onTurn(st.turn);
      kick();
    },
    { signal }
  );
  window.addEventListener(
    "pointerup",
    e => {
      if (!drag) return;
      const d = drag;
      release();
      if (!d.moved) {
        speed = 0;
        const i = hit(e.clientX, e.clientY);
        if (i >= 0 && i !== st.sel) ctx.onPick(i);
      } else if (e.timeStamp - d.lt > 80 || calm) speed = 0;
      kick();
    },
    { signal }
  );
  window.addEventListener(
    "pointercancel",
    () => {
      release();
      speed = 0;
    },
    { signal }
  );
  stage.addEventListener(
    "pointermove",
    e => {
      if (e.pointerType === "touch" || drag) return;
      mx = e.clientX;
      my = e.clientY;
      setHover(hit(mx, my));
      kick();
    },
    { signal }
  );
  stage.addEventListener(
    "pointerleave",
    () => {
      mx = -1;
      setHover(-1);
      kick();
    },
    { signal }
  );

  let shown = "";
  function readout() {
    let text = "";
    if (st.zone === "show" && mx >= 0 && !drag && st.hover >= 0) {
      const b = items[st.hover];
      if (st.hover !== st.sel) text = copy.select(b.short);
      else if (b.floors) {
        view.set(b.at[0], 0, b.at[1]);
        const level = Math.ceil(
          (view.py() + b.r * view.axes.ppu * 0.2 - my) /
            (view.axes.uy * view.axes.ppu)
        );
        text = level >= 1 && level <= b.floors ? copy.level(level) : "";
      }
    }
    const n = dom.readout;
    if (shown !== text) {
      shown = text;
      if (text) n.textContent = text;
      n.classList.toggle("sv-on", !!text);
    }
    if (text) n.style.transform = `translate3d(${mx + 16}px,${my + 18}px,0)`;
  }

  return {
    setHover,
    readout,
    stop() {
      speed = 0;
    },
    /** True while a flick still turns the drawing. */
    coast(dt: number) {
      if (drag || !speed) return false;
      st.turn = around(st.turn + speed * dt);
      speed *= Math.exp(-4.2 * dt);
      if (Math.abs(speed) < 0.6) speed = 0;
      ctx.onTurn(st.turn);
      return true;
    },
    dispose() {
      off.abort();
      delete stage.dataset.over;
      release();
    },
  };
}
export type Pointer = ReturnType<typeof attachPointer>;
