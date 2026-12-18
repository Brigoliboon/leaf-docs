import type { Draft } from "./documents";

export class ImportError extends Error {}

export async function importText(file: File): Promise<Draft> {
  if (!/\.txt$/i.test(file.name))
    throw new ImportError("Choose a plain text file ending in .txt.");
  if (file.size > 256 * 1024)
    throw new ImportError("Choose a file up to 256 KiB.");
  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    throw new ImportError("Couldn’t read this file. Try choosing it again.");
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ImportError("Save the file as UTF-8 and try again.");
  }
  if (text.includes("\0"))
    throw new ImportError("Choose plain UTF-8 text without null characters.");
  const lines = text.split(/\r\n?|\n/);
  // Even empty paragraphs take more than 20 bytes in the 1 MiB database format.
  if (lines.length > 52428)
    throw new ImportError(
      "Too many lines. Split this file into smaller documents.",
    );
  const content = {
    type: "doc",
    content: lines.map((line) =>
      line
        ? { type: "paragraph", content: [{ type: "text", text: line }] }
        : { type: "paragraph" },
    ),
  };
  const title =
    Array.from(file.name.slice(0, -4).trim()).slice(0, 160).join("").trim() ||
    "Untitled";
  return { title, content };
}
