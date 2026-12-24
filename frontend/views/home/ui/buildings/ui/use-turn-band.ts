"use client";

// The band is a ruler of degrees that runs under a fixed index.
import { animate, inView, type AnimationPlaybackControls } from "motion";
import { useCallback, useEffect, useRef } from "react";

import { HOME_TURN, useSurveyStore } from "../../../scene/store";

export const DEG = 4; // px per degree
const nearest = (a: number, v: number) => a + Math.round((v - a) / 360) * 360;

export function useTurnBand(label: string, degrees: (n: number) => string) {
  const band = useRef<HTMLDivElement>(null);
  const scale = useRef<SVGSVGElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const goHome = useRef<() => void>(() => {});

  useEffect(() => {
    const node = band.current,
      ruler = scale.current,
      text = word.current;
    if (!node || !ruler || !text) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const store = useSurveyStore.getState;
    let v = store().turn.value,
      aim = v,
      turning = false,
      run: AnimationPlaybackControls | null = null,
      wheelEnd = 0;
    let held: {
      x: number;
      v: number;
      lx: number;
      t: number;
      speed: number;
    } | null = null;

    const paint = () => {
      const a = ((v % 360) + 360) % 360,
        n = Math.round(a) % 360;
      ruler.style.transform = `translateX(${-(a + 60) * DEG}px)`;
      node.setAttribute("aria-valuenow", String(n));
      node.setAttribute("aria-valuetext", degrees(n));
      text.textContent = turning ? `${n}°` : label;
    };
    const set = (x: number) => {
      v = x;
      paint();
      store().set({ turn: { value: v, from: "band" } });
    };
    let used = false;
    const busy = (on: boolean) => {
      used ||= on;
      turning = on;
      node.closest(".sv-orbit")?.toggleAttribute("data-turning", on);
      paint();
    };
    const stop = () => {
      run?.stop();
      run = null;
    };
    const go = (to: number, velocity = 0) => {
      stop();
      aim = to;
      set(v); // ends any glide of the drawing first
      if (still) {
        set(to);
        return busy(false);
      }
      const mine = (run = animate(v, to, {
        type: "spring",
        stiffness: 110,
        damping: 19,
        velocity,
        onUpdate: set,
      }));
      void mine.then(() => {
        if (run === mine) {
          run = null;
          busy(false);
        }
      });
    };
    const settle = (speed = 0) =>
      go(Math.round((v + speed * 0.22) / 10) * 10, speed);
    goHome.current = () => {
      busy(true);
      go(nearest(HOME_TURN, v));
    };

    const off = new AbortController(),
      signal = off.signal;
    node.addEventListener(
      "pointerdown",
      e => {
        if (e.button) return;
        stop();
        held = { x: e.clientX, v, lx: e.clientX, t: e.timeStamp, speed: 0 };
        node.setPointerCapture(e.pointerId);
        busy(true);
      },
      { signal }
    );
    node.addEventListener(
      "pointermove",
      e => {
        if (!held) return;
        const dt = Math.max(8, e.timeStamp - held.t) / 1000;
        held.speed =
          held.speed * 0.6 - ((e.clientX - held.lx) / DEG / dt) * 0.4;
        held.lx = e.clientX;
        held.t = e.timeStamp;
        set(held.v - (e.clientX - held.x) / DEG);
      },
      { signal }
    );
    node.addEventListener(
      "pointerup",
      e => {
        if (!held) return;
        const h = held;
        held = null;
        settle(
          e.timeStamp - h.t > 80 ? 0 : Math.max(-400, Math.min(400, h.speed))
        );
      },
      { signal }
    );
    node.addEventListener(
      "pointercancel",
      () => {
        if (held) {
          held = null;
          settle();
        }
      },
      { signal }
    );
    node.addEventListener(
      "wheel",
      e => {
        const d = e.shiftKey
          ? e.deltaX || e.deltaY
          : Math.abs(e.deltaX) > Math.abs(e.deltaY)
            ? e.deltaX
            : 0;
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        stop();
        busy(true);
        set(v + d / DEG);
        window.clearTimeout(wheelEnd);
        wheelEnd = window.setTimeout(settle, 160);
      },
      { passive: false, signal }
    );
    node.addEventListener(
      "keydown",
      e => {
        const d = (
          { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 } as Record<
            string,
            number
          >
        )[e.key];
        if (d) {
          e.preventDefault();
          const from = run ? aim : v;
          busy(true);
          go(from + d);
        } else if (e.key === "Home") {
          e.preventDefault();
          goHome.current();
        }
      },
      { signal }
    );
    node.addEventListener("dblclick", () => goHome.current(), { signal });

    // The scene turned the drawing itself: the band follows.
    const unsubscribe = useSurveyStore.subscribe((next, previous) => {
      if (next.turn === previous.turn || next.turn.from !== "scene") return;
      stop();
      used = true;
      v = aim = next.turn.value;
      busy(false);
    });
    // Once, a small swing shows that the band can be dragged.
    let hint = 0;
    const unwatch = still
      ? undefined
      : inView(
          node,
          () => {
            unwatch?.();
            hint = window.setTimeout(() => {
              if (used || run) return;
              const mine = (run = animate(
                v,
                [HOME_TURN, HOME_TURN + 8, HOME_TURN - 5, HOME_TURN],
                {
                  duration: 1.9,
                  times: [0, 0.35, 0.7, 1],
                  ease: "easeInOut",
                  onUpdate: set,
                }
              ));
              void mine.then(() => {
                if (run === mine) run = null;
              });
            }, 1200);
          },
          { amount: 1 }
        );
    paint();
    return () => {
      unwatch?.();
      window.clearTimeout(hint);
      off.abort();
      unsubscribe();
      stop();
      window.clearTimeout(wheelEnd);
    };
  }, [label, degrees]);

  const home = useCallback(() => goHome.current(), []);
  return { band, scale, word, home };
}
