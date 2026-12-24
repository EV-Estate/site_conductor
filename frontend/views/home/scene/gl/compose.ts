// One frame, all derived from the followed scroll position.
import type { Vector4 } from "three";

import type { SheetItem } from "../model";

import { CH, TILT, type CameraPath } from "./camera-path";
import { clamp, outCubic, smooth } from "./math";
import type { Sheet } from "./meshes";
import type { Projection } from "./projection";
import type { Showcase } from "./showcase";
import { CONTEXT, RULER } from "./buffers";
import {
  GAP_,
  N,
  PICK,
  RULE,
  SPLIT,
  STOREY_BASE,
  WASH,
  type Stages,
} from "./stages";
import { pinned, type Box, type State, type Zone } from "./state";

export type ComposeContext = {
  items: SheetItem[];
  st: State;
  view: Projection;
  stages: Stages;
  sheet: Sheet;
  path: CameraPath;
  showcase: Showcase;
  cranes: { update: (y: number, dt: number) => void };
  ruled: { level: number; ink: number; host: number; open: number };
  onZone: (zone: Zone) => void;
  onBeat: (beat: number) => void;
  onLeave: (gone: boolean) => void;
};

export function createComposer(ctx: ComposeContext) {
  const { items, st, view, stages, sheet, path, showcase, ruled } = ctx;
  const { u } = sheet,
    { X, pres, bold } = stages,
    { C } = view;
  const showShot = new Float64Array(CH);
  let beat = -1,
    gone = false;

  const plate = (i: number, b: Box, off: number, pad = 10) =>
    u.uBox.value[i].set(
      b[0] * st.dpr - 8 * st.dpr,
      (st.H - b[3] - off - pad) * st.dpr,
      b[2] * st.dpr + 8 * st.dpr,
      (st.H - b[1] - off + pad) * st.dpr
    );

  function buildings(
    w: number,
    q: number,
    hp: number,
    inPlan: boolean,
    dt: number
  ) {
    const sink = 1 - smooth(hp, 0.1, 0.92);
    for (let i = 0; i < N; i++) {
      const up = i || hp < 1 ? 0 : clamp((q - 0.02) / 0.35, 0, 1),
        along = inPlan
          ? 1
          : hp < 1
            ? 1 - smooth(hp, 0.06 + i * 0.022, 0.82 + i * 0.022)
            : up,
        want = along + ((i === st.sel ? 1 : 0) - along) * w;
      // The tower stays whole until its open floor has closed again.
      stages.chase(
        i,
        i ? want : Math.max(want, smooth(X[GAP_], 0, 0.4)),
        2.7,
        dt
      );
      const T: Vector4 = u.uT.value[i];
      stages.seen[i] = stages.floors(i, X[i], items[i].drawn, T);
      const lead = i === 0 ? 1 : inPlan ? 1 : 0.42 + 0.58 * sink;
      T.z =
        lead +
        (0.42 + 0.58 * pres[i] + bold[i] * 0.25 * (1 - pres[i]) - lead) * w;
      T.w = bold[i];
    }
    const around = u.uT.value[CONTEXT];
    around.x = 99;
    around.y = 0.02;
    around.z = inPlan ? 0.62 : 0.4 + 0.22 * sink;
  }

  // Each stage waits for the one before it, and holds the one before it open while it goes back.
  function opening(w: number, q: number, inPlan: boolean, dt: number) {
    const shut = inPlan ? 0 : 1 - smooth(w, 0.05, 0.6);
    stages.chase(
      GAP_,
      Math.max(
        smooth(q, 0.4, 0.55) * shut * smooth(X[0], 0.72, 0.97),
        smooth(X[SPLIT], 0, 0.12)
      ),
      3.6,
      dt
    );
    stages.chase(
      SPLIT,
      Math.max(
        outCubic(clamp((q - 0.53) / 0.17, 0, 1)) *
          shut *
          smooth(X[GAP_], 0.55, 0.97),
        smooth(X[PICK], 0, 0.5)
      ),
      3.6,
      dt
    );
    stages.chase(
      PICK,
      outCubic(clamp((q - 0.69) / 0.12, 0, 1)) *
        shut *
        smooth(X[SPLIT], 0.45, 0.95),
      3.6,
      dt
    );
    stages.chase(
      WASH,
      smooth(q, 0.7, 0.84) * shut * smooth(X[PICK], 0.3, 0.9),
      3.6,
      dt
    );
    u.uOpen.value.set(X[GAP_], X[SPLIT], X[PICK], X[WASH]);
    ruled.open = X[WASH];
  }

  // The ruler goes out at the old building before it is drawn at the new one.
  function ruler(
    w: number,
    q: number,
    hp: number,
    inPlan: boolean,
    dt: number
  ) {
    const next = st.zone === "story" || st.zone === "hero" ? 0 : st.sel;
    if (next !== ruled.host && X[RULE] < 0.03) ruled.host = next;
    const b = items[ruled.host],
      known = b.floors ? 1 : 0;
    stages.chase(
      RULE,
      inPlan || next !== ruled.host
        ? 0
        : (1 - w) * smooth(hp, 0.72, 0.98) * (1 - smooth(q, 0.385, 0.44)) +
            w * known * smooth(w, 0.6, 1),
      4.5,
      dt
    );
    ruled.ink = X[RULE];
    const FT = u.uT.value[ruled.host];
    ruled.level = clamp(
      Math.floor(FT.x - FT.y * 0.3 + 0.02),
      Math.min(b.drawn, STOREY_BASE[ruled.host]),
      b.drawn
    );
    const RT = u.uT.value[RULER];
    RT.x = ruled.level + 0.45;
    RT.y = 0.01;
    RT.z = ruled.ink;
  }

  function camera(w: number, y: number, inPlan: boolean) {
    const { H, doc, box, small } = st;
    if (inPlan) {
      C.set(path.plan);
      C[7] -= Math.max(0, y - doc.close) / H;
    } // the plan leaves with its text
    else {
      path.onPath(st.s);
      C.set(path.shot);
      if (w > 0) {
        const f = showcase.now;
        showShot.set([
          f[0],
          f[1],
          f[2],
          Math.log(f[3]),
          st.turn,
          TILT.show,
          f[4],
          small
            ? clamp((box.title[3] + doc.list) / 2 / H + 0.02, 0.36, 0.5)
            : 0.57,
        ]);
        for (let c = 0; c < CH; c++) C[c] += (showShot[c] - C[c]) * w;
      }
    }
    view.aim(st);
    u.uPpu.value = view.axes.ppu * st.dpr;
    u.uRight.value.set(view.axes.rx, 0, view.axes.rz);
  }

  // Plates follow the real scroll, because the text does.
  function plates(y: number, inPlan: boolean) {
    const { H, doc, box, small } = st;
    plate(
      0,
      box.hero,
      -y - (small ? 0 : 70 * clamp((y - doc.hero) / doc.heroH, 0, 1))
    );
    if (small) {
      u.uBox.value[1].set(-9999, -9999, -9998, -9998);
      u.uBox.value[2].copy(u.uBox.value[1]);
      if (inPlan) plate(2, box.close, -y);
      return;
    }
    plate(1, box.beat, pinned(st, doc.story, doc.storyH, y), 34);
    if (inPlan)
      plate(2, box.close, -y, 10 + 48 * clamp((doc.close - y) / H, 0, 1));
    else plate(2, box.index, pinned(st, doc.show, doc.showH, y));
  }

  return function compose(y: number, dt: number) {
    const { doc, H, s } = st;
    const T = doc.storyH - doc.pin,
      hp = clamp(s / doc.story, 0, 1),
      q = clamp((s - doc.story) / T, 0, 1),
      inPlan = s > (doc.sheet + doc.close - H) / 2;
    const w = inPlan ? 0 : smooth(s, doc.show - H * 0.85, doc.show - H * 0.04);
    const zone: Zone = inPlan
      ? "plan"
      : w > 0.6
        ? "show"
        : hp < 0.5
          ? "hero"
          : "story";
    if (zone !== st.zone) {
      st.zone = zone;
      ctx.onZone(zone);
    }
    const out = s > doc.story + T + 4;
    if (out !== gone) {
      gone = out;
      ctx.onLeave(out);
    }
    const nb = q < 0.4 ? 0 : q < 0.68 ? 1 : 2;
    if (nb !== beat) {
      beat = nb;
      ctx.onBeat(nb);
    }

    buildings(w, q, hp, inPlan, dt);
    opening(w, q, inPlan, dt);
    ruler(w, q, hp, inPlan, dt);
    camera(w, y, inPlan);
    ctx.cranes.update(y, dt);
    const b = items[ruled.host],
      d = b.r + 3.2;
    u.uRuler.value.set(
      b.at[0] - view.axes.rx * d,
      0,
      b.at[1] - view.axes.rz * d
    );
    plates(y, inPlan);
  };
}
