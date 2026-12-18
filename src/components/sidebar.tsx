import Image from "next/image";
import { FileText, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import mark from "@/app/icon.svg";
import type { Profile, Summary } from "@/lib/documents";
import { filterDocuments, formatTime, initials } from "@/lib/workspace";

type Props = {
  profiles: Profile[];
  actor: Profile;
  documents: Summary[];
  current?: string;
  onOpen: (id: string) => void;
  onNew: () => void;
  onClose?: () => void;
};

export function Sidebar({
  profiles,
  actor,
  documents,
  current,
  onOpen,
  onNew,
  onClose,
}: Props) {
  const [query, setQuery] = useState("");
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
        <button className="primary w-full" onClick={onNew}>
          <Plus />
          New document
        </button>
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
        <span className="avatar">{initials(actor.display_name)}</span>
        <div>
          {actor.display_name}
          <small>Demo profile</small>
        </div>
      </div>
    </aside>
  );
}
