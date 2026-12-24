import type { Translate } from "@evinvest/i18n";
import type { ReactNode } from "react";

import { stepCopy } from "../model/step-copy";
import type { DiagramKind } from "../model/use-diagram";
import { StepFigure } from "./step-figure";

type Props = { kind: DiagramKind; t: Translate; children: ReactNode };

export function Step({ kind, t, children }: Props) {
  const { title, label, rest, words } = stepCopy(kind, t);
  return (
    <li>
      <StepFigure kind={kind} label={label} rest={rest} words={words}>
        {children}
      </StepFigure>
      <h3>{title}</h3>
    </li>
  );
}
