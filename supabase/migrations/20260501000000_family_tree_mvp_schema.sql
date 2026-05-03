create extension if not exists pgcrypto;

create schema if not exists app_private;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  has_app_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.family_trees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  owner_id uuid not null references auth.users(id) on delete cascade,
  visibility text not null default 'private' check (visibility in ('private', 'link', 'public')),
  share_token text unique not null default encode(gen_random_bytes(18), 'hex'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tree_memberships (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.family_trees(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  invited_email text,
  role text not null check (role in ('viewer', 'editor', 'owner')),
  status text not null default 'active' check (status in ('invited', 'active', 'revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint membership_user_or_email check (user_id is not null or invited_email is not null),
  constraint membership_unique_user unique (tree_id, user_id),
  constraint membership_unique_email unique (tree_id, invited_email)
);

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.family_trees(id) on delete cascade,
  full_name text not null,
  other_names text,
  gender text,
  birth_date date,
  death_date date,
  notes text,
  hometown text,
  address text,
  occupation text,
  short_bio text,
  photo_url text,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.relationship_types (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid references public.family_trees(id) on delete cascade,
  code text not null,
  label_vi text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  constraint relationship_type_scope check (
    (is_system = true and tree_id is null)
    or (is_system = false and tree_id is not null)
  )
);

create unique index if not exists relationship_type_unique_system_code
on public.relationship_types (code)
where tree_id is null;

create unique index if not exists relationship_type_unique_tree_code
on public.relationship_types (tree_id, code)
where tree_id is not null;

create table if not exists public.relationships (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.family_trees(id) on delete cascade,
  person_a_id uuid not null references public.people(id) on delete cascade,
  person_b_id uuid not null references public.people(id) on delete cascade,
  relationship_type_id uuid not null references public.relationship_types(id),
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint relationship_not_self check (person_a_id <> person_b_id),
  constraint relationship_unique_edge unique (tree_id, person_a_id, person_b_id, relationship_type_id)
);

create table if not exists public.imports (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.family_trees(id) on delete cascade,
  created_by uuid references auth.users(id),
  source_filename text,
  status text not null default 'uploaded' check (status in ('uploaded', 'parsed', 'completed', 'failed')),
  total_rows integer not null default 0,
  success_rows integer not null default 0,
  error_rows integer not null default 0,
  errors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function app_private.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function app_private.set_updated_at();

drop trigger if exists family_trees_updated_at on public.family_trees;
create trigger family_trees_updated_at
before update on public.family_trees
for each row execute function app_private.set_updated_at();

drop trigger if exists tree_memberships_updated_at on public.tree_memberships;
create trigger tree_memberships_updated_at
before update on public.tree_memberships
for each row execute function app_private.set_updated_at();

drop trigger if exists people_updated_at on public.people;
create trigger people_updated_at
before update on public.people
for each row execute function app_private.set_updated_at();

drop trigger if exists relationships_updated_at on public.relationships;
create trigger relationships_updated_at
before update on public.relationships
for each row execute function app_private.set_updated_at();

drop trigger if exists imports_updated_at on public.imports;
create trigger imports_updated_at
before update on public.imports
for each row execute function app_private.set_updated_at();

create or replace function app_private.has_tree_role(target_tree_id uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.tree_memberships tm
    where tm.tree_id = target_tree_id
      and tm.user_id = auth.uid()
      and tm.status = 'active'
      and tm.role = any(allowed_roles)
  );
$$;

create or replace function app_private.can_read_tree(target_tree_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.family_trees ft
    where ft.id = target_tree_id
      and (
        ft.owner_id = auth.uid()
        or ft.visibility = 'public'
        or app_private.has_tree_role(target_tree_id, array['viewer', 'editor', 'owner'])
      )
  );
$$;

grant usage on schema app_private to anon, authenticated;
grant execute on all functions in schema app_private to anon, authenticated;

create or replace function app_private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, email, display_name, has_app_password)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email),
    exists (
      select 1
      from auth.identities i
      where i.user_id = new.id
        and i.provider = 'email'
    )
  )
  on conflict (id) do update set
    email = excluded.email,
    display_name = coalesce(public.profiles.display_name, excluded.display_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function app_private.handle_new_user();

alter table public.profiles enable row level security;
alter table public.family_trees enable row level security;
alter table public.tree_memberships enable row level security;
alter table public.people enable row level security;
alter table public.relationship_types enable row level security;
alter table public.relationships enable row level security;
alter table public.imports enable row level security;

drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self on public.profiles
for select using (id = auth.uid());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists family_trees_select_readable on public.family_trees;
create policy family_trees_select_readable on public.family_trees
for select using (app_private.can_read_tree(id));

drop policy if exists family_trees_insert_authenticated on public.family_trees;
create policy family_trees_insert_authenticated on public.family_trees
for insert with check (owner_id = auth.uid());

drop policy if exists family_trees_update_owner on public.family_trees;
create policy family_trees_update_owner on public.family_trees
for update using (app_private.has_tree_role(id, array['owner']))
with check (app_private.has_tree_role(id, array['owner']));

drop policy if exists memberships_select_same_tree on public.tree_memberships;
create policy memberships_select_same_tree on public.tree_memberships
for select using (app_private.can_read_tree(tree_id));

drop policy if exists memberships_insert_owner on public.tree_memberships;
create policy memberships_insert_owner on public.tree_memberships
for insert with check (
  app_private.has_tree_role(tree_id, array['owner'])
  or exists (
    select 1
    from public.family_trees ft
    where ft.id = tree_id
      and ft.owner_id = auth.uid()
  )
);

drop policy if exists memberships_update_owner on public.tree_memberships;
create policy memberships_update_owner on public.tree_memberships
for update using (app_private.has_tree_role(tree_id, array['owner']))
with check (app_private.has_tree_role(tree_id, array['owner']));

drop policy if exists people_select_readable_tree on public.people;
create policy people_select_readable_tree on public.people
for select using (app_private.can_read_tree(tree_id));

drop policy if exists people_insert_editor on public.people;
create policy people_insert_editor on public.people
for insert with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists people_update_editor on public.people;
create policy people_update_editor on public.people
for update using (app_private.has_tree_role(tree_id, array['editor', 'owner']))
with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists people_delete_editor on public.people;
create policy people_delete_editor on public.people
for delete using (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists relationship_types_select_readable on public.relationship_types;
create policy relationship_types_select_readable on public.relationship_types
for select using (tree_id is null or app_private.can_read_tree(tree_id));

drop policy if exists relationship_types_insert_owner on public.relationship_types;
create policy relationship_types_insert_owner on public.relationship_types
for insert with check (tree_id is not null and app_private.has_tree_role(tree_id, array['owner']));

drop policy if exists relationship_types_update_owner on public.relationship_types;
create policy relationship_types_update_owner on public.relationship_types
for update using (tree_id is not null and app_private.has_tree_role(tree_id, array['owner']))
with check (tree_id is not null and app_private.has_tree_role(tree_id, array['owner']));

drop policy if exists relationships_select_readable_tree on public.relationships;
create policy relationships_select_readable_tree on public.relationships
for select using (app_private.can_read_tree(tree_id));

drop policy if exists relationships_insert_editor on public.relationships;
create policy relationships_insert_editor on public.relationships
for insert with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists relationships_update_editor on public.relationships;
create policy relationships_update_editor on public.relationships
for update using (app_private.has_tree_role(tree_id, array['editor', 'owner']))
with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists relationships_delete_editor on public.relationships;
create policy relationships_delete_editor on public.relationships
for delete using (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists imports_select_editor on public.imports;
create policy imports_select_editor on public.imports
for select using (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists imports_insert_editor on public.imports;
create policy imports_insert_editor on public.imports
for insert with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists imports_update_editor on public.imports;
create policy imports_update_editor on public.imports
for update using (app_private.has_tree_role(tree_id, array['editor', 'owner']))
with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

insert into public.relationship_types (tree_id, code, label_vi, is_system)
values
  (null, 'father', 'Cha', true),
  (null, 'mother', 'Mẹ', true),
  (null, 'child', 'Con', true),
  (null, 'sibling', 'Anh/chị/em ruột', true),
  (null, 'spouse', 'Vợ/chồng', true),
  (null, 'divorced_spouse', 'Đã ly hôn', true),
  (null, 'remarried_spouse', 'Tái hôn', true),
  (null, 'adoptive_parent', 'Cha mẹ nuôi', true),
  (null, 'adopted_child', 'Con nuôi', true),
  (null, 'guardian', 'Người giám hộ', true),
  (null, 'ward', 'Người được giám hộ', true),
  (null, 'in_law', 'Thông gia', true),
  (null, 'custom', 'Quan hệ khác', true)
on conflict do nothing;
