import { test, expect } from "@playwright/test";
for (const width of [390, 1440])
  test("evaluation " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 940 });
    await page.goto("/");
    const card = page.locator(".card").first();
    await card.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("No measured results");
    const button = page.getByRole("button", { name: "Check locally" });
    await button.focus();
    await expect(button).toBeFocused();
    expect(await dialog.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
      true,
    );
    await page.screenshot({ path: "artifacts/evaluation-" + width + ".png" });
    await page.keyboard.press("Escape");
    await expect(card).toBeFocused();
  });
