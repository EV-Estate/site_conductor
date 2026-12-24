type Props = {
  className: "f1" | "f2";
  name: string;
  /** What a screen reader says instead of the symbols. */
  spoken: string;
  figure: {
    value: number;
    text: string;
    locale: string;
    prefix?: string;
    suffix?: string;
  };
  note: string;
};

export function BigFigure({ className, name, spoken, figure, note }: Props) {
  return (
    <div className={`cell ${className}`}>
      <i className="hr" />
      {/* The first figure opens the grid, so it has no divider on its left. */}
      {className === "f2" && <i className="vr" />}
      <dt data-rise>{name}</dt>
      <dd className="big" data-rise>
        <span aria-hidden="true">
          {figure.prefix}
          <span data-count={figure.value} data-locale={figure.locale}>
            {figure.text}
          </span>
          {figure.suffix}
        </span>
        <span className="sr-only">{spoken}</span>
      </dd>
      <dd data-rise>{note}</dd>
    </div>
  );
}
