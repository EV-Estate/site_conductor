import buildings from "../../entities/building/model/fallback.json" with { type: "json" };
import { CABINET, expect, open, test } from "./support";

for (const { slug, name } of buildings.buildings) {
  test(`/buildings/${slug} answers 200 with one heading, its name`, async ({
    page,
  }) => {
    const response = await page.goto(`/buildings/${slug}`);

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText([name]);
  });
}

test("an unknown building answers 404", async ({ request }) => {
  expect((await request.get("/buildings/atlantis")).status()).toBe(404);
  expect((await request.get("/ru/buildings/atlantis")).status()).toBe(404);
});

test("the sheet's button leads to the cabinet", async ({ page }) => {
  await open(page, "/buildings/tms");

  const button = page
    .getByRole("main")
    .getByRole("link", { name: "Open the cabinet" });

  await expect(button).toHaveAttribute("href", CABINET);
  await expect(button).toHaveAttribute("data-cta", "cabinet");
});

test("the gallery viewer opens from the keyboard, steps with arrows, closes with Escape and gives focus back", async ({
  page,
}) => {
  await open(page, "/buildings/q1");
  const openers = page.getByRole("button", { name: /^Open full screen/ });
  const opener = openers.nth(1);
  const viewer = page.getByRole("dialog", { name: "Pictures of Q1 Tower" });

  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(viewer).toBeVisible();
  const count = viewer.getByText(/^\d of 3$/);
  await expect(count).toHaveText("2 of 3");

  await page.keyboard.press("ArrowRight");
  await expect(count).toHaveText("3 of 3");
  await page.keyboard.press("ArrowRight");
  await expect(count).toHaveText("1 of 3");
  await page.keyboard.press("ArrowLeft");
  await expect(count).toHaveText("3 of 3");

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(opener).toBeFocused();
});

test("the floor plan zooms with its buttons and keys, and switches plans", async ({
  page,
}) => {
  await open(page, "/buildings/calla");
  const tools = page.getByRole("group", { name: "Zoom" });
  const level = tools.getByRole("status");
  const plan = page.getByRole("group", { name: /^Floor plan\./ });
  await plan.scrollIntoViewIfNeeded();
  await expect(level).toHaveText("100%");

  await tools.getByRole("button", { name: "Zoom in" }).click();
  await expect(level).toHaveText("160%");
  await tools.getByRole("button", { name: "Reset" }).click();
  await expect(level).toHaveText("100%");

  await plan.focus();
  await page.keyboard.press("+");
  await expect(level).toHaveText("160%");
  await page.keyboard.press("0");
  await expect(level).toHaveText("100%");

  const home = page.getByRole("tab", { name: "Three-bedroom home" });
  await home.click();
  await expect(home).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("tabpanel").getByRole("img", { name: /three bedrooms/i })
  ).toBeVisible();
});

// Known defect: an arrow key moves the tab stop but leaves the focus and the
// selection where they were, and Tab alone skips the inactive tab. Remove `test.fail` when it is fixed.
test.fail("arrow keys switch the floor plan tabs", async ({ page }) => {
  await open(page, "/buildings/calla");
  await page.getByRole("tab", { name: "Typical floor" }).focus();

  await page.keyboard.press("ArrowRight");

  await expect(
    page.getByRole("tab", { name: "Three-bedroom home" })
  ).toBeFocused({ timeout: 2000 });
});

// Known defect: the tabs carry no id and no aria-controls, and the panel no
// aria-labelledby, so a screen reader meets an unnamed panel. Remove
// `test.fail` when the tabs are wired.
test.fail("the floor plan panel is named after its tab", async ({ page }) => {
  await open(page, "/buildings/calla");

  await expect(
    page.getByRole("tabpanel", { name: "Typical floor" })
  ).toBeVisible({ timeout: 2000 });
});
