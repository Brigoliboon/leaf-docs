import type { SupabaseClient } from "@supabase/supabase-js";
import type { JSONContent } from "@tiptap/core";
import { getSupabaseClient } from "./supabase";

export type Profile = { id: string; display_name: string };
export type Summary = {
  id: string;
  owner_id: string;
  title: string;
  revision: number;
  updated_at: string;
};
export type Draft = { title: string; content: JSONContent };
export type LeafDocument = Summary & Draft & { editor_ids: string[] };

export class DocumentError extends Error {
  constructor(public readonly reason: "conflict" | "unavailable" | "invalid" | "request", message: string) {
    super(message);
  }
}

export function documentStore(client: SupabaseClient = getSupabaseClient()) {
  async function call<T>(name: string, args: Record<string, unknown>): Promise<T> {
    const { data, error } = await client.rpc(name, args);
    if (error?.code === "PT409") {
      throw new DocumentError("conflict", "A newer version exists. Keep your changes or reload the document.");
    }
    if (error?.code === "23514" || error?.code === "23502") {
      throw new DocumentError("invalid", "Check the title, formatting and document size.");
    }
    if (error) throw new DocumentError("request", "Request failed. Check your connection and retry.");
    if (data === null || data === false) {
      throw new DocumentError("unavailable", "This document or action is unavailable.");
    }
    return data as T;
  }

  async function initialize() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      const result = await client.auth.signInAnonymously();
      if (result.error) throw result.error;
    }
    return call<Profile[]>("init_workspace", {});
  }

  let pending: Promise<Profile[]> | undefined;
  return {
    // Concurrent mounts must share one sign-in attempt. Allow retry after failure.
    open() {
      return pending ??= initialize().finally(() => { pending = undefined; });
    },
    list: (actor: string) => call<Summary[]>("list_documents", { actor }),
    read: (actor: string, id: string) => call<LeafDocument>("read_document", { actor, doc_id: id }),
    create: (actor: string, draft: Draft) =>
      call<LeafDocument>("create_document", { actor, title: draft.title, content: draft.content }),
    save: (actor: string, id: string, revision: number, draft: Draft) =>
      call<LeafDocument>("save_document", {
        actor, doc_id: id, expected_revision: revision, title: draft.title, content: draft.content,
      }),
    grant: (actor: string, id: string, recipient: string) =>
      call<boolean>("grant_editor", { actor, doc_id: id, recipient }),
  };
}
