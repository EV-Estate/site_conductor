"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ComponentProps, type CSSProperties } from "react";

/**
 * A picture that says so when it cannot load: the files belong to analytics,
 * which deploys on its own, so a record can name one that is not there yet.
 */
export function SheetImage({
  missing,
  alt,
  ...props
}: ComponentProps<typeof Image> & { missing: string }) {
  const [failed, setFailed] = useState<ImageProps["src"]>();
  if (failed === props.src)
    return (
      <span
        className="lost"
        style={
          { "--lost": `${props.width} / ${props.height}` } as CSSProperties
        }
      >
        {missing}
      </span>
    );
  return <Image {...props} alt={alt} onError={() => setFailed(props.src)} />;
}
