import { EditorContent, useEditor } from "@tiptap/react";
import {
  CloudCheck,
  Maximize2,
  Minimize2,
  Save,
  LoaderCircle,
} from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { editorExtensions } from "@/lib/editor";
import {
  DocumentError,
  type LeafDocument,
  type documentStore,
} from "@/lib/documents";
import {
  formatTime,
  initials,
  type SaveAction,
  type SaveState,
} from "@/lib/workspace";
import { Toolbar } from "./toolbar";

type Props = {
  doc: LeafDocument;
  actor: string;
  owner: string;
  store: ReturnType<typeof documentStore>;
  state: SaveState;
  dispatch: (action: SaveAction) => void;
  onSaved: (doc: LeafDocument) => void;
  onReload: () => void;
  focus: boolean;
  toggleFocus: () => void;
  fresh: boolean;
  share: React.ReactNode;
  children: React.ReactNode;
};

export function DocumentEditor({
  doc,
  actor,
  owner,
  store,
  state,
  dispatch,
  onSaved,
  onReload,
  focus,
  toggleFocus,
  fresh,
  share,
  children,
}: Props) {
  const [title, setTitle] = useState(doc.title);
  const field = useRef<HTMLTextAreaElement>(null);
  const dirty = state.saved !== state.edits;
  const conflict = state.failure === "conflict";
  const editor = useEditor({
    extensions: editorExtensions,
    immediatelyRender: false,
    content: doc.content,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": "Document content",
        "aria-multiline": "true",
      },
    },
    onUpdate: () => dispatch({ type: "edit" }),
  });
  useEffect(() => {
    if (fresh) field.current?.select();
  }, [fresh]);
  const saving = useRef(false);
  async function save() {
    if (
      field.current?.closest("[inert]") ||
      !dirty ||
      !editor ||
      saving.current ||
      conflict
    )
      return;
    if (!title.trim()) {
      dispatch({
        type: "error",
        message: "Enter a document title before saving.",
      });
      field.current?.focus();
      return;
    }
    saving.current = true;
    dispatch({ type: "saving" });
    try {
      const result = await store.save(actor, doc.id, doc.revision, {
        title: title.trim(),
        content: editor.getJSON(),
      });
      onSaved(result);
      setTitle((current) => (current === title ? result.title : current));
      dispatch({ type: "saved", snapshot: state.edits });
    } catch (error) {
      if (error instanceof DocumentError && error.reason === "conflict")
        dispatch({ type: "conflict" });
      else
        dispatch({
          type: "error",
          message:
            error instanceof DocumentError
              ? error.message
              : "Save failed. Your draft is still here.",
        });
    } finally {
      saving.current = false;
    }
  }
  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!document.querySelector("dialog[open]")) void save();
    }
  });
  useEffect(() => {
    const key = (event: KeyboardEvent) => shortcut(event);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const words = editor?.getText().match(/\S+/g)?.length ?? 0;
  const action = (
    <button
      disabled={!dirty || state.saving || conflict || !editor}
      title="Save (Ctrl or ⌘ S)"
      className={dirty ? "primary" : "saved"}
      onClick={save}
    >
      {state.saving ? (
        <>
          <LoaderCircle className="animate-spin" />
          Saving…
        </>
      ) : dirty ? (
        <>
          <Save />
          {state.failure && !conflict ? "Retry" : "Save"}
        </>
      ) : (
        <>
          <CloudCheck />
          Saved
        </>
      )}
    </button>
  );
  return (
    <>
      {!focus && (
        <header>
          {children}
          <span className="mobile-brand">Leaf</span>
          <div className="crumb">
            Documents <span>/</span>
          </div>
          <strong className="truncate">{title || "Untitled"}</strong>
          <div className="grow" />
          <span className="pending" role="status">
            {state.saving
              ? "Saving…"
              : state.failure
                ? "Not saved"
                : dirty
                  ? "Unsaved changes"
                  : ""}
          </span>
          {action}
          {share}
        </header>
      )}
      {!focus && editor && <Toolbar editor={editor} />}
      {state.failure && (
        <div className="notice" role="alert">
          {conflict ? (
            <>
              <span>
                A newer version was saved. Copy any edits you want to keep
                before reloading.
              </span>
              <button onClick={onReload}>Reload latest</button>
            </>
          ) : (
            state.failure
          )}
        </div>
      )}
      <div className="scroller">
        <article>
          <textarea
            rows={1}
            spellCheck={false}
            ref={field}
            className="title"
            aria-label="Document title"
            maxLength={160}
            value={title}
            placeholder="Untitled"
            onChange={(e) => {
              setTitle(e.target.value.replace(/[\r\n]+/g, " "));
              dispatch({ type: "edit" });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                editor?.commands.focus("start");
                // Tiptap defers focus by a frame. Route immediate typing to the body.
                editor?.view.focus();
              }
            }}
          />
          <div className="meta">
            <span className="avatar">{initials(owner)}</span>
            <b>{owner}</b> ·{" "}
            <time dateTime={doc.updated_at}>{formatTime(doc.updated_at)}</time>
          </div>
          <EditorContent
            editor={editor}
            className={editor?.isEmpty ? "blank" : ""}
          />
        </article>
      </div>
      <footer>
        {focus && action}
        <span className="grow" />
        {words} {words === 1 ? "word" : "words"}
        <span className="divider" />
        <button
          onClick={toggleFocus}
          title={focus ? "Exit focus (Esc)" : "Focus mode"}
        >
          {focus ? (
            <>
              <Minimize2 />
              Exit focus
            </>
          ) : (
            <>
              <Maximize2 />
              Focus
            </>
          )}
        </button>
      </footer>
    </>
  );
}
