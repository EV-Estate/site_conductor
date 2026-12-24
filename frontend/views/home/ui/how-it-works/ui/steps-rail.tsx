"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { SheetEntrance } from "@/shared/ui/sheet-entrance";
import { reducedMotion } from "../model/diagram";

const Explored = createContext<() => void>(() => {});
/** Tells the section that a drawing has been used, so the hint can go. */
export const useExplored = () => useContext(Explored);

type Props = {
  title: string;
  hint: string;
  dots: string[];
  children: ReactNode;
};

/** Three steps side by side; on a phone, one per slide with its dots. */
export function StepsRail({ title, hint, dots, children }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const [used, setUsed] = useState(false);
  const [current, setCurrent] = useState(0);
  const explored = useCallback(() => setUsed(true), []);

  const gap = () => {
    const [first, second] = Array.from(
      list.current?.children ?? []
    ) as HTMLElement[];
    return first && second ? second.offsetLeft - first.offsetLeft : 0;
  };
  const show = (index: number) =>
    list.current?.scrollTo({
      left: gap() * index,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  const mark = () => {
    const step = gap();
    if (step)
      setCurrent(
        Math.max(
          0,
          Math.min(
            dots.length - 1,
            Math.round((list.current?.scrollLeft ?? 0) / step)
          )
        )
      );
  };

  return (
    <Explored.Provider value={explored}>
      <SheetEntrance className="how-top">
        <h2>{title}</h2>
        {/* The wrapper rises; the line inside fades once a drawing is used. */}
        <p className="hint" data-rise aria-hidden="true">
          <span data-used={used}>{hint}</span>
        </p>
      </SheetEntrance>
      <SheetEntrance>
        <ol ref={list} className="steps3" onScroll={mark}>
          {children}
        </ol>
      </SheetEntrance>
      <div className="dots">
        {dots.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            aria-current={i === current}
            onClick={() => show(i)}
          />
        ))}
      </div>
    </Explored.Provider>
  );
}
