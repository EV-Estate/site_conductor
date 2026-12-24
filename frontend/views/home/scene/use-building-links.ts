"use client";

// Opening a building page: the camera leans in and the sheet fades to paper.
import { animate } from "motion";
import { useRouter } from "next/navigation";
import { useEffect, type RefObject } from "react";

import { DUR, EASE } from "@/shared/ui/motion";

import type { SceneHandle } from "./gl/mount";

export function useBuildingLinks(
  anchor: RefObject<HTMLElement | null>,
  veil: RefObject<HTMLElement | null>,
  scene: RefObject<SceneHandle | null>,
  calm: boolean
) {
  const router = useRouter();
  useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>(".survey");
    const cover = veil.current;
    if (!root || !cover || calm) return;
    const onClick = (e: MouseEvent) => {
      const link =
        e.target instanceof Element
          ? e.target.closest<HTMLAnchorElement>("a[data-open]")
          : null;
      if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      e.preventDefault();
      scene.current?.approach();
      void animate(
        cover,
        { opacity: 1 },
        { duration: DUR.fast, ease: EASE.out }
      ).then(() => router.push(link.pathname));
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [anchor, veil, scene, calm, router]);
}
