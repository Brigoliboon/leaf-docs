import { expect, test, type Locator, type Page } from "@playwright/test";

async function tabTo(page: Page, target: Locator, reverse = false) {
  await expect(target).toBeVisible();
  for (let i = 0; i < 30; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press(reverse ? "Shift+Tab" : "Tab");
  }
  await expect(target).toBeFocused();
}

for (const width of [1280, 320]) {
  test("keyboard handoff at " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 760 });
    page.setDefaultTimeout(12000);
    const press = (key: string) => page.keyboard.press(key);
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const title = page.getByLabel("Document title");
    const body = page.getByLabel("Document content");
    const menu = async () => {
      await press("/");
      await expect(page.getByRole("searchbox")).toBeFocused();
    };
    const readAfterRefresh = async () => {
      const response = page.waitForResponse(
        (r) =>
          r.url().endsWith("/rpc/read_document") &&
          r.request().method() === "POST",
      );
      await page.reload();
      return (await (await response).json()).revision;
    };
    await page.goto("/");
    await tabTo(
      page,
      page.getByRole("main").getByRole("button", { name: "New document" }),
    );
    await press("Enter");
    await expect(title).toBeFocused();
    await page.keyboard.type("Weekly notes");
    await press("Enter");
    await expect(body).toBeFocused();
    await page.keyboard.type("Keep this draft");
    await page.route(
      "**/rpc/save_document",
      (route) => route.abort("connectionfailed"),
      { times: 1 },
    );
    await press("Control+s");
    await expect(button("Retry")).toBeVisible();
    await expect(body).toHaveText("Keep this draft");
    await expect(title).toHaveValue("Weekly notes");
    await expect(button("Retry")).toBeInViewport();
    await expect(button("Share")).toBeInViewport();
    await tabTo(page, button("Retry"), true);
    await press("Enter");
    await expect(button("Saved")).toBeVisible();
    expect(await readAfterRefresh()).toBe(2);
    await expect(title).toHaveValue("Weekly notes");
    await expect(body).toHaveText("Keep this draft");
    // Enable Chromium file chooser interception before navigating to the picker.
    const chooser = page.waitForEvent("filechooser");
    await menu();
    await press("Shift+Tab");
    await expect(
      page.getByRole("complementary").getByLabel("Import text"),
    ).toBeFocused();
    await press("Space");
    await (
      await chooser
    ).setFiles({
      name: "Brief.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Team priorities"),
    });
    await expect(title).toHaveValue("Brief");
    await expect(body).toHaveText("Team priorities");
    await tabTo(page, button("Share"));
    await press("Enter");
    await tabTo(page, button("Give edit access to Jamie Chen"));
    await press("Enter");
    await expect(page.getByRole("dialog")).toContainText("Jamie ChenEditor");
    await page.screenshot({ path: info.outputPath("access.png") });
    await press("Escape");
    await menu();
    await tabTo(
      page,
      page.getByRole("button", { name: /Switch demo profile/ }),
    );
    await press("Enter");
    await page
      .getByRole("dialog", { name: "Switch demo profile" })
      .locator(".profile-option")
      .filter({ hasText: "Jamie Chen" })
      .getByRole("button")
      .press("Enter");
    await expect(page.getByText("Editor", { exact: true })).toBeVisible();
    await tabTo(page, body);
    await press("Control+End");
    await page.keyboard.type(" reviewed");
    await press("Control+s");
    await expect(button("Saved")).toBeVisible();
    expect(await readAfterRefresh()).toBe(2);
    await expect(body).toHaveText("Team priorities reviewed");
    await expect(button("Share")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
