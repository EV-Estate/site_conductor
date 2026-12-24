import type { Page } from "@playwright/test";

import { expect, openHome, PHONE, scrollTo, test, topOf } from "./support";

async function openShowcase(page: Page) {
  await openHome(page);
  await scrollTo(page, await topOf(page, "#buildings", 0.2));
  return {
    list: page.getByRole("group", { name: "Select a building" }),
    card: page.getByRole("article", { name: "Selected building" }),
  };
}

test("clicking a building in the list moves the card and its sheet link to it", async ({
  page,
}) => {
  const { list, card } = await openShowcase(page);
  await expect(card.getByRole("heading", { level: 3 })).toHaveText(
    "TMS Luxury Hotel & Residence"
  );

  // The radio is stretched over its row, so it is what a pointer hits.
  await list.getByRole("radio", { name: /The Calla/ }).click();

  await expect(list.getByRole("radio", { name: /The Calla/ })).toBeChecked();
  await expect(card.getByRole("heading", { level: 3 })).toHaveText("The Calla");
  await expect(
    card.getByRole("link", { name: "Open building sheet" })
  ).toHaveAttribute("href", "/buildings/calla");
});

test("arrow keys move the selection, wrap around, and Enter keeps it", async ({
  page,
}) => {
  const { list, card } = await openShowcase(page);
  const title = card.getByRole("heading", { level: 3 });
  await list.getByRole("radio", { name: /TMS/ }).focus();

  await page.keyboard.press("ArrowDown");
  await expect(list.getByRole("radio", { name: /Q1 Tower/ })).toBeChecked();
  await expect(title).toHaveText("Q1 Tower");

  await page.keyboard.press("Enter");
  await expect(title).toHaveText("Q1 Tower");

  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(
    list.getByRole("radio", { name: /Vina2 Panorama/ })
  ).toBeChecked();
  await expect(title).toHaveText("Vina2 Panorama");
});

test("the card steps to the previous and the next building", async ({
  page,
}) => {
  const { card } = await openShowcase(page);
  const title = card.getByRole("heading", { level: 3 });

  await card.getByRole("button", { name: "Previous building" }).click();
  await expect(title).toHaveText("Vina2 Panorama");

  await card.getByRole("button", { name: "Next building" }).click();
  await expect(title).toHaveText("TMS Luxury Hotel & Residence");
});

test("the card opens the sheet of the selected building, and Back returns to an uncovered page", async ({
  page,
}) => {
  const { list, card } = await openShowcase(page);
  await list.getByRole("radio", { name: /The Calla/ }).click();

  await card.getByRole("link", { name: "Open building sheet" }).click();
  await expect(page).toHaveURL(/\/buildings\/calla$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Calla");

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  // The page fades to paper on the way out; that veil must not be left over it.
  await expect(page.locator(".sv-veil")).toHaveCSS("opacity", "0");
});

test.describe("on a phone", () => {
  test.use(PHONE);

  test("choosing a building updates the folded card, and the handle opens and Escape closes it", async ({
    page,
  }) => {
    const { list, card } = await openShowcase(page);

    await list.getByRole("radio", { name: /The Calla/ }).click();
    await expect(card.getByRole("heading", { level: 3 })).toHaveText(
      "The Calla"
    );

    const handle = card.getByRole("button", { name: "Building details" });
    await expect(handle).toHaveAttribute("aria-expanded", "false");
    await handle.click();
    await expect(handle).toHaveAttribute("aria-expanded", "true");
    await expect(
      card.getByRole("link", { name: "Open building sheet" })
    ).toBeInViewport();

    await page.keyboard.press("Escape");
    await expect(handle).toHaveAttribute("aria-expanded", "false");
    await expect(handle).toBeFocused();
  });
});
