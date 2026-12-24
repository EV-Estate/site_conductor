import type { FC } from "react";

export const Arrow: FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className ? `sv-arr ${className}` : "sv-arr"}
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path d="M2 8h11M9 4l4 4-4 4" />
  </svg>
);
