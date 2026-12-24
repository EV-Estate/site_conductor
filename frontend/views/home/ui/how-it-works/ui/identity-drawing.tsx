/** An identity card, a passkey and the "ready" seal. Schematic: no real values. */
export function IdentityDrawing() {
  return (
    <svg className="dg" viewBox="0 0 320 240" aria-hidden="true">
      <g data-t="check">
        <path className="solid" data-ink d="M40 40H240V168H40Z" />
        <path data-ink d="M56 58H108V122H56Z" />
        <path
          data-ink
          d="M82 70a11 11 0 1 1-.01 0M61 122c2-17 10-25 21-25s19 8 21 25"
        />
        <path className="thin" data-ink d="M126 70H206" />
        <path className="thin" data-ink d="M126 88H196" />
        <path className="thin" data-ink d="M126 106H206" />
        <path
          className="thin"
          data-ink
          d="M56 148c7-11 11 8 19-2s10 7 18-1 8 3 14 1h20"
        />
      </g>
      <g data-t="key">
        <path className="hit" d="M196 164H316V228H196Z" />
        <g data-key>
          <path
            className="solid"
            data-ink
            d="M222 172a16 16 0 1 1-.01 0M238 184H304V192H296V200H288V192H280V198H273V192H236.5"
          />
          <path data-ink d="M222 183a5 5 0 1 1-.01 0" />
        </g>
      </g>
      <g data-t="ready">
        <circle className="hit" cx="240" cy="40" r="30" />
        <circle className="seal" cx="240" cy="40" r="19" />
        <path className="tick" d="M231 40.5L237.5 47L250 33.5" />
      </g>
      <circle className="dot" opacity={0} cx="82" cy="90" r="9" />
      <circle className="dot" opacity={0} cx="290" cy="188" r="9" />
      <circle className="dot" opacity={0} cx="240" cy="40" r="9" />
    </svg>
  );
}
