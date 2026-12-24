"use client";

import dynamic from "next/dynamic";
import type { FC } from "react";

import type { SheetItem } from "../model";

// three and Lenis load after the text is on screen.
const SurveyRuntime = dynamic(() => import("./survey-runtime"), { ssr: false });

export const SurveyStage: FC<{ items: SheetItem[] }> = ({ items }) => (
  <SurveyRuntime items={items} />
);
