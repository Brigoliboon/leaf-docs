import { expect, it } from "vitest";
import { importText } from "./import-text";

it("keeps markup literal, blank lines and the trailing newline", async () => {
  const draft = await importText(
    new File(["<b>Hi</b>\r\n\rLeaf\n"], " Agenda.TXT"),
  );
  expect(draft.title).toBe("Agenda");
  expect(draft.content.content?.map((p) => p.content?.[0].text)).toEqual([
    "<b>Hi</b>",
    undefined,
    "Leaf",
    undefined,
  ]);
});
it("turns an empty file into a writable paragraph", async () => {
  expect((await importText(new File([], ".txt"))).content.content).toEqual([
    { type: "paragraph" },
  ]);
});
it("accepts exactly 256 KiB of UTF-8 and rejects one extra byte", async () => {
  const limit = "é".repeat(128 * 1024);
  await expect(
    importText(new File([limit], "notes.txt")),
  ).resolves.toMatchObject({ title: "notes" });
  await expect(importText(new File([limit, "x"], "notes.txt"))).rejects.toThrow(
    "256 KiB",
  );
});
it("rejects invalid encoding, binary data and other extensions", async () => {
  await expect(
    importText(new File([new Uint8Array([255])], "a.txt")),
  ).rejects.toThrow("UTF-8");
  await expect(importText(new File(["\0"], "a.txt"))).rejects.toThrow("null");
  await expect(importText(new File(["hello"], "a.md"))).rejects.toThrow(".txt");
});
