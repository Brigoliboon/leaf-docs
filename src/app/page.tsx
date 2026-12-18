"use client";

import Image from "next/image";
import { LoaderCircle, PanelLeft, Plus, X } from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";
import { importText, ImportError } from "@/lib/import-text";
import { Share } from "@/components/share";
import { Sidebar } from "@/components/sidebar";
import { DocumentEditor } from "@/components/editor";
import {
  DocumentError,
  documentStore,
  type Profile,
  type Summary,
  type LeafDocument,
} from "@/lib/documents";
import { clean, nextTitle, saveState } from "@/lib/workspace";
import illustration from "./workspace.svg";

type Store = ReturnType<typeof documentStore>;
type WorkspaceData = {
  store: Store;
  profiles: Profile[];
  profile: Profile;
  documents: Summary[];
  initial?: LeafDocument;
  warning?: string;
};
let client: Store | undefined;

async function loadWorkspace(): Promise<WorkspaceData> {
  const store = (client ??= documentStore());
  const profiles = await store.open();
  const selected = sessionStorage.getItem("leaf.profile");
  const profile = profiles.find((p) => p.id === selected) ?? profiles[0];
  const actor = profile.id;
  const documents = await store.list(actor);
  const id = new URL(location.href).searchParams.get("doc") ?? documents[0]?.id;
  const data = { store, profiles, documents, profile };
  if (!id) return data;
  if (!documents.some((d) => d.id === id))
    return {
      ...data,
      warning: "This document is unavailable in your workspace.",
    };
  return { ...data, initial: await store.read(actor, id) };
}

export default function Home() {
  const [data, setData] = useState<WorkspaceData>();
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    loadWorkspace()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled)
          setError(
            client
              ? "Couldn’t open your workspace. Check your connection and try again."
              : "Leaf needs a Supabase URL and publishable key. Check .env.example and rebuild.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);
  if (data) return <Workspace {...data} />;
  return (
    <main className="welcome h-dvh">
      {error ? (
        <>
          <p role="alert">{error}</p>
          <button
            className="primary"
            onClick={() => {
              setError("");
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </button>
        </>
      ) : (
        <p role="status" className="flex items-center gap-2">
          <LoaderCircle className="animate-spin" />
          Opening your workspace…
        </p>
      )}
    </main>
  );
}

function Workspace({
  store,
  profiles,
  documents,
  initial,
  warning,
  profile,
}: WorkspaceData) {
  const [actor, setActor] = useState(profile);
  const [list, setList] = useState(documents);
  const [doc, setDoc] = useState(initial);
  const [version, setVersion] = useState(0);
  const [fresh, setFresh] = useState(false);
  const [state, dispatch] = useReducer(saveState, clean);
  const [error, setError] = useState(warning);
  const [busy, setBusy] = useState(false);
  const [focus, setFocus] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const dirty = state.edits !== state.saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (document.querySelector(".sharing[open]")) return;
      if (e.key === "Escape") setFocus(false);
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || busy) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input,textarea,select,[contenteditable]")
      )
        return;
      e.preventDefault();
      setFocus(false);
      setCollapsed(false);
      if (matchMedia("(max-width: 860px)").matches) drawer.current?.showModal();
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>(
            "dialog[open] input[type=search], .desktop input[type=search]",
          )
          ?.focus(),
      );
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [busy]);

  function update(next: LeafDocument) {
    setDoc(next);
    setFresh(false);
    const { id, owner_id, title, updated_at, revision } = next;
    setList((items) =>
      [
        { id, owner_id, title, updated_at, revision },
        ...items.filter((d) => d.id !== next.id),
      ].sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)),
    );
  }
  async function open(id?: string, file?: File, as?: Profile) {
    if (busy) return;
    if (state.saving) {
      drawer.current?.close();
      setError("Wait for the save to finish and try again.");
      return;
    }
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    drawer.current?.close();
    setBusy(true);
    setError("");
    try {
      let next: LeafDocument | undefined;
      if (as) {
        // Commit the switch only once both calls succeed. Keep the previous draft on failure.
        const items = await store.list(as.id);
        const target = items.find((item) => item.id === doc?.id) ?? items[0];
        next = target ? await store.read(as.id, target.id) : undefined;
        sessionStorage.setItem("leaf.profile", as.id);
        setActor(as);
        setList(items);
        setDoc(next);
      } else {
        next = id
          ? await store.read(actor.id, id)
          : await store.create(
              actor.id,
              file
                ? await importText(file)
                : {
                    title: nextTitle(list),
                    content: { type: "doc", content: [{ type: "paragraph" }] },
                  },
            );
        update(next);
      }
      setFresh(!id && !file && !as);
      // Remount only on open or explicit reload. Saving must keep selection and undo history.
      setVersion((n) => n + 1);
      dispatch({ type: "reset" });
      const url = new URL(location.href);
      if (next) url.searchParams.set("doc", next.id);
      else url.searchParams.delete("doc");
      history.replaceState(history.state, "", url);
    } catch (err) {
      setError(
        err instanceof ImportError || err instanceof DocumentError
          ? err.message
          : "Couldn’t open the document. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const nav = {
    actor,
    profiles,
    documents: list,
    current: doc?.id,
    onOpen: open,
    onImport: (file: File) => open(undefined, file),
    onSwitch: (as: Profile) => open(undefined, undefined, as),
    onNew: () => open(),
  };
  const toggle = (
    <button
      aria-label="Toggle documents"
      onClick={() => {
        if (matchMedia("(max-width: 860px)").matches)
          drawer.current?.showModal();
        else setCollapsed(!collapsed);
      }}
    >
      <PanelLeft />
    </button>
  );
  return (
    <>
      {busy && (
        <div className="busy" role="status">
          <LoaderCircle className="animate-spin" />
          Opening document…
        </div>
      )}
      <div className="flex h-dvh" inert={busy}>
        <dialog
          ref={drawer}
          aria-label="Documents"
          onClick={(e) => {
            if (e.target === drawer.current) drawer.current.close();
          }}
        >
          <Sidebar
            key={actor.id}
            {...nav}
            onClose={() => drawer.current?.close()}
          />
        </dialog>
        {!focus && !collapsed && (
          <div className="desktop">
            <Sidebar key={actor.id} {...nav} />
          </div>
        )}
        <main className="flex min-w-0 flex-1 flex-col">
          {error && (
            <div className="notice" role="alert">
              {error}
              <button aria-label="Dismiss" onClick={() => setError("")}>
                <X />
              </button>
            </div>
          )}
          {doc ? (
            <DocumentEditor
              key={version}
              share={
                actor.id === doc.owner_id ? (
                  <Share
                    actor={actor.id}
                    doc={doc}
                    profiles={profiles}
                    store={store}
                    dirty={dirty}
                  />
                ) : (
                  <span className="role">Editor</span>
                )
              }
              doc={doc}
              actor={actor.id}
              owner={
                profiles.find((p) => p.id === doc.owner_id)?.display_name ??
                "Teammate"
              }
              store={store}
              state={state}
              dispatch={dispatch}
              onSaved={update}
              onReload={() => open(doc.id)}
              focus={focus}
              toggleFocus={() => setFocus(!focus)}
              fresh={fresh}
            >
              {toggle}
            </DocumentEditor>
          ) : (
            <>
              <header>
                {toggle}
                <b>Documents</b>
              </header>
              <div className="welcome flex-1">
                <Image src={illustration} width={260} height={174} alt="" />
                <h1>{list.length ? "Choose a document" : "A fresh page"}</h1>
                <p>
                  {list.length
                    ? "Open a document from the sidebar or start a new one."
                    : "Create your first document to start writing."}
                </p>
                <button className="primary" onClick={() => open()}>
                  <Plus />
                  New document
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}
