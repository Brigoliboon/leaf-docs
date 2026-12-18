import { getSchema } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { editorExtensions } from "./editor";

const schema = getSchema(editorExtensions);

describe("document storage format", () => {
  it.each(["bulletList", "orderedList"])("retains a heading and formatted %s through JSON storage", (listType) => {
    const heading = schema.node("heading", { level: 2 }, schema.text("Agenda"));
    const marks = ["bold", "italic", "underline"].map((name) => schema.mark(name));
    const paragraph = schema.node("paragraph", null, schema.text("Review draft", marks));
    const item = schema.node("listItem", null, paragraph);
    const list = schema.node(listType, null, item);
    const document = schema.node("doc", null, [heading, list]);

    const reopened = schema.nodeFromJSON(JSON.parse(JSON.stringify(document.toJSON())));
    reopened.check();
    expect(reopened.eq(document)).toBe(true);
  });

  it("rejects nodes outside the supported editor schema", () => {
    expect(() => schema.nodeFromJSON({
      type: "doc",
      content: [{ type: "script" }],
    })).toThrow(/Unknown node type/);
  });
});
