// Renders public/opengraph-image.png — the social preview card — from SITE copy,
// the brand tokens and the site's monogram, so it can no longer drift from the site
// the way the hand-exported Figma PNG it replaces did. Wired into prebuild and
// the flake's image buildPhase; the output is committed so a checkout serves the
// card without a build.
//
// Satori (bundled in next/og) is not a browser: only flexbox lays out, every box
// with more than one child needs an explicit `display: flex`, and it cannot read
// variable fonts — hence the pinned static instances in scripts/og-fonts/. They
// are cut from the same faces the site loads (application/styles/fonts, see its
// README) with, per weight:
//
//   fonttools varLib.instancer <face>-Variable.woff2 opsz=32 wght=400 -o inst.ttf
//   fonttools subset inst.ttf --unicodes=U+0020-007E,U+00A0,U+00B7,U+2013,U+2014,U+2018-201D,U+2026
//
// The card's charset is fixed English copy, so the site's much wider coverage
// (Vietnamese, Greek, Cyrillic) is deliberately not carried here.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ImageResponse } from "next/og.js";

import { SITE } from "../shared/config/site";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const font = (file: string) =>
  readFileSync(path.join(root, "scripts/og-fonts", file));

const INK = "#0d0d0f";
const HAIRLINE = "rgba(13,13,15,0.28)";
const headline = SITE.tagline.charAt(0).toUpperCase() + SITE.tagline.slice(1);

// The site's monogram (shared/ui/brand-mark.tsx): satori draws SVG only from an
// image source, so it cannot take the component.
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 307 132" fill="${INK}"><path d="M192 130.678 125.5.5h38.784l51 100.5 51-100.5h39l-66.5 130.178H192Z"/><path d="M.5 130.678h167.216L155.109 106H34.216V75h105.057l-11.749-23H34.216V25.5l79.515-.5L101.216.5H.5v130.178Z"/></svg>`;

// A sheet of the site: paper, one ruled frame, ink.
const card = (
  <div
    style={{
      display: "flex",
      width: 1200,
      height: 630,
      padding: 40,
      backgroundColor: SITE.theme.mist,
      fontFamily: "Inter",
      color: INK,
    }}
  >
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        flexGrow: 1,
        padding: "48px 52px",
        border: `1px solid ${HAIRLINE}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- satori rasterises <img>, not next/image */}
        <img
          src={`data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`}
          width={112}
          height={48}
          alt=""
        />
        <div style={{ marginLeft: 24, fontSize: 48 }}>Estate</div>
      </div>
      <div
        style={{
          display: "flex",
          width: 900,
          fontSize: 68,
          fontWeight: 700,
          letterSpacing: -2,
          lineHeight: 1.08,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          display: "flex",
          width: 880,
          fontSize: 27,
          lineHeight: 1.4,
        }}
      >
        {SITE.description}
      </div>
    </div>
  </div>
);

const png = await new ImageResponse(card, {
  width: 1200,
  height: 630,
  fonts: [
    {
      name: "Inter",
      data: font("Inter-Regular.ttf"),
      weight: 400,
      style: "normal",
    },
    {
      name: "Inter",
      data: font("Inter-Bold.ttf"),
      weight: 700,
      style: "normal",
    },
  ],
}).arrayBuffer();

const out = path.join(root, "public/opengraph-image.png");
writeFileSync(out, Buffer.from(png));
console.log(`og: wrote ${out} (${png.byteLength} bytes)`);
