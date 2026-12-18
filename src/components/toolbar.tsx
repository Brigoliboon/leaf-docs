import { useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Undo2,
  Redo2,
  List,
  ListOrdered,
  RemoveFormatting,
  Ellipsis,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

export function Toolbar({ editor }: { editor: Editor }) {
  const [expanded, setExpanded] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      heading: e.isActive("heading") ? e.getAttributes("heading").level : 0,
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      bullet: e.isActive("bulletList"),
      number: e.isActive("orderedList"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  function control(
    label: string,
    Icon: LucideIcon,
    run: () => boolean,
    pressed?: boolean,
    disabled = false,
  ) {
    return (
      <button
        aria-label={label}
        title={label}
        aria-pressed={pressed}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={run}
      >
        <Icon />
      </button>
    );
  }
  return (
    <div
      role="group"
      aria-label="Formatting"
      className={"tools" + (expanded ? " expanded" : "")}
    >
      <div className="secondary cluster">
        {control(
          "Undo",
          Undo2,
          () => chain().undo().run(),
          undefined,
          !active.undo,
        )}
        {control(
          "Redo",
          Redo2,
          () => chain().redo().run(),
          undefined,
          !active.redo,
        )}
      </div>
      <label className="style-select">
        <select
          aria-label="Paragraph style"
          value={active.heading}
          onChange={(e) => {
            const level = Number(e.target.value) as 0 | 1 | 2 | 3;
            if (level) chain().setHeading({ level }).run();
            else chain().setParagraph().run();
            editor.view.focus();
          }}
        >
          <option value={0}>Paragraph</option>
          {[1, 2, 3].map((level) => (
            <option key={level} value={level}>
              Heading {level}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <div className="cluster">
        {control("Bold", Bold, () => chain().toggleBold().run(), active.bold)}
        {control(
          "Italic",
          Italic,
          () => chain().toggleItalic().run(),
          active.italic,
        )}
        {control(
          "Underline",
          Underline,
          () => chain().toggleUnderline().run(),
          active.underline,
        )}
      </div>
      <div className="cluster lists">
        {control(
          "Bulleted list",
          List,
          () => chain().toggleBulletList().run(),
          active.bullet,
        )}
        {control(
          "Numbered list",
          ListOrdered,
          () => chain().toggleOrderedList().run(),
          active.number,
        )}
      </div>
      <div className="secondary cluster">
        {control("Clear formatting", RemoveFormatting, () =>
          chain().unsetAllMarks().clearNodes().run(),
        )}
      </div>
      <button
        className="more"
        aria-label="More formatting"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <Ellipsis />
      </button>
    </div>
  );
}
