import type { Translate } from "@evinvest/i18n";
import { Plus } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";

import { resolveImageSrc, type BuildingImage } from "@/entities/building";

import type { Mark } from "../model/content";
import { imageLabel } from "../model/image-label";
import { OpenPicture } from "./viewer";

/** A picture pinned on the sheet: what it is, the frame that opens it, the caption. */
export function Print({
  image,
  t,
  sizes,
  marks = [],
  lead = false,
  className,
}: {
  image: BuildingImage;
  t: Translate;
  sizes: string;
  marks?: Mark[];
  lead?: boolean;
  className: string;
}) {
  const label = imageLabel(image, t);
  const ratio = { "--r": image.width / image.height } as CSSProperties;
  return (
    <figure className={className} data-print style={ratio}>
      <p className="dim">{label}</p>
      <OpenPicture
        id={image.id}
        label={t("building.open", "Open full screen: {alt}", {
          alt: image.alt,
        })}
      >
        <span className="view">
          <span className="wipe">
            <span className={lead ? "drift" : "still"}>
              <Image
                src={resolveImageSrc(image.src)}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes={sizes}
                priority={lead}
              />
            </span>
          </span>
          {marks.map(mark => (
            <span
              key={mark.text}
              className={mark.left ? "mk l" : "mk"}
              style={{ left: `${mark.x}%`, top: `${mark.y}%` }}
              aria-hidden="true"
            >
              <b>{mark.text}</b>
            </span>
          ))}
        </span>
        <span className="zoom" aria-hidden="true">
          <Plus />
        </span>
      </OpenPicture>
      <figcaption className="cap" data-pop>
        <b>{label}.</b> {image.caption}
        <span className="credit">{image.credit}</span>
      </figcaption>
    </figure>
  );
}
