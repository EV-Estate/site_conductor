"use client";

import { Button, Dialog, DialogContent, DialogTitle } from "@evinvest/uikit";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useState } from "react";

import { BoxView } from "./box-view";

export type BoxPicture = {
  id: string;
  src: string;
  alt: string;
  label: string;
  caption: string;
  credit: string;
  /** Shown instead of a picture that cannot load. */
  missing: string;
  /** "2 of 3", already in the reader's language. */
  count: string;
};
export type BoxLabels = {
  title: string;
  previous: string;
  next: string;
  close: string;
};

export function Box({
  pictures,
  labels,
  index,
  onIndex,
  origin,
}: {
  pictures: BoxPicture[];
  labels: BoxLabels;
  index: number | null;
  onIndex: (index: number | null) => void;
  /** Where the clicked picture sits on the page. */
  origin?: DOMRect;
}) {
  // The last shown picture stays in place while the dialog fades out.
  const [seen, setSeen] = useState({ at: 0, from: 0 });
  if (index !== null && index !== seen.at) setSeen({ at: index, from: 0 });
  const picture = pictures[index ?? seen.at];
  const many = pictures.length > 1;
  const step = (by: 1 | -1) => {
    if (!many || index === null) return;
    const next = (index + by + pictures.length) % pictures.length;
    setSeen({ at: next, from: by });
    onIndex(next);
  };
  if (!picture) return null;

  return (
    <Dialog open={index !== null} onOpenChange={open => !open && onIndex(null)}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="survey light bld-box top-0 left-0 z-[70] h-dvh w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 p-0 sm:max-w-none"
        onKeyDown={e => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
          else return;
          e.preventDefault();
        }}
      >
        <DialogTitle className="sr-only">{labels.title}</DialogTitle>
        <div className="box-bar">
          <span aria-live="polite">{picture.count}</span>
          <div className="box-nav">
            {many && (
              <>
                <Button
                  variant="ghost"
                  icon
                  aria-label={labels.previous}
                  onClick={() => step(-1)}
                >
                  <ArrowLeft aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  icon
                  aria-label={labels.next}
                  onClick={() => step(1)}
                >
                  <ArrowRight aria-hidden />
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              icon
              aria-label={labels.close}
              onClick={() => onIndex(null)}
            >
              <X aria-hidden />
            </Button>
          </div>
        </div>
        <BoxView
          key={picture.id}
          picture={picture}
          from={seen.from}
          origin={origin}
          onStep={many ? step : undefined}
        />
        <p className="cap">
          <b>{picture.label}.</b> {picture.caption}
          <span className="credit">{picture.credit}</span>
        </p>
      </DialogContent>
    </Dialog>
  );
}
