import { test, expect } from "@playwright/test";
for (const width of [390, 1440])
  test("discovery " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".card")).toHaveCount(12);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (process.env.PREVIEW && width === 1440)
      await page.screenshot({ path: process.env.PREVIEW });
    await page.getByRole("textbox").fill("react-performance");
    await page.locator(".card").first().click();
    await expect(page.getByRole("dialog")).toContainText(
      "agentstore add react-performance --dry-run",
    );
    await page.keyboard.press("Escape");
    await page.getByText("Docs", { exact: true }).click();
    await expect(page.locator("article")).toContainText(
      "Review before applying",
    );
  });
