"use client";

import { useT } from "@evinvest/i18n/react";
import { motion } from "motion/react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { nextPart, partOf } from "../model/parts";
import { useDiagram, type DiagramKind } from "../model/use-diagram";
import { useExplored } from "./steps-rail";

type Props = {
  kind: DiagramKind;
  /** The drawing's text alternative and keyboard help. */
  label: string;
  /** Caption while no part is in hand. */
  rest: string;
  words: Record<string, string>;
  children: ReactNode;
};

export function StepFigure({ kind, label, rest, words, children }: Props) {
  const t = useT();
  const figure = useRef<HTMLDivElement>(null);
  const captionId = useId();
  const explored = useExplored();
  const [part, setPart] = useState("");
  const [units, setUnits] = useState<number>();
  const say = useCallback(
    (next: string) => {
      if (next) explored();
      setPart(next);
    },
    [explored]
  );
  const diagram = useDiagram(kind, figure, say);

  useEffect(() => {
    figure.current
      ?.querySelectorAll<SVGElement>("[data-t]")
      .forEach(node => node.classList.toggle("on", node.dataset.t === part));
  }, [part]);

  // A tap beside every part keeps the current one; a mouse beside them lets go.
  const pick = (event: MouseEvent) => {
    const touch =
      (event.nativeEvent as globalThis.PointerEvent).pointerType === "touch";
    say(partOf(event.target) ?? (touch ? part : ""));
  };
  const hover = (event: PointerEvent) => {
    if (event.pointerType !== "touch") pick(event);
  };

  function onKeyDown(event: KeyboardEvent) {
    const x = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const y = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const move = x ?? y;
    if (!move) return;
    event.preventDefault();
    if (x && diagram.current?.step) {
      const amount = diagram.current.step(x);
      if (typeof amount === "number") setUnits(amount);
      return;
    }
    say(nextPart(figure.current, part, move));
  }

  const caption = words[part] ?? rest;
  return (
    <>
      <div
        ref={figure}
        className="fig"
        tabIndex={0}
        role="group"
        aria-label={label}
        aria-describedby={captionId}
        onKeyDown={onKeyDown}
        onBlur={() => say("")}
      >
        <div
          onPointerMove={hover}
          onClick={pick}
          onPointerLeave={event => event.pointerType !== "touch" && say("")}
        >
          {children}
        </div>
        <span className="sr-only" aria-live="polite">
          {units !== undefined &&
            t(
              "home.how.units.said",
              "{count, plural, one {# unit} other {# units}}",
              { count: units }
            )}
        </span>
      </div>
      <p className="cap3" id={captionId} aria-live="polite" data-rise>
        <motion.span
          key={caption}
          // The server renders the resting caption, so it must not start hidden.
          initial={part ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {caption}
        </motion.span>
      </p>
    </>
  );
}
