import type { ReactNode } from "react";

/** One cell of the footer's title block, with the two rules that draw itself. */
export function FooterCell({
  label,
  labelHidden = false,
  className,
  children,
}: {
  label: string;
  /** The label names the cell for a screen reader only. */
  labelHidden?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className ? `ftr-cell ${className}` : "ftr-cell"}>
      <i className="hr" />
      <i className="vr" />
      <dt
        className={labelHidden ? "sr-only" : undefined}
        data-rise={labelHidden ? undefined : true}
      >
        {label}
      </dt>
      <dd data-rise>{children}</dd>
    </div>
  );
}
