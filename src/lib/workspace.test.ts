import { expect, it } from "vitest";
import { clean, filterDocuments, nextTitle, saveState } from "./workspace";

const docs = ["Untitled", "Untitled 2", "Team brief", "Team agenda"].map(
  (title, i) => ({
    id: String(i),
    owner_id: i === 2 ? "other" : "me",
    title,
    revision: 1,
    updated_at: "2026-12-18T10:00:00Z",
  }),
);

it("searches both lists while preserving ownership and order", () => {
  expect(filterDocuments(docs, "me", " team ")).toEqual({
    owned: [docs[3]],
    shared: [docs[2]],
  });
  expect(nextTitle(docs)).toBe("Untitled 3");
});
it("keeps edits typed during a save dirty until their own request succeeds", () => {
  const first = saveState(clean, { type: "edit" });
  const pending = saveState(first, { type: "saving" });
  const next = saveState(pending, { type: "edit" });
  const result = saveState(next, { type: "saved", snapshot: first.edits });
  expect(result).toEqual({ ...clean, edits: 2, saved: 1 });
});
it("preserves a conflict after more typing and allows retry for ordinary failures", () => {
  const draft = saveState(clean, { type: "edit" });
  const conflict = saveState(draft, { type: "conflict" });
  expect(saveState(conflict, { type: "edit" }).failure).toBe("conflict");
  const error = saveState(draft, {
    type: "error",
    message: "Network unavailable",
  });
  expect(saveState(error, { type: "saving" })).toEqual({
    ...draft,
    saving: true,
  });
});
