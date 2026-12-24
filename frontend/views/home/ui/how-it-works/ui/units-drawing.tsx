import type { Translate } from "@evinvest/i18n";

import { CELLS, FILL_ORDER } from "../model/cells";

export function UnitsDrawing({ t }: { t: Translate }) {
  return (
    <svg className="dg" viewBox="0 0 320 240" aria-hidden="true">
      <g data-t="nav">
        <path className="hit" d="M16 6H160V50H16Z" />
        <path className="thin" data-ink d="M34 32H128" />
        <path className="accent" data-fade d="M34 32l-5-8h10Z" />
        <text x="46" y="24" data-fade>
          {t("home.how.units.nav_label", "Posted NAV")}
        </text>
        <path className="thin dash" data-fade d="M34 32V104" />
      </g>
      <g data-t="unit" className="plate">
        <path
          className="solid"
          data-ink
          d="M23 110L225.5 50L302 122L99.5 182Z"
        />
        <path
          data-ink
          d="M23 110L23 121L99.5 193L302 133L302 122M99.5 182L99.5 193"
        />
        {CELLS.map(d => (
          <path key={d} className="cell-o" d={d} />
        ))}
        {FILL_ORDER.map(d => (
          <path key={d} className="fillin" opacity={0} d={d} />
        ))}
      </g>
      <g data-t="sub">
        <g className="tag3">
          <circle className="dot" opacity={0} cx="0" cy="28" r="9" />
          <path className="hit" d="M-34 2H34V46H-34Z" />
          <path className="thin" data-ink d="M0 3V18" />
          <text y="33" textAnchor="middle" data-fade>
            {t("home.how.units.tag", "Units")} <tspan className="n">0</tspan>
          </text>
        </g>
      </g>
      <circle className="dot" opacity={0} cx="34" cy="27" r="9" />
      <circle className="dot" opacity={0} cx="162" cy="116" r="9" />
    </svg>
  );
}
