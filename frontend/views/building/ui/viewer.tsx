"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Box, type BoxLabels, type BoxPicture } from "./box";

const OpenContext = createContext<(id: string, opener: HTMLElement) => void>(
  () => {}
);

export function Viewer({
  pictures,
  labels,
  children,
}: {
  pictures: BoxPicture[];
  labels: BoxLabels;
  children: ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [origin, setOrigin] = useState<DOMRect>();
  const open = (id: string, element: HTMLElement) => {
    opener.current = element;
    setOrigin(element.querySelector("img")?.getBoundingClientRect());
    setIndex(
      Math.max(
        0,
        pictures.findIndex(p => p.id === id)
      )
    );
  };

  // There is one dialog for many openers, so the dialog cannot know which to return to.
  useEffect(() => {
    if (index === null) opener.current?.focus({ preventScroll: true });
  }, [index]);

  return (
    <OpenContext.Provider value={open}>
      {children}
      <Box
        pictures={pictures}
        labels={labels}
        index={index}
        origin={origin}
        onIndex={setIndex}
      />
    </OpenContext.Provider>
  );
}

export function OpenPicture({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  const open = useContext(OpenContext);
  return (
    <button
      type="button"
      className="frame"
      aria-label={label}
      onClick={e => open(id, e.currentTarget)}
    >
      {children}
    </button>
  );
}
