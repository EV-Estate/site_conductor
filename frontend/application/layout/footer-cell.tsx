import type { ReactNode } from "react";

/** One ruled cell of the footer's title block. The grid's gap draws the rules. */
export function FooterCell({
  label,
  className = "",
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`bg-ink px-2.5 py-2.5 md:px-5 md:py-3 ${className}`}>
      {label && <p className="mb-0.5 text-xs text-muted/75">{label}</p>}
      {children}
    </div>
  );
}
