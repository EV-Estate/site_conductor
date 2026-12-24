"use client";

// On a phone the card peeks from the bottom; drag or tap the handle to open it.
import { animate } from "motion";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";

import { useCalm, useWide } from "../../../scene/use-media";

const SHEET = { type: "spring", stiffness: 340, damping: 36 } as const;

/** How far the folded sheet sits below its open position. */
const room = (card: HTMLElement) =>
  card.offsetHeight -
  (card.querySelector<HTMLElement>(".sv-peek")?.offsetHeight ?? 0);

export function useBottomSheet(card: RefObject<HTMLElement | null>) {
  const [up, setUp] = useState(false);
  const wide = useWide();
  const calm = useCalm();
  const from = useRef<number | null>(null);
  const moved = useRef(false);

  const place = (node: HTMLElement, open: boolean, soft: boolean) =>
    animate(
      node,
      { y: wide || open ? 0 : room(node) },
      soft && !calm ? SHEET : { duration: 0 }
    );
  const rest = useEffectEvent(place);

  useEffect(() => {
    const node = card.current;
    if (!node) return;
    rest(node, up, true);
    const watch = new ResizeObserver(() => rest(node, up, false));
    watch.observe(node);
    return () => watch.disconnect();
  }, [card, up, wide]);

  // The sheet folds when the section leaves the screen.
  useEffect(() => {
    const node = card.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setUp(false);
    });
    watch.observe(node);
    return () => watch.disconnect();
  }, [card]);

  return {
    up: up && !wide,
    folded: !wide && !up,
    onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || !up || wide) return;
      setUp(false);
      card.current?.querySelector<HTMLElement>(".sv-grab")?.focus();
    },
    grab: {
      onClick: () => {
        if (!moved.current) setUp(open => !open);
      },
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        from.current = e.clientY;
        moved.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e: PointerEvent) => {
        if (from.current === null || !card.current) return;
        const d = e.clientY - from.current;
        if (Math.abs(d) > 5) moved.current = true;
        if (moved.current)
          animate(
            card.current,
            {
              y: Math.max(
                0,
                Math.min(room(card.current), (up ? 0 : room(card.current)) + d)
              ),
            },
            { duration: 0 }
          );
      },
      onPointerUp: (e: PointerEvent) => {
        if (from.current === null) return;
        const d = e.clientY - from.current;
        from.current = null;
        if (!moved.current) return;
        const next = Math.abs(d) > 40 ? d < 0 : up;
        setUp(next);
        if (card.current) place(card.current, next, true);
      },
      onPointerCancel: () => {
        from.current = null;
        if (card.current) place(card.current, up, true);
      },
    },
  };
}
