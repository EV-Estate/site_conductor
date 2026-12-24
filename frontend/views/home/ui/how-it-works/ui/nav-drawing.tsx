import type { Translate } from "@evinvest/i18n";

export function NavDrawing({ t }: { t: Translate }) {
  return (
    <svg className="dg" viewBox="0 0 320 240" aria-hidden="true">
      <path data-ink d="M36 22V178H300" />
      <path
        className="thin dash"
        data-fade
        d="M36 138H300M36 98H300M36 58H300"
      />
      <text x="44" y="30" data-fade>
        {t("home.how.nav.axis", "NAV")}
      </text>
      <g transform="translate(0 -8)">
        <path
          className="curve"
          data-t="line"
          d="M36 150C58 146 66 158 86 148S116 122 136 128S166 134 184 112S214 96 232 104S268 84 292 72"
        />
        <g className="level">
          <path className="accent" d="M36 0l-9-5v10Z" />
        </g>
        <g className="pen">
          <path className="solid" d="M0 0L7-15L22-30L29-23L14-8Z" />
          <path d="M7-15L14-8" />
        </g>
      </g>
      <g data-t="report">
        <g data-pop>
          <path className="solid" d="M98 190H112V208H98Z" />
          <path className="thin" d="M101 195H109M101 199H109M101 203H106" />
        </g>
        <text x="105" y="226" textAnchor="middle" data-fade>
          {t("home.how.nav.report_label", "Report")}
        </text>
      </g>
      <g data-t="report">
        <g data-pop>
          <path className="solid" d="M218 190H232V208H218Z" />
          <path className="thin" d="M221 195H229M221 199H229M221 203H226" />
        </g>
      </g>
      <g data-t="payout">
        <g data-pop>
          <path className="arrow" d="M165 189V208M159 202L165 208L171 202" />
        </g>
        <text x="165" y="226" textAnchor="middle" data-fade>
          {t("home.how.nav.payout_label", "Payout")}
        </text>
      </g>
      <g data-t="payout">
        <g data-pop>
          <path className="arrow" d="M285 189V208M279 202L285 208L291 202" />
        </g>
      </g>
      <path className="hit plot" d="M20 14H316V236H20Z" />
      <circle className="dot" opacity={0} cx="105" cy="199" r="9" />
      <circle className="dot" opacity={0} cx="165" cy="199" r="9" />
    </svg>
  );
}
