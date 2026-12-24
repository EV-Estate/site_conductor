"use client";

import { useRef, type FC } from "react";

import type { SheetItem } from "../../../scene/model";
import { BuildingCard } from "./building-card";
import { BuildingList } from "./building-list";
import { useShowcaseEntrance } from "./use-showcase-entrance";

export const Showcase: FC<{ items: SheetItem[]; title: string }> = ({
  items,
  title,
}) => {
  const heading = useRef<HTMLHeadingElement>(null);
  useShowcaseEntrance(heading);
  if (items.length === 0) return null;
  return (
    <>
      <div data-survey="index-title" className="sv-index-title">
        <h2 ref={heading} id="sv-index-title">
          {title}
        </h2>
      </div>
      <BuildingList items={items} />
      <BuildingCard items={items} />
    </>
  );
};
