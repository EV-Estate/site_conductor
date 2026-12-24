import { expect, test, type Page } from "@playwright/test";

import { isolateNetwork } from "./support/network";
import { disableWebgl } from "./support/no-webgl";

// One visual-regression baseline per screen of the site. `name` names the file
// (__screenshots__/<name>.png, mobile: __screenshots__/mobile/<name>.png).
//
// `shot` says what is captured:
// - "screen": the viewport with the section's top at the top of the page. The
//   hero, the story, the showcase and the closing screen are pinned sheets taller
//   or shorter than what a reader sees, so their element box is not a picture of
//   anything.
// - "element": the section itself, for the sections that scroll as paper.
//
// Determinism: reduced motion (no smooth scroll, no auto-opening book), the
// drawing and its callouts removed (their pixels and places depend on the GPU),
// a fixed clock, and stubbed building pictures.
const HOME = [
  {
    name: "hero",
    selector: "#hero",
    shot: "screen",
    on: ["desktop", "mobile"],
  },
  { name: "units", selector: "#units", shot: "screen", on: ["desktop"] },
  {
    name: "buildings",
    selector: "#buildings",
    shot: "screen",
    on: ["desktop", "mobile"],
  },
  { name: "how", selector: "#how", shot: "element", on: ["desktop", "mobile"] },
  { name: "figures", selector: "#figures", shot: "element", on: ["desktop"] },
  {
    name: "whitepaper",
    selector: "#whitepaper",
    shot: "element",
    on: ["desktop"],
  },
  {
    name: "site-plan",
    selector: "#site-plan",
    shot: "screen",
    on: ["desktop", "mobile"],
  },
  {
    name: "footer",
    selector: "footer",
    shot: "element",
    on: ["desktop", "mobile"],
  },
] as const;

const tags = (on: readonly string[]) => on.map(viewport => `@${viewport}`);

// `display`, not `visibility`: a shown callout sets its own `visibility`.
const DRAWING =
  ".sv-canvas, .sv-labels, .sv-readout, .sv-veil { display: none !important; }";
// Next's dev indicator and the A/B dev panel: the baselines come from a dev server.
const DEV_CHROME =
  "nextjs-portal, div[style*='2147483647'] { display: none !important; }";
// The fixed header overlays the top of whatever is captured below it. The skip
// link, parked above the viewport, lands in a capture taller than the viewport.
const NO_HEADER =
  "header, a[href='#content'] { visibility: hidden !important; }";

// A CI runner has no GPU: the page walk alone can outlast the default 30 s.
test.describe.configure({ timeout: 90_000 });
test.use({ contextOptions: { reducedMotion: "reduce" } });

test.beforeEach(async ({ context, page }) => {
  await isolateNetwork(context);
  await page.clock.setFixedTime(new Date("2026-12-24T12:00:00Z"));
});

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({ content: `${DRAWING} ${DEV_CHROME}` });
}

/** Walks the page once, so that lazy pictures are in before a capture. */
async function loadPictures(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    for (
      let y = 0;
      y < document.documentElement.scrollHeight;
      y += window.innerHeight
    ) {
      window.scrollTo({ top: y, behavior: "instant" });
      await frame();
      await frame();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForFunction(() =>
    Array.from(document.images).every(
      img => img.complete || img.getClientRects().length === 0
    )
  );
}

test(
  "- mismatch on: header",
  { tag: ["@desktop", "@mobile"] },
  async ({ page }) => {
    await open(page, "/");
    await expect(page.locator("header")).toHaveScreenshot("header.png");
  }
);

for (const { name, selector, shot, on } of HOME) {
  test(`- mismatch on: ${name}`, { tag: tags(on) }, async ({ page }) => {
    await open(page, "/");
    await loadPictures(page);
    await page.addStyleTag({ content: NO_HEADER });
    const section = page.locator(selector);
    await section.evaluate(el =>
      el.scrollIntoView({ block: "start", behavior: "instant" })
    );
    await expect(section).toBeInViewport();
    if (shot === "screen") await expect(page).toHaveScreenshot(`${name}.png`);
    else await expect(section).toHaveScreenshot(`${name}.png`);
  });
}

/** A CSS background has no `img` to wait for. */
async function decodeBackground(page: Page, selector: string) {
  await page.locator(selector).evaluate(async el => {
    const url = /url\("(.+?)"\)/.exec(
      getComputedStyle(el).backgroundImage
    )?.[1];
    if (!url) throw new Error("no background picture");
    const picture = new Image();
    picture.src = url;
    await picture.decode();
  });
}

// The only state where the drawing is pinnable: the printed poster.
test(
  "- mismatch on: hero-poster",
  { tag: ["@desktop", "@mobile"] },
  async ({ page }) => {
    await disableWebgl(page);
    await open(page, "/");
    await expect(page.locator(".survey")).toHaveAttribute("data-scene", "flat");
    await decodeBackground(page, ".survey .sv-hero");
    // A runner with no GPU rasterises the full-bleed picture in software, and a
    // capture can outlast the default 5 s.
    await expect(page).toHaveScreenshot("hero-poster.png", { timeout: 20_000 });
  }
);

test("- mismatch on: header-drawer", { tag: ["@mobile"] }, async ({ page }) => {
  await open(page, "/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  // The toggle is wired after hydration; a click before that is a no-op.
  await expect(async () => {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true", {
      timeout: 500,
    });
  }).toPass({ timeout: 10_000 });
  await expect(
    page.getByRole("complementary", { name: "Site menu" })
  ).toBeVisible();
  await expect(page).toHaveScreenshot("header-drawer.png");
});

// `tms` is a building with a picture and zones, `triton` one without an
// exterior picture (our own drawing), `calla` one with two floor plans.
for (const slug of ["tms", "triton"] as const) {
  test(
    `- mismatch on: building-${slug}`,
    { tag: ["@desktop", "@mobile"] },
    async ({ page }) => {
      await open(page, `/buildings/${slug}`);
      await loadPictures(page);
      await expect(page).toHaveScreenshot(`building-${slug}.png`);
    }
  );
}

test(
  "- mismatch on: building-calla-full",
  { tag: ["@desktop", "@mobile"] },
  async ({ page }) => {
    await open(page, "/buildings/calla");
    await loadPictures(page);
    await expect(page).toHaveScreenshot("building-calla-full.png", {
      fullPage: true,
    });
  }
);

// The reader must see a way into the cabinet without scrolling.
for (const viewport of ["desktop", "mobile"] as const) {
  test(
    `- primary cabinet CTA sits inside the first ${viewport} viewport`,
    { tag: [`@${viewport}`] },
    async ({ page }) => {
      await open(page, "/");
      const cta = page
        .locator("#hero")
        .getByRole("link", { name: "Open the cabinet" });
      await expect(cta).toHaveAttribute("data-cta", "cabinet");
      await expect(cta).toBeInViewport({ ratio: 1 });
    }
  );
}
