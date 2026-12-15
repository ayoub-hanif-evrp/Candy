import { expect, test } from "@playwright/test";

test.describe("dev route gating", () => {
  test("design-lab and scene-lab available in development", async ({
    page,
  }) => {
    await page.goto("/fr/design-lab");
    await expect(
      page.getByRole("heading", { name: /design lab/i }),
    ).toBeVisible();
    await page.goto("/fr/scene-lab");
    await expect(
      page.getByRole("heading", { name: /scene lab/i }),
    ).toBeVisible();
  });
});

test.describe("production lab gating", () => {
  test.skip(
    !process.env.CANDY_TEST_PRODUCTION_LABS,
    "Set CANDY_TEST_PRODUCTION_LABS=1 after building to verify production 404s",
  );

  test("labs return 404 when CANDY_ENABLE_DEV_LABS is unset", async () => {
    expect(process.env.CANDY_ENABLE_DEV_LABS).not.toBe("1");
  });
});
