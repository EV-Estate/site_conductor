import type { ReactNode } from "react";

export function Fact({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <div className="cell">
      <i className="hr" />
      <i className="vr" />
      <dt data-rise>{name}</dt>
      <dd data-rise>{children}</dd>
    </div>
  );
}
