import { expect, test } from "@playwright/test";

test.describe("quantity stepper", () => {
  test("clamps between min and max in design lab", async ({ page }) => {
    await page.goto("/fr/design-lab");
    const decrease = page.getByRole("button", { name: /diminuer/i });
    const increase = page.getByRole("button", { name: /augmenter/i });
    const output = page.locator("output").first();

    await expect(output).toHaveText("1");
    await expect(decrease).toBeDisabled();

    await increase.click();
    await increase.click();
    await expect(output).toHaveText("3");

    await increase.click();
    await increase.click();
    await expect(output).toHaveText("5");
    await expect(increase).toBeDisabled();
  });
});
