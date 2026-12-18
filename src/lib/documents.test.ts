import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, it, vi } from "vitest";
import { documentStore } from "./documents";

function setup() {
  const auth = {
    getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
    signInAnonymously: vi.fn().mockResolvedValue({ error: null }),
  };
  const rpc = vi.fn().mockResolvedValue({ data: [], error: null });
  return { auth, rpc, store: documentStore({ auth, rpc } as unknown as SupabaseClient) };
}

it("coalesces simultaneous opens and reuses a restored session", async () => {
  const { auth, rpc, store } = setup();
  await Promise.all([store.open(), store.open()]);
  expect(rpc).toHaveBeenCalledTimes(1);
  auth.getSession.mockResolvedValue({ data: { session: {} } });
  await store.open();
  expect(auth.signInAnonymously).toHaveBeenCalledTimes(1);
  expect(rpc).toHaveBeenCalledTimes(2);
});

it("allows a new attempt after a failed sign-in without calling the API as a guest", async () => {
  const { auth, rpc, store } = setup();
  auth.signInAnonymously.mockResolvedValueOnce({ error: new Error("offline") });
  await expect(store.open()).rejects.toThrow("offline");
  expect(rpc).not.toHaveBeenCalled();
  await expect(store.open()).resolves.toEqual([]);
});

it.each([
  ["PT409", "conflict"],
  ["23514", "invalid"],
  ["08006", "request"],
  [null, "unavailable"],
])("classifies save result %s without retrying a stale write", async (code, reason) => {
  const { rpc, store } = setup();
  rpc.mockResolvedValue({ data: null, error: code ? { code } : null });
  const draft = { title: "Minutes", content: { type: "doc" } };
  await expect(store.save("editor", "doc", 7, draft)).rejects.toMatchObject({ reason });
  expect(rpc).toHaveBeenCalledExactlyOnceWith("save_document", {
    actor: "editor", doc_id: "doc", expected_revision: 7, ...draft,
  });
});
