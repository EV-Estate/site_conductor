// The drawing: owns the renderer and the loop. Draws when something needs it and
// tells the ticker whether to call again.
import {
  Color,
  LinearSRGBColorSpace,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "three";

import type { SceneCopy } from "../copy";
import type { SurveyDom } from "../dom";
import type { SheetItem } from "../model";

import { createCalm } from "./calm";
import { createCallouts } from "./callouts";
import { createCameraPath } from "./camera-path";
import { createComposer } from "./compose";
import { createCranePoses } from "./crane-poses";
import { measureLayout } from "./layout";
import { around, spring } from "./math";
import { createSheet } from "./meshes";
import { PAPER } from "./pens";
import { attachPointer } from "./pointer";
import { createProjection } from "./projection";
import { createShowcase } from "./showcase";
import { createStages, N } from "./stages";
import { makeState, type Zone } from "./state";

export type SceneOptions = {
  items: SheetItem[];
  dom: SurveyDom;
  copy: SceneCopy;
  calm: boolean;
  selected: number;
  turn: number;
  wake: () => void;
  onPick: (i: number) => void;
  onHover: (i: number) => void;
  onTurn: (value: number) => void;
  onZone: (zone: Zone) => void;
  onBeat: (beat: number) => void;
  onLeave: (gone: boolean) => void;
};

export function mountScene(options: SceneOptions) {
  const { items, dom, copy, calm, wake } = options;
  const canvas = dom.canvas;
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!context) throw new Error("WebGL 2 is not available");
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(new Color().setHex(PAPER, LinearSRGBColorSpace), 1);
  const scene = new Scene(),
    cam = new OrthographicCamera(-1, 1, 1, -1, 1, 900);
  scene.matrixAutoUpdate = false;

  const st = makeState(options.selected, options.turn);
  const sheet = createSheet(
    scene,
    items,
    window.matchMedia("(max-width: 899px)").matches
  );
  const view = createProjection(cam),
    stages = createStages(st.sel),
    path = createCameraPath(),
    showcase = createShowcase(st, items);
  const cranes = createCranePoses(st, view, stages, sheet.cranes);
  const ruled = { level: 0, ink: 0, host: 0, open: 0 };
  const ruler = (level: number) => {
    const R = sheet.u.uRuler.value;
    view.set(R.x, level, R.z);
  };
  const callouts = createCallouts(
    { layer: dom.labels, items, copy, st, view, stages, ruler, ruled },
    cranes.poses
  );
  const compose = createComposer({
    items,
    st,
    view,
    stages,
    sheet,
    path,
    showcase,
    cranes,
    ruled,
    onZone: options.onZone,
    onBeat: options.onBeat,
    onLeave: options.onLeave,
  });

  let lastY = st.s,
    lag = 0,
    lagV = 0,
    dirty = true,
    drawn = 0,
    clock = 0,
    intro = 0,
    plot = 0,
    tone = 0,
    ready = false,
    disposed = false,
    last = 0,
    slow = 0,
    pending = 0;
  const kick = () => {
    dirty = true;
    wake();
  };
  const pointer = attachPointer({
    dom,
    items,
    copy,
    st,
    view,
    stages,
    calm,
    kick,
    onTurn: options.onTurn,
    onPick: options.onPick,
    onHover: options.onHover,
  });
  const fixed = createCalm(
    st,
    canvas,
    dom.labels,
    stop => {
      st.s = stop;
      for (let i = 0; i < N; i++) stages.pres[i] = i === st.sel ? 1 : 0;
      showcase.settle();
      plot = 2;
      tone = 1;
      ready = stages.flags.snap = true;
      ruled.host = stop >= st.doc.story && stop < st.doc.show ? 0 : st.sel;
    },
    kick
  );

  function layout() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    st.small = w < 900;
    const next = Math.min(
      st.small ? Math.min(st.dprCap, 1.5) : st.dprCap,
      window.devicePixelRatio || 1
    );
    if (w !== st.W || h !== st.H || next !== st.dpr) {
      st.W = w;
      st.H = h;
      st.dpr = next;
      renderer.setPixelRatio(next);
      renderer.setSize(w, h, false);
    }
    sheet.u.uRes.value.set(st.W * st.dpr, st.H * st.dpr);
    sheet.u.uDpr.value = st.dpr;
    callouts.measure();
    measureLayout(st, dom);
    path.layout(st);
    showcase.refit();
    fixed.reset();
    stages.flags.snap = true;
    kick();
  }

  /** The camera is locked to the page. Only a jump (End key, a restored position) is eased, as a lag that fades out. */
  function follow(y: number, dt: number, gap: number) {
    let moving = false;
    if (Math.abs(y - lastY) > st.H * 0.35) lag -= y - lastY;
    if (lag) {
      const q = (lagV + 11 * lag) * dt,
        d = Math.exp(-11 * dt);
      lagV = (lagV - 11 * q) * d;
      lag = (lag + q) * d;
      if (Math.abs(lag) < 0.3) lag = lagV = 0;
      else moving = true;
    }
    st.s = y + lag;
    clock += Math.min(0.05, gap / 1000);
    if (plot < 1.9) {
      intro += (dt / 1.2) * (st.s > st.H * 0.25 ? 3 : 1);
      plot = Math.min(intro, 1.25) * 1.02;
      tone = Math.max(0, Math.min(1, (intro - 0.62) / 0.42));
      if (intro > 0.95) ready = true;
      if (intro > 1.25) {
        plot = 2;
        tone = 1;
      }
      moving = true;
    }
    for (let i = 0; i < N; i++) {
      if (spring(stages.pres, stages.presV, i, i === st.sel ? 1 : 0, 10, dt))
        moving = true;
      if (spring(stages.bold, stages.boldV, i, st.hover === i ? 1 : 0, 20, dt))
        moving = true;
    }
    if (showcase.step(dt)) moving = true;
    if (pointer.coast(dt)) moving = true;
    return moving;
  }

  const covered = (y: number) => y >= st.doc.sheet && y + st.H <= st.doc.close;

  function frame(t: number) {
    const y = window.scrollY;
    if (disposed || document.hidden) return false;
    if (covered(y)) {
      st.s = lastY = y;
      lag = lagV = 0;
      last = 0;
      stages.flags.snap = true;
      return false;
    }
    // With nothing but the building work in motion the sheet runs at 30 frames a second.
    const alive = !calm && st.zone !== "story";
    if (!stages.flags.busy && !dirty && y === lastY && t - drawn < 31)
      return alive;
    const wasBusy = stages.flags.busy,
      gap = last ? t - last : 16.7,
      dt = Math.min(0.034, gap / 1000);
    last = drawn = t;
    stages.flags.busy = dirty = false;
    let moving = false;
    if (calm) {
      fixed.frame(y);
      for (let i = 0; i < N; i++) stages.bold[i] = st.hover === i ? 1 : 0;
    } else moving = follow(y, dt, gap);
    const { u } = sheet;
    u.uPlot.value = plot;
    u.uTone.value = tone;
    u.uTime.value = clock;
    u.uLife.value = calm ? 0 : 1;
    lastY = y;
    compose(y, dt);
    stages.flags.snap = false;
    sheet.life.update(clock, tone, view.axes, cranes.poses);
    sheet.upload();
    renderer.render(scene, cam);
    callouts.place(ready);
    pointer.readout();
    // A weak GPU gets fewer pixels, once per step, instead of a stuttering sheet.
    if (wasBusy && gap > 24 && gap < 120 && plot > 1.9) slow++;
    else if (slow) slow--;
    if (slow > 45 && st.dprCap > 1) {
      slow = 0;
      st.dprCap = st.dprCap > 1.5 ? 1.5 : 1;
      layout();
    }
    stages.flags.busy = stages.flags.busy || moving;
    if (!stages.flags.busy && !alive) last = 0;
    return stages.flags.busy || alive;
  }

  const off = new AbortController(),
    signal = off.signal;
  const relayout = () => {
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0;
        layout();
      });
  };
  const watch = new ResizeObserver(relayout);
  watch.observe(document.documentElement);
  watch.observe(canvas);
  document.addEventListener(
    "visibilitychange",
    () => {
      last = 0;
      kick();
    },
    { signal }
  );
  canvas.addEventListener("webglcontextlost", e => e.preventDefault(), {
    signal,
  });
  canvas.addEventListener("webglcontextrestored", relayout, { signal });
  void document.fonts.ready.then(() => {
    if (!disposed) relayout();
  });
  showcase.settle();
  layout();

  return {
    frame,
    select(i: number) {
      if (i === st.sel) return;
      const previous = items[st.sel];
      st.sel = i;
      st.hover = -1;
      showcase.fly(previous);
      kick();
    },
    approach() {
      if (st.zone === "show") {
        showcase.approach();
        kick();
      }
    },
    hover: pointer.setHover,
    turnTo(value: number) {
      st.turn = around(value);
      pointer.stop();
      kick();
    },
    info: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      dpr: st.dpr,
    }),
    dispose() {
      disposed = true;
      cancelAnimationFrame(pending);
      off.abort();
      watch.disconnect();
      pointer.dispose();
      fixed.dispose();
      dom.labels.replaceChildren();
      sheet.dispose();
      renderer.dispose();
    },
  };
}
export type SceneHandle = ReturnType<typeof mountScene>;
