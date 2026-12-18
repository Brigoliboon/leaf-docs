import { createClient } from "@supabase/supabase-js";
import { expect, it } from "vitest";
import { documentStore } from "./documents";

// Live check only. Two isolated anonymous users and synthetic data are created.
const live = process.env.npm_lifecycle_event === "test:db";

it.runIf(live)("isolates workspaces, enforces grants and serializes competing saves", async () => {
  const connect = () => createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const client = connect();
  const db = documentStore(client);
  const outsider = documentStore(connect());
  const denied = { reason: "unavailable" };

  const guest = await client.rpc("init_workspace");
  expect(guest.error?.code).toBe("42501");
  const [profiles, repeated] = await Promise.all([db.open(), db.open()]);
  expect(profiles).toHaveLength(3);
  expect(repeated).toEqual(profiles);
  const [owner, editor, third] = profiles.map(p => p.id);
  const [foreign] = await outsider.open();
  const draft = {
    title: "Agenda",
    content: { type: "doc", content: [{ type: "paragraph", content: [
      { type: "text", text: "Review", marks: [{ type: "bold" }] },
    ] }] },
  };
  await expect(db.create(owner, { ...draft, title: "   " })).rejects.toMatchObject({ reason: "invalid" });
  await expect(db.create(owner, { ...draft, content: { type: "doc", content: [{ type: "script" }] } }))
    .rejects.toMatchObject({ reason: "invalid" });
  const doc = await db.create(owner, draft);
  expect(doc).toMatchObject({ ...draft, owner_id: owner, revision: 1 });
  expect(await db.list(owner)).toHaveLength(1);
  expect(await db.list(editor)).toEqual([]);
  await expect(db.read(editor, doc.id)).rejects.toMatchObject(denied);
  await expect(db.grant(owner, doc.id, foreign.id)).rejects.toMatchObject(denied);
  await db.grant(owner, doc.id, editor);
  await db.grant(owner, doc.id, editor);

  // A second client restores the same anonymous identity after a reload.
  const session = (await client.auth.getSession()).data.session!;
  const restored = connect();
  const { error } = await restored.auth.setSession(session);
  expect(error).toBeNull();
  const reopened = documentStore(restored);
  expect(await reopened.open()).toEqual(profiles);
  expect(await reopened.list(editor)).toMatchObject([{ id: doc.id, owner_id: owner }]);
  expect(await reopened.read(editor, doc.id)).toMatchObject({ ...draft, editor_ids: [editor] });
  await expect(db.grant(editor, doc.id, third)).rejects.toMatchObject(denied);
  for (const [store, actor] of [[db, third], [outsider, foreign.id], [outsider, owner]] as const) {
    expect(await store.list(actor)).toEqual([]);
    await expect(store.read(actor, doc.id)).rejects.toMatchObject(denied);
    await expect(store.save(actor, doc.id, 1, draft)).rejects.toMatchObject(denied);
  }

  const updated = await reopened.save(editor, doc.id, 1, { ...draft, title: "Minutes" });
  expect(updated.revision).toBe(2);
  const results = await Promise.allSettled([
    db.save(owner, doc.id, 2, { ...draft, title: "Owner update" }),
    reopened.save(editor, doc.id, 2, { ...draft, title: "Editor update" }),
  ]);
  expect(results.filter(r => r.status === "rejected")).toMatchObject([
    { reason: { reason: "conflict" } },
  ]);
  const winner = results.find(r => r.status === "fulfilled");
  expect(winner?.value.revision).toBe(3);
  expect(await db.read(owner, doc.id)).toEqual(winner?.value);
}, 90000);
