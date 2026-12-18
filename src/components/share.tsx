import { useRef, useState } from "react";
import { UserPlus, X } from "lucide-react";
import type { LeafDocument, Profile, documentStore } from "@/lib/documents";
import { initials } from "@/lib/workspace";

type Props = {
  doc: LeafDocument;
  actor: string;
  profiles: Profile[];
  store: ReturnType<typeof documentStore>;
  dirty: boolean;
};

export function Share({ actor, doc, profiles, store, dirty }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [editors, setEditors] = useState(doc.editor_ids);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  async function show() {
    dialog.current?.showModal();
    if (pending) return;
    setPending("loading");
    setError("");
    try {
      setEditors((await store.read(actor, doc.id)).editor_ids);
    } catch {
      setError("Couldn’t refresh access. Close and reopen to refresh.");
    } finally {
      setPending("");
    }
  }
  async function grant(id: string) {
    setPending(id);
    setError("");
    try {
      await store.grant(actor, doc.id, id);
      setEditors((ids) => [...ids, id]);
    } catch {
      setError(
        "Couldn’t share this document. Check your connection and try again.",
      );
    } finally {
      setPending("");
    }
  }
  return (
    <>
      <button className="primary share" onClick={show}>
        <UserPlus />
        Share
      </button>
      <dialog className="sharing" ref={dialog} aria-label="Share document">
        <div className="flex items-center justify-between">
          <h2>Share document</h2>
          <button
            aria-label="Close sharing"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <p className="truncate">{doc.title}</p>
        {dirty && <p>Only saved changes are visible to editors.</p>}
        <div aria-live="polite">
          {pending === "loading" ? (
            <p>Checking access…</p>
          ) : (
            profiles.map((p) => (
              <div className="person" key={p.id}>
                <span className="avatar">{initials(p.display_name)}</span>
                <span className="grow">{p.display_name}</span>
                {p.id === doc.owner_id ? (
                  "Owner"
                ) : editors.includes(p.id) ? (
                  "Editor"
                ) : (
                  <button
                    disabled={!!pending}
                    aria-label={"Give edit access to " + p.display_name}
                    onClick={() => grant(p.id)}
                  >
                    {pending === p.id ? "Sharing…" : "Add editor"}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
        {error && (
          <p role="alert" className="text-red-800">
            {error}
          </p>
        )}
        <p>
          Switch demo profiles in the sidebar to open this document as a
          teammate.
        </p>
      </dialog>
    </>
  );
}
