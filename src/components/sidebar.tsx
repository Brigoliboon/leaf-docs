import Image from "next/image";
import { Upload, FileText, Plus, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import mark from "@/app/icon.svg";
import type { Profile, Summary } from "@/lib/documents";
import { filterDocuments, formatTime, initials } from "@/lib/workspace";

type Props = {
  profiles: Profile[];
  actor: Profile;
  documents: Summary[];
  current?: string;
  onOpen: (id: string) => void;
  onImport: (file: File) => void;
  onSwitch: (profile: Profile) => void;
  onNew: () => void;
  onClose?: () => void;
};

export function Sidebar({
  profiles,
  actor,
  documents,
  current,
  onOpen,
  onImport,
  onSwitch,
  onNew,
  onClose,
}: Props) {
  const [query, setQuery] = useState("");
  const profileDialog = useRef<HTMLDialogElement>(null);
  const { owned, shared } = filterDocuments(documents, actor.id, query);
  function section(label: string, items: Summary[], empty: string) {
    return (
      <section>
        <h2>{label}</h2>
        {items.map((d) => (
          <button
            key={d.id}
            className="doc"
            aria-current={d.id === current ? "page" : undefined}
            onClick={() => onOpen(d.id)}
          >
            <FileText />
            <span className="min-w-0">
              <span className="block truncate">{d.title}</span>
              <small>
                {d.owner_id === actor.id
                  ? "You"
                  : profiles.find((p) => p.id === d.owner_id)
                      ?.display_name}{" "}
                ·{" "}
                <time dateTime={d.updated_at}>{formatTime(d.updated_at)}</time>
              </small>
            </span>
          </button>
        ))}
        {!items.length && (
          <p>{query.trim() ? "No matching documents" : empty}</p>
        )}
      </section>
    );
  }
  return (
    <aside aria-label="Document navigation">
      <div className="brand">
        <Image src={mark} alt="" width={32} height={32} />
        Leaf
        {onClose && (
          <button
            className="ml-auto"
            onClick={onClose}
            aria-label="Close documents"
          >
            <X />
          </button>
        )}
      </div>
      <div className="rail">
        <div className="flex gap-2">
          <button className="primary grow" onClick={onNew}>
            <Plus />
            New document
          </button>
          <label className="picker" title="Import text">
            <Upload />
            <input
              aria-label="Import text"
              type="file"
              accept=".txt"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onImport(file);
              }}
            />
          </label>
        </div>
        <small className="mt-2 text-center">
          Import UTF-8 .txt · Up to 256 KiB
        </small>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search documents"
            placeholder="Search documents"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd>/</kbd>
        </label>
        {section("Owned by me", owned, "Your new documents will appear here.")}
        {section("Shared with me", shared, "No one has shared a document yet.")}
      </div>
      <div className="landscape" aria-hidden="true" />
      <div className="profile">
        <button
          className="profile-trigger"
          aria-label={`Switch demo profile, currently ${actor.display_name}`}
          onClick={() => profileDialog.current?.showModal()}
        >
          <span className="avatar">{initials(actor.display_name)}</span>
          <span>
            {actor.display_name}
            <small>Switch demo profile</small>
          </span>
        </button>
      </div>
      <dialog
        className="profile-dialog"
        ref={profileDialog}
        aria-label="Switch demo profile"
        onClick={(event) => {
          if (event.target === profileDialog.current)
            profileDialog.current.close();
        }}
      >
        <div className="profile-dialog-card">
          <div className="profile-dialog-heading">
            <div>
              <h2>Switch demo profile</h2>
              <p>Local prototype · Changes stay in this browser.</p>
            </div>
            <button
              aria-label="Close profile switcher"
              onClick={() => profileDialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="profile-options">
            {profiles.map((profile) => {
              const current = profile.id === actor.id;
              return (
                <div className="profile-option" key={profile.id}>
                  <span className="avatar">
                    {initials(profile.display_name)}
                  </span>
                  <span className="grow">{profile.display_name}</span>
                  <button
                    disabled={current}
                    onClick={() => {
                      profileDialog.current?.close();
                      onSwitch(profile);
                    }}
                  >
                    {current ? "Current" : "Switch"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </dialog>
    </aside>
  );
}
