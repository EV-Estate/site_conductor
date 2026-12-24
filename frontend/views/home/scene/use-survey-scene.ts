"use client";

// One ticker: Lenis moves the page, then the scene draws the same position in the
// same frame.
import Lenis from "lenis";
import { useEffect, useRef, type RefObject } from "react";

import { BUILDING_SLUGS } from "@/entities/building";

import { findSurveyDom } from "./dom";
import type { SceneHandle } from "./gl/mount";
import type { SheetItem } from "./model";
import { useSurveyStore } from "./store";
import { useSceneCopy } from "./use-scene-copy";

type Layers = {
  canvas: RefObject<HTMLCanvasElement | null>;
  labels: RefObject<HTMLDivElement | null>;
  readout: RefObject<HTMLDivElement | null>;
};

/** A visitor who asked for less data gets the printed poster. */
const lean = () =>
  ("connection" in navigator &&
    (navigator.connection as { saveData?: boolean }).saveData === true) ||
  window.matchMedia("(prefers-reduced-data: reduce)").matches ||
  !("WebGL2RenderingContext" in window);

export function useSurveyScene(
  items: SheetItem[],
  layers: Layers,
  calm: boolean
) {
  const handle = useRef<SceneHandle | null>(null);
  const copy = useSceneCopy();

  useEffect(() => {
    const canvas = layers.canvas.current,
      labels = layers.labels.current,
      readout = layers.readout.current;
    const root = canvas?.closest<HTMLElement>(".survey");
    if (!canvas || !labels || !readout || !root) return;
    let gone = false,
      raf = 0,
      idle = true;
    const lenis = calm
      ? null
      : new Lenis({
          lerp: 0.1,
          smoothWheel: true,
          syncTouch: false,
          autoRaf: false,
          anchors: true,
        });
    const tick = (t: number) => {
      raf = 0;
      // Lenis measures time between its frames, so after a rest it must not see the whole pause as one step.
      if (idle && lenis) lenis.time = t - 16.7;
      lenis?.raf(t);
      const more = handle.current?.frame(t),
        gliding = lenis?.isScrolling === "smooth";
      idle = !gliding;
      if (more || gliding) wake();
    };
    const wake = () => {
      if (!gone) raf ||= requestAnimationFrame(tick);
    };
    const off = new AbortController();
    lenis?.on("virtual-scroll", wake);
    lenis?.on("scroll", wake);
    window.addEventListener("scroll", wake, {
      passive: true,
      signal: off.signal,
    });
    document.addEventListener(
      "visibilitychange",
      () => {
        idle = true;
        wake();
      },
      { signal: off.signal }
    );
    wake();

    const store = useSurveyStore.getState;
    const flat = () => {
      root.dataset.scene = "flat";
    };
    const start = async () => {
      // The drawing indexes all seven buildings, so partial data keeps the poster.
      const dom = findSurveyDom(root, { canvas, labels, readout });
      if (lean() || items.length !== BUILDING_SLUGS.length || !dom)
        return flat();
      try {
        const { mountScene } = await import("./gl/mount");
        if (gone) return;
        handle.current = mountScene({
          items,
          dom,
          copy,
          calm,
          wake,
          selected: store().selected,
          turn: store().turn.value,
          onPick: selected => store().set({ selected }),
          onHover: hover => store().set({ hover }),
          onTurn: value => store().set({ turn: { value, from: "scene" } }),
          onZone: zone => store().set({ zone }),
          onBeat: beat => store().set({ beat }),
          onLeave: left => store().set({ gone: left }),
        });
        root.dataset.scene = "drawn";
        wake();
      } catch (error) {
        console.warn("The 3D drawing is off:", error);
        flat();
      }
    };
    void start();

    const unsubscribe = useSurveyStore.subscribe((next, previous) => {
      const scene = handle.current;
      if (!scene) return;
      if (next.selected !== previous.selected) scene.select(next.selected);
      if (next.listHover !== previous.listHover) scene.hover(next.listHover);
      if (next.turn !== previous.turn && next.turn.from === "band")
        scene.turnTo(next.turn.value);
    });

    return () => {
      gone = true;
      unsubscribe();
      off.abort();
      cancelAnimationFrame(raf);
      lenis?.destroy();
      handle.current?.dispose();
      handle.current = null;
      delete root.dataset.scene;
    };
  }, [items, copy, calm, layers.canvas, layers.labels, layers.readout]);

  return handle;
}
