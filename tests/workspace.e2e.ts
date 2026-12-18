import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const title = (page: Page) =>
  page.getByRole("textbox", { name: "Document title" });
const content = (page: Page) =>
  page.getByRole("textbox", { name: "Document content" });
const saved = (page: Page) => expect(button(page, "Saved")).toBeVisible();
async function create(page: Page) {
  await button(page, "New document").last().click();
  await expect(title(page)).toHaveValue("Untitled");
  await expect(content(page)).toBeVisible();
}
test("formats, saves, reopens and searches at desktop and phone widths", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(page.getByText("A fresh page")).toBeVisible();
  await expect(
    page.getByRole("complementary").getByText(/Alex RiveraSwitch demo profile/),
  ).toBeVisible();
  await create(page);
  const url = page.url();
  expect(url).toContain("?doc=");
  await title(page).fill("Launch brief");
  await title(page).press("Enter");
  await expect(content(page)).toBeFocused();
  const line = async (text: string) => {
    await page.keyboard.insertText(text);
    await page.keyboard.press("Enter");
  };
  await line(
    "We’re inviting our first five teams to try Leaf on Monday. This week, we’ll focus on the first ten minutes of their experience, from opening a blank page to sharing a draft with a teammate.",
  );
  await page.getByLabel("Paragraph style").selectOption("2");
  await line("What success looks like");
  await page.keyboard.insertText("A new team can ");
  await button(page, "Italic").click();
  await page.keyboard.insertText("write, edit, and share");
  await button(page, "Italic").click();
  await line(
    " its first document without needing a walkthrough. We’ll watch where people pause and ask what they expected to happen next.",
  );
  await page.keyboard.press("Control+Alt+2");
  await line("Before we launch");
  await button(page, "Bulleted list").click();
  for (const [name, task] of [
    ["Alex", "Prepare a sample workspace for each team."],
    ["Jamie", "Test the invitation flow on mobile."],
    ["Sam", "Schedule a short feedback call for Friday."],
  ]) {
    await page.keyboard.press("Control+b");
    await page.keyboard.insertText(name);
    await page.keyboard.press("Control+b");
    await line(" — " + task);
  }
  await page.keyboard.press("Enter");
  await page.keyboard.press("Control+Alt+2");
  await line("Open questions");
  await button(page, "Numbered list").click();
  await line(
    "Should we start with a sample document or let each team start fresh?",
  );
  await page.keyboard.insertText("Who will collect feedback after ");
  await button(page, "Underline").click();
  await page.keyboard.insertText("day one?");
  await page.keyboard.press("Control+s");
  await saved(page);
  await page.reload();
  await expect(title(page)).toHaveValue("Launch brief");
  await expect(content(page).locator("h2")).toHaveCount(3);
  await expect(content(page).locator("ul strong")).toHaveCount(3);
  await expect(content(page).locator("em")).toHaveText(
    "write, edit, and share",
  );
  await expect(content(page).locator("ol u")).toHaveText("day one?");
  await create(page);
  await title(page).fill("Research notes");
  await button(page, "Save").click();
  await saved(page);
  await button(page, "Focus").click();
  await expect(button(page, "Exit focus")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("/");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("LAUNCH");
  await expect(page.locator(".desktop .doc")).toHaveCount(1);
  await search.clear();
  await page.getByRole("button", { name: /Launch brief/ }).click();
  await expect(page).toHaveURL(url);
  await expect(content(page).locator("ol u")).toHaveText("day one?");
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await page.screenshot({ path: info.outputPath("desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: info.outputPath("mobile.png") });
  await button(page, "More formatting").click();
  await expect(button(page, "Numbered list")).toBeVisible();
  await button(page, "More formatting").click();
  await button(page, "Toggle documents").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({ path: info.outputPath("drawer.png") });
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 320, height: 620 });
  await title(page).fill("Phone edit");
  await expect(button(page, "Save")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await button(page, "Save").click();
  await saved(page);
  await page.reload();
  await expect(title(page)).toHaveValue("Phone edit");
});

test("keeps drafts on load, validation, request and revision failures", async ({
  page,
  context,
}) => {
  await page.route(
    "**/rpc/init_workspace",
    (route) =>
      route.fulfill({ status: 400, json: { message: "test failure" } }),
    { times: 1 },
  );
  await page.goto("/");
  await button(page, "Try again").click();
  await create(page);
  await title(page).fill("   ");
  await button(page, "Save").click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "title",
  );
  await title(page).fill("Original");
  await page.route(
    "**/rpc/save_document",
    (route) =>
      route.fulfill({ status: 400, json: { message: "test failure" } }),
    { times: 1 },
  );
  await button(page, "Save").click();
  await expect(button(page, "Retry")).toBeVisible();
  await expect(title(page)).toHaveValue("Original");
  // Hold the request until another edit has landed in the local draft.
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/rpc/save_document",
    async (route) => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );
  await button(page, "Retry").click();
  await expect(button(page, "Saving…")).toBeVisible();
  await content(page).fill("Typed while saving");
  release();
  await expect(button(page, "Save")).toBeEnabled();
  await expect(content(page)).toHaveText("Typed while saving");
  page.once("dialog", (d) => d.dismiss());
  await button(page, "New document").click();
  await expect(content(page)).toHaveText("Typed while saving");
  await button(page, "Save").click();
  await saved(page);
  const second = await context.newPage();
  await second.goto(page.url());
  await expect(title(second)).toHaveValue("Original");
  await expect(content(second)).toHaveText("Typed while saving");
  await content(second).fill("Keep this draft");
  await title(page).fill("Latest");
  await button(page, "Save").click();
  await saved(page);
  await button(second, "Save").click();
  const reload = button(second, "Reload latest");
  await expect(reload).toBeVisible();
  second.once("dialog", (d) => d.dismiss());
  await reload.click();
  await expect(content(second)).toHaveText("Keep this draft");
  second.once("dialog", (d) => d.accept());
  await reload.click();
  await expect(title(second)).toHaveValue("Latest");
  await saved(second);
});

test("imports literal text and grants a teammate edit access", async ({
  page,
}, info) => {
  await page.goto("/");
  const nav = page.getByRole("complementary");
  const picker = nav.getByLabel("Import text");
  const choose = (name: string) =>
    picker.setInputFiles({
      name,
      mimeType: "text/plain",
      buffer: Buffer.from("<b>Agenda</b>\r\n\r\nReview goals"),
    });
  await choose("Agenda.md");
  await expect(
    page.getByText("Choose a plain text file ending in .txt."),
  ).toBeVisible();
  await choose("Agenda.txt");
  await expect(title(page)).toHaveValue("Agenda");
  const lines = content(page).locator("p");
  await expect(lines).toHaveText(["<b>Agenda</b>", "", "Review goals"]);
  await content(page).press("Control+End");
  await page.keyboard.insertText(" today");
  await button(page, "Save").click();
  await saved(page);
  await page.reload();
  await expect(lines).toHaveText(["<b>Agenda</b>", "", "Review goals today"]);
  const url = page.url();
  await button(page, "Share").click();
  const add = button(page, "Give edit access to Jamie Chen");
  await page.route(
    "**/rpc/grant_editor",
    (route) =>
      route.fulfill({ status: 400, json: { message: "test failure" } }),
    { times: 1 },
  );
  await add.click();
  await expect(page.getByText(/Couldn’t share/)).toBeVisible();
  await add.click();
  await expect(
    page
      .getByRole("dialog")
      .locator(".person")
      .filter({ hasText: /Jamie ChenEditor/ }),
  ).toBeVisible();
  await button(page, "Close sharing").click();
  await page.reload();
  await button(page, "Share").click();
  await expect(
    page
      .getByRole("dialog")
      .locator(".person")
      .filter({ hasText: /Jamie ChenEditor/ }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCSS("position", "fixed");
  expect((await page.getByRole("dialog").boundingBox())!.height).toBeLessThan(
    500,
  );
  await page.screenshot({ path: info.outputPath("share.png") });
  await button(page, "Close sharing").click();
  const change = async (label: string) => {
    await nav.getByRole("button", { name: /Switch demo profile/ }).click();
    const dialog = page.getByRole("dialog", { name: "Switch demo profile" });
    await dialog
      .locator(".profile-option")
      .filter({ hasText: label })
      .getByRole("button")
      .click();
  };
  await change("Jamie Chen");
  await expect(
    nav
      .locator("section")
      .filter({ hasText: "Shared with me" })
      .getByText("Agenda"),
  ).toBeVisible();
  await page.reload();
  await expect(lines.last()).toHaveText("Review goals today");
  await expect(button(page, "Share")).toHaveCount(0);
  await title(page).fill("Team agenda");
  await button(page, "Save").click();
  await saved(page);
  await change("Sam Patel");
  await expect(page.getByText("A fresh page")).toBeVisible();
  await page.goto(url);
  await expect(
    page.getByText("This document is unavailable in your workspace."),
  ).toBeVisible();
  await expect(title(page)).toHaveCount(0);
  await page.setViewportSize({ width: 360, height: 740 });
  await button(page, "Toggle documents").click();
  await change("Alex Rivera");
  await expect(title(page)).toHaveValue("Team agenda");
  await button(page, "Share").click();
  await expect(button(page, "Give edit access to Sam Patel")).toBeInViewport();
});
