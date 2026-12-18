import StarterKit from "@tiptap/starter-kit";

// Keep the persisted schema aligned with the controls in the first release.
export const editorExtensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
  }),
];
