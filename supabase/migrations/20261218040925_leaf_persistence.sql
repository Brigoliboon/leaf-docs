-- Tables are private. PostgREST only exposes the invoker wrappers at the end.
create schema leaf;
revoke all on schema leaf from public, anon, authenticated;
grant usage on schema leaf to authenticated;

create table leaf.profiles (
  workspace_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  display_name text not null,
  primary key (workspace_id, id),
  unique (workspace_id, display_name)
);

-- Validate the supported Tiptap tree before accepting client JSON.
create function leaf.valid_node(n jsonb, parent text, depth int)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  kind text := n->>'type';
  children jsonb := coalesce(n->'content', '[]');
  child jsonb;
begin
  if depth > 32 or kind is null or jsonb_typeof(n) <> 'object'
     or jsonb_typeof(children) <> 'array' then return false; end if;
  if not (case
    when parent = 'root' then kind = 'doc'
    when parent in ('doc','listItem') then kind in ('paragraph','heading','orderedList','bulletList')
    when parent in ('orderedList','bulletList') then kind = 'listItem'
    when parent in ('heading','paragraph') then kind in ('text','hardBreak')
    else false end) then return false; end if;

  if (kind <> 'text' and (n ? 'marks' or n ? 'text'))
     or (n ? 'attrs' and jsonb_typeof(n->'attrs') <> 'object') then return false; end if;
  if kind = 'text' then
    if n ? 'marks' and jsonb_typeof(n->'marks') <> 'array' then return false; end if;
    return jsonb_typeof(n->'text') = 'string' and length(n->>'text') > 0
      and not (n ? 'content')
      and jsonb_array_length(coalesce(n->'marks','[]')) = (select count(distinct m) from jsonb_array_elements(coalesce(n->'marks','[]')) m)
      and jsonb_typeof(coalesce(n->'marks','[]')) = 'array'
      and not exists (
        select from jsonb_array_elements(coalesce(n->'marks','[]')) m
        where m not in ('{"type":"bold"}'::jsonb,'{"type":"italic"}','{"type":"underline"}')
      );
  end if;
  if kind = 'hardBreak' then return n = '{"type":"hardBreak"}'::jsonb; end if;
  if kind in ('doc','orderedList','bulletList','listItem') and children = '[]' then return false; end if;
  if kind = 'listItem' and (children->0->>'type') is distinct from 'paragraph' then return false; end if;
  if kind = 'heading' and coalesce(n->'attrs'->'level','null') not in ('1','2','3') then return false; end if;
  if kind = 'orderedList' and n->'attrs' ? 'start' and jsonb_typeof(n->'attrs'->'start') <> 'number' then return false; end if;
  for child in select value from jsonb_array_elements(children) loop
    if leaf.valid_node(child, kind, depth + 1) is not true then return false; end if;
  end loop;
  return true;
end;
$$;

create table leaf.documents (
  workspace_id uuid not null,
  id uuid not null default gen_random_uuid(),
  owner_id uuid not null,
  title text not null check (char_length(title) between 1 and 160 and title ~ '[^[:space:]]'),
  content jsonb not null check (case when octet_length(content::text) <= 1048576
    then leaf.valid_node(content, 'root', 0) is true else false end),
  revision integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, id),
  foreign key (workspace_id, owner_id) references leaf.profiles on delete cascade
);
create index documents_by_owner on leaf.documents(workspace_id, owner_id, updated_at desc);

create table leaf.document_editors (
  workspace_id uuid not null,
  document_id uuid not null,
  profile_id uuid not null,
  primary key (workspace_id, document_id, profile_id),
  foreign key (workspace_id, document_id) references leaf.documents on delete cascade,
  foreign key (workspace_id, profile_id) references leaf.profiles on delete cascade
);
create index editors_by_profile on leaf.document_editors(workspace_id, profile_id, document_id);

revoke all on all tables in schema leaf from public, anon, authenticated;
alter table leaf.profiles enable row level security;
alter table leaf.documents enable row level security;
alter table leaf.document_editors enable row level security;

-- No direct client grants. Restrict any future row permissions to this workspace.
create policy workspace_profiles on leaf.profiles to authenticated
  using (workspace_id = (select auth.uid())) with check (workspace_id = (select auth.uid()));
create policy workspace_documents on leaf.documents to authenticated
  using (workspace_id = (select auth.uid())) with check (workspace_id = (select auth.uid()));
create policy workspace_editors on leaf.document_editors to authenticated
  using (workspace_id = (select auth.uid())) with check (workspace_id = (select auth.uid()));

-- Definer helpers bypass RLS. Scope every operation to auth.uid() explicitly.
create function leaf.init_workspace() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w uuid := auth.uid();
begin
  if w is null then raise insufficient_privilege; end if;
  insert into leaf.profiles(workspace_id, display_name)
    values (w,'Alex Rivera'), (w,'Jamie Chen'), (w,'Sam Patel')
    on conflict (workspace_id, display_name) do nothing;
  return (select jsonb_agg(jsonb_build_object('id',id,'display_name',display_name) order by display_name)
    from leaf.profiles where workspace_id = w);
end;
$$;

create function leaf.can_edit(d leaf.documents, actor uuid) returns boolean
language sql stable set search_path = '' as $$
  select d.workspace_id = auth.uid() and (d.owner_id = actor or exists (
    select from leaf.document_editors e where e.workspace_id = d.workspace_id
      and e.document_id = d.id and e.profile_id = actor
  ));
$$;

create function leaf.list_documents(actor uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'title',d.title,
    'owner_id',d.owner_id,'updated_at',d.updated_at,'revision',d.revision)
    order by d.updated_at desc, d.id), '[]')
  from leaf.documents d where d.workspace_id = auth.uid() and leaf.can_edit(d, actor);
$$;

create function leaf.read_document(actor uuid, doc_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select (to_jsonb(d) - 'workspace_id') || jsonb_build_object('editor_ids',
    coalesce((select jsonb_agg(e.profile_id order by e.profile_id) from leaf.document_editors e
      where e.workspace_id = d.workspace_id and e.document_id = d.id), '[]'))
  from leaf.documents d where d.workspace_id = auth.uid() and d.id = doc_id and leaf.can_edit(d, actor);
$$;

create function leaf.create_document(actor uuid, title text, content jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  insert into leaf.documents(workspace_id, owner_id, title, content)
    values(auth.uid(), actor, btrim(title), content) returning id into new_id;
  return leaf.read_document(actor, new_id);
end;
$$;

create function leaf.save_document(actor uuid, doc_id uuid, title text, content jsonb, expected_revision integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update leaf.documents d set title = btrim($3), content = $4,
    revision = d.revision + 1, updated_at = clock_timestamp()
    where d.workspace_id = auth.uid() and d.id = doc_id
      and d.revision = expected_revision and leaf.can_edit(d, actor);
  if found then return leaf.read_document(actor, doc_id); end if;
  if leaf.read_document(actor, doc_id) is not null then
    raise exception 'Newer revision available' using errcode = 'PT409';
  end if;
  return null;
end;
$$;

create function leaf.grant_editor(actor uuid, doc_id uuid, recipient uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select from leaf.documents d join leaf.profiles p on p.workspace_id = d.workspace_id
    where d.workspace_id = auth.uid() and d.id = doc_id and d.owner_id = actor
      and p.id = recipient and p.id <> actor
  ) then return false; end if;
  insert into leaf.document_editors values (auth.uid(),doc_id,recipient) on conflict do nothing;
  return true;
end;
$$;

revoke execute on all functions in schema leaf from public, anon, authenticated;

create function public.init_workspace() returns jsonb
language sql volatile security invoker set search_path = '' as $$
  select leaf.init_workspace();
$$;
revoke execute on function public.init_workspace() from public, anon;
grant execute on function public.init_workspace(), leaf.init_workspace() to authenticated;

create function public.list_documents(actor uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select leaf.list_documents(actor);
$$;
revoke execute on function public.list_documents(uuid) from public, anon;
grant execute on function public.list_documents(uuid), leaf.list_documents(uuid) to authenticated;

create function public.read_document(actor uuid, doc_id uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select leaf.read_document(actor, doc_id);
$$;
revoke execute on function public.read_document(uuid, uuid) from public, anon;
grant execute on function public.read_document(uuid, uuid), leaf.read_document(uuid, uuid) to authenticated;

create function public.create_document(actor uuid, title text, content jsonb) returns jsonb
language sql volatile security invoker set search_path = '' as $$
  select leaf.create_document(actor, title, content);
$$;
revoke execute on function public.create_document(uuid, text, jsonb) from public, anon;
grant execute on function public.create_document(uuid, text, jsonb), leaf.create_document(uuid, text, jsonb) to authenticated;

create function public.save_document(actor uuid, doc_id uuid, title text, content jsonb, expected_revision integer) returns jsonb
language sql volatile security invoker set search_path = '' as $$
  select leaf.save_document(actor, doc_id, title, content, expected_revision);
$$;
revoke execute on function public.save_document(uuid, uuid, text, jsonb, integer) from public, anon;
grant execute on function public.save_document(uuid, uuid, text, jsonb, integer), leaf.save_document(uuid, uuid, text, jsonb, integer) to authenticated;

create function public.grant_editor(actor uuid, doc_id uuid, recipient uuid) returns boolean
language sql volatile security invoker set search_path = '' as $$
  select leaf.grant_editor(actor, doc_id, recipient);
$$;
revoke execute on function public.grant_editor(uuid, uuid, uuid) from public, anon;
grant execute on function public.grant_editor(uuid, uuid, uuid), leaf.grant_editor(uuid, uuid, uuid) to authenticated;
