# Family Tree MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vietnamese family tree MVP with Supabase auth, Drive-like sharing, people management, a centered visual tree, and CSV/Excel import.

**Architecture:** Use Next.js 16 App Router with Server Components for data-heavy pages and small Client Components for forms, graph interaction, and import mapping. Supabase provides Auth, Postgres, RLS, and server-side session cookies through `@supabase/ssr`; server-only code owns admin reads for public/link share pages.

**Tech Stack:** Next.js 16.2.4, React 19.2.4, TypeScript, Tailwind CSS 4, DaisyUI 5.5.19, Supabase JS/SSR, Zod, read-excel-file, papaparse, @xyflow/react, lucide-react, Vitest.

**Project Constraints:** Do not create git worktrees. Do not run `git add`, `git commit`, or `git push`; the user will manage git updates manually. Existing dirty files may belong to the user, so inspect before editing and preserve unrelated changes.

---

## References Checked

- Next.js local docs:
  - `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`
  - `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md`
  - `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
  - `node_modules/next/dist/docs/01-app/02-guides/authentication.md`
- Supabase docs:
  - https://supabase.com/docs/guides/auth/quickstarts/nextjs
  - https://supabase.com/docs/guides/auth/server-side/creating-a-client
  - https://supabase.com/docs/guides/auth/auth-identity-linking
  - https://supabase.com/docs/guides/auth/social-login/auth-google
- DaisyUI Next.js docs:
  - https://daisyui.com/docs/install/nextjs/
- React Flow docs:
  - https://reactflow.dev/learn/getting-started/installation-and-requirements

## File Structure

Create or modify these files during implementation:

- Modify: `package.json` for scripts and dependencies.
- Modify: `package-lock.json` through `npm install`.
- Create: `.env.example` for Supabase environment names.
- Modify: `app/globals.css` to enable DaisyUI and app base styles.
- Modify: `app/layout.tsx` for Vietnamese metadata and root theme.
- Modify: `app/page.tsx` to route users to dashboard or login.
- Create: `proxy.ts` to refresh Supabase auth cookies.
- Create: `lib/supabase/client.ts` for browser Supabase client.
- Create: `lib/supabase/server.ts` for request-scoped server Supabase client.
- Create: `lib/supabase/admin.ts` for server-only privileged public/link reads.
- Create: `lib/supabase/proxy.ts` for session refresh.
- Create: `lib/auth/actions.ts` for sign-up, login, Google OAuth, logout, set password.
- Create: `lib/auth/session.ts` for profile/session helpers.
- Create: `lib/family/types.ts` for shared app domain types.
- Create: `lib/family/access.ts` for pure role/visibility helpers.
- Create: `lib/family/queries.ts` for server-side reads.
- Create: `lib/family/actions.ts` for people, relationship, sharing mutations.
- Create: `lib/import/parse.ts` for CSV/Excel parsing.
- Create: `lib/import/normalize.ts` for import validation and relationship resolution.
- Create: `lib/import/actions.ts` for persisting reviewed import rows.
- Create: `lib/tree/build-graph.ts` for centered graph generation.
- Create: `components/app/app-shell.tsx` for authenticated layout chrome.
- Create: `components/auth/auth-forms.tsx` for auth client forms.
- Create: `components/dashboard/dashboard-view.tsx` for dashboard UI.
- Create: `components/people/person-form.tsx` for add/edit person form.
- Create: `components/people/people-table.tsx` for search/list UI.
- Create: `components/relationships/relationship-editor.tsx` for relationship CRUD UI.
- Create: `components/tree/tree-view.tsx` for @xyflow/react rendering.
- Create: `components/sharing/sharing-panel.tsx` for Drive-like sharing UI.
- Create: `components/import/import-panel.tsx` for CSV/Excel import UI.
- Create: `app/(auth)/auth/login/page.tsx`.
- Create: `app/(auth)/auth/sign-up/page.tsx`.
- Create: `app/(auth)/auth/set-password/page.tsx`.
- Create: `app/auth/callback/route.ts`.
- Create: `app/(app)/layout.tsx`.
- Create: `app/(app)/dashboard/page.tsx`.
- Create: `app/(app)/people/page.tsx`.
- Create: `app/(app)/people/[id]/page.tsx`.
- Create: `app/(app)/tree/page.tsx`.
- Create: `app/(app)/import/page.tsx`.
- Create: `app/(app)/sharing/page.tsx`.
- Create: `app/(public-share)/share/[token]/page.tsx`.
- Create: `supabase/migrations/20260501000000_family_tree_mvp_schema.sql`.
- Create: `vitest.config.ts`.
- Create: `test/setup.ts`.
- Create: `test/family/access.test.ts`.
- Create: `test/import/normalize.test.ts`.
- Create: `test/tree/build-graph.test.ts`.

## Task 1: Dependencies, Scripts, And Global UI Foundation

**Files:**

- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Create: `.env.example`
- Create: `vitest.config.ts`
- Create: `test/setup.ts`

- [ ] **Step 1: Inspect dirty package files before dependency changes**

Run:

```powershell
git diff -- package.json package-lock.json
```

Expected: review output and preserve existing user changes when installing packages.

- [ ] **Step 2: Install runtime dependencies**

Run:

```powershell
npm install @supabase/supabase-js @supabase/ssr zod read-excel-file papaparse @xyflow/react lucide-react server-only
```

Expected: `package.json` and `package-lock.json` include the new runtime packages.

- [ ] **Step 3: Install test dependencies**

Run:

```powershell
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

Expected: dev dependencies are added.

- [ ] **Step 4: Add test scripts**

Modify `package.json` scripts to include:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Expected: existing scripts remain and `test` commands exist.

- [ ] **Step 5: Create Vitest config**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
    setupFiles: ["./test/setup.ts"],
  },
});
```

- [ ] **Step 6: Create test setup**

Create `test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 7: Create environment example**

Create `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 8: Enable DaisyUI in global CSS**

Replace `app/globals.css` with:

```css
@import "tailwindcss";
@plugin "daisyui";

@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

:root {
  color-scheme: light;
}

html,
body {
  min-height: 100%;
}

body {
  font-family: Arial, Helvetica, sans-serif;
}
```

- [ ] **Step 9: Update root layout metadata and language**

Modify `app/layout.tsx` so metadata and root tags are Vietnamese-friendly:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gia pha",
  description: "Quan ly va chia se cay gia pha gia dinh",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="corporate"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-base-100 text-base-content min-h-full">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 10: Replace starter home page with a route decision**

Modify `app/page.tsx`:

```tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  redirect("/auth/login");
}
```

This page depends on Task 3 Supabase server client; leave it until Task 3 if compiling each task separately.

- [ ] **Step 11: Run baseline verification**

Run:

```powershell
npm run lint
npm run test
```

Expected: lint and tests exit 0 after Task 3 supplies the Supabase import used by `app/page.tsx`.

## Task 2: Database Schema, RLS, And Seed Types

**Files:**

- Create: `supabase/migrations/20260501000000_family_tree_mvp_schema.sql`

- [ ] **Step 1: Check Supabase CLI before schema work**

Run:

```powershell
supabase --help
supabase migration --help
```

Expected: command help prints. If the CLI is unavailable, create the SQL file below and run it through Supabase SQL Editor.

- [ ] **Step 2: Create schema SQL file**

Create `supabase/migrations/20260501000000_family_tree_mvp_schema.sql` with:

```sql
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

create trigger profiles_updated_at
before update on public.profiles
for each row execute function app_private.set_updated_at();

create trigger family_trees_updated_at
before update on public.family_trees
for each row execute function app_private.set_updated_at();

create trigger tree_memberships_updated_at
before update on public.tree_memberships
for each row execute function app_private.set_updated_at();

create trigger people_updated_at
before update on public.people
for each row execute function app_private.set_updated_at();

create trigger relationships_updated_at
before update on public.relationships
for each row execute function app_private.set_updated_at();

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
        or
        ft.visibility = 'public'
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
      select 1 from auth.identities i
      where i.user_id = new.id and i.provider = 'email'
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

create policy profiles_select_self on public.profiles
for select using (id = auth.uid());

create policy profiles_update_self on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

create policy family_trees_select_readable on public.family_trees
for select using (app_private.can_read_tree(id));

create policy family_trees_insert_authenticated on public.family_trees
for insert with check (owner_id = auth.uid());

create policy family_trees_update_owner on public.family_trees
for update using (app_private.has_tree_role(id, array['owner'])) with check (app_private.has_tree_role(id, array['owner']));

create policy memberships_select_same_tree on public.tree_memberships
for select using (app_private.can_read_tree(tree_id));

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

create policy memberships_update_owner on public.tree_memberships
for update using (app_private.has_tree_role(tree_id, array['owner'])) with check (app_private.has_tree_role(tree_id, array['owner']));

create policy people_select_readable_tree on public.people
for select using (app_private.can_read_tree(tree_id));

create policy people_insert_editor on public.people
for insert with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

create policy people_update_editor on public.people
for update using (app_private.has_tree_role(tree_id, array['editor', 'owner'])) with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

create policy relationship_types_select_readable on public.relationship_types
for select using (tree_id is null or app_private.can_read_tree(tree_id));

create policy relationship_types_insert_owner on public.relationship_types
for insert with check (tree_id is not null and app_private.has_tree_role(tree_id, array['owner']));

create policy relationship_types_update_owner on public.relationship_types
for update using (tree_id is not null and app_private.has_tree_role(tree_id, array['owner'])) with check (tree_id is not null and app_private.has_tree_role(tree_id, array['owner']));

create policy relationships_select_readable_tree on public.relationships
for select using (app_private.can_read_tree(tree_id));

create policy relationships_insert_editor on public.relationships
for insert with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

create policy relationships_update_editor on public.relationships
for update using (app_private.has_tree_role(tree_id, array['editor', 'owner'])) with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

create policy imports_select_editor on public.imports
for select using (app_private.has_tree_role(tree_id, array['editor', 'owner']));

create policy imports_insert_editor on public.imports
for insert with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

create policy imports_update_editor on public.imports
for update using (app_private.has_tree_role(tree_id, array['editor', 'owner'])) with check (app_private.has_tree_role(tree_id, array['editor', 'owner']));

insert into public.relationship_types (tree_id, code, label_vi, is_system)
values
  (null, 'father', 'Cha', true),
  (null, 'mother', 'Me', true),
  (null, 'child', 'Con', true),
  (null, 'spouse', 'Vo/chong', true),
  (null, 'divorced_spouse', 'Da ly hon', true),
  (null, 'remarried_spouse', 'Tai hon', true),
  (null, 'adoptive_parent', 'Cha me nuoi', true),
  (null, 'adopted_child', 'Con nuoi', true),
  (null, 'guardian', 'Nguoi giam ho', true),
  (null, 'ward', 'Nguoi duoc giam ho', true),
  (null, 'in_law', 'Thong gia', true),
  (null, 'custom', 'Quan he khac', true)
on conflict do nothing;
```

- [ ] **Step 3: Apply SQL to Supabase**

If using CLI:

```powershell
supabase db push
```

If using Supabase dashboard, paste the SQL file into SQL Editor and run it.

Expected: tables, functions, policies, and seed relationship types exist.

- [ ] **Step 4: Run security checks**

Run if Supabase CLI supports advisors:

```powershell
supabase db advisors
```

Expected: no critical RLS or security-definer findings. If a warning points at a security-definer function in `app_private`, verify the function has `set search_path` and is not in the exposed `public` schema.

## Task 3: Supabase Clients, Proxy, And Environment Helpers

**Files:**

- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/admin.ts`
- Create: `lib/supabase/proxy.ts`
- Create: `proxy.ts`

- [ ] **Step 1: Create browser client**

Create `lib/supabase/client.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
```

- [ ] **Step 2: Create server client**

Create `lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot set cookies. Proxy refresh handles this path.
          }
        },
      },
    },
  );
}
```

- [ ] **Step 3: Create server-only admin client**

Create `lib/supabase/admin.ts`:

```ts
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error("Missing Supabase admin environment variables.");
  }

  return createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
```

- [ ] **Step 4: Create proxy session updater**

Create `lib/supabase/proxy.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  await supabase.auth.getClaims();
  return supabaseResponse;
}
```

- [ ] **Step 5: Create root proxy**

Create `proxy.ts`:

```ts
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

- [ ] **Step 6: Run lint**

Run:

```powershell
npm run lint
```

Expected: exit 0 after `app/page.tsx` can import `@/lib/supabase/server`.

## Task 4: Domain Types And Access Tests

**Files:**

- Create: `lib/family/types.ts`
- Create: `lib/family/access.ts`
- Create: `test/family/access.test.ts`

- [ ] **Step 1: Create shared types**

Create `lib/family/types.ts`:

```ts
export const treeVisibilities = ["private", "link", "public"] as const;
export type TreeVisibility = (typeof treeVisibilities)[number];

export const treeRoles = ["viewer", "editor", "owner"] as const;
export type TreeRole = (typeof treeRoles)[number];

export type MembershipStatus = "invited" | "active" | "revoked";

export type Person = {
  id: string;
  tree_id: string;
  full_name: string;
  other_names: string | null;
  gender: string | null;
  birth_date: string | null;
  death_date: string | null;
  notes: string | null;
  hometown: string | null;
  address: string | null;
  occupation: string | null;
  short_bio: string | null;
  photo_url: string | null;
};

export type Relationship = {
  id: string;
  tree_id: string;
  person_a_id: string;
  person_b_id: string;
  relationship_type_id: string;
  relationship_code: string;
  relationship_label: string;
  notes: string | null;
};

export type TreeAccessContext = {
  visibility: TreeVisibility;
  role: TreeRole | null;
  hasShareToken: boolean;
};
```

- [ ] **Step 2: Write failing access tests**

Create `test/family/access.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { canEditTree, canManageTree, canViewTree } from "@/lib/family/access";

describe("family tree access helpers", () => {
  it("lets anonymous users view public trees only", () => {
    expect(
      canViewTree({ visibility: "public", role: null, hasShareToken: false }),
    ).toBe(true);
    expect(
      canViewTree({ visibility: "private", role: null, hasShareToken: false }),
    ).toBe(false);
  });

  it("lets share-token visitors view link-visible trees", () => {
    expect(
      canViewTree({ visibility: "link", role: null, hasShareToken: true }),
    ).toBe(true);
    expect(
      canViewTree({ visibility: "link", role: null, hasShareToken: false }),
    ).toBe(false);
  });

  it("lets active members view private trees", () => {
    expect(
      canViewTree({
        visibility: "private",
        role: "viewer",
        hasShareToken: false,
      }),
    ).toBe(true);
  });

  it("limits editing to editors and owners", () => {
    expect(canEditTree("viewer")).toBe(false);
    expect(canEditTree("editor")).toBe(true);
    expect(canEditTree("owner")).toBe(true);
    expect(canEditTree(null)).toBe(false);
  });

  it("limits management to owners", () => {
    expect(canManageTree("editor")).toBe(false);
    expect(canManageTree("owner")).toBe(true);
  });
});
```

- [ ] **Step 3: Run test and verify failure**

Run:

```powershell
npm run test -- test/family/access.test.ts
```

Expected: fail because `lib/family/access.ts` does not exist.

- [ ] **Step 4: Implement access helpers**

Create `lib/family/access.ts`:

```ts
import type { TreeAccessContext, TreeRole } from "@/lib/family/types";

export function canViewTree(context: TreeAccessContext) {
  if (context.role) return true;
  if (context.visibility === "public") return true;
  if (context.visibility === "link" && context.hasShareToken) return true;
  return false;
}

export function canEditTree(role: TreeRole | null) {
  return role === "editor" || role === "owner";
}

export function canManageTree(role: TreeRole | null) {
  return role === "owner";
}
```

- [ ] **Step 5: Run tests**

Run:

```powershell
npm run test -- test/family/access.test.ts
```

Expected: all access tests pass.

## Task 5: Auth Actions And Auth Pages

**Files:**

- Create: `lib/auth/session.ts`
- Create: `lib/auth/actions.ts`
- Create: `components/auth/auth-forms.tsx`
- Create: `app/(auth)/auth/login/page.tsx`
- Create: `app/(auth)/auth/sign-up/page.tsx`
- Create: `app/(auth)/auth/set-password/page.tsx`
- Create: `app/auth/callback/route.ts`

- [ ] **Step 1: Create session helpers**

Create `lib/auth/session.ts`:

```ts
import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");
  return user;
}

export async function getProfile(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,display_name,has_app_password")
    .eq("id", userId)
    .single();

  if (error) return null;
  return data;
}
```

- [ ] **Step 2: Create auth actions**

Create `lib/auth/actions.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const emailPasswordSchema = z.object({
  email: z.string().email("Email khong hop le"),
  password: z.string().min(8, "Mat khau toi thieu 8 ky tu"),
});

export type AuthActionState = {
  message?: string;
  errors?: {
    email?: string[];
    password?: string[];
  };
};

export async function signUpAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailPasswordSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(parsed.data);

  if (error) {
    return { message: error.message };
  }

  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      email: parsed.data.email,
      display_name: parsed.data.email,
      has_app_password: true,
    });
  }

  redirect("/dashboard");
}

export async function signInAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailPasswordSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { message: "Email hoac mat khau khong dung" };
  }

  redirect("/dashboard");
}

export async function signInWithGoogleAction() {
  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl}/auth/callback`,
    },
  });

  if (error) {
    redirect("/auth/login?error=google");
  }

  redirect(data.url);
}

export async function setPasswordAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const password = String(formData.get("password") ?? "");
  const parsed = z
    .string()
    .min(8, "Mat khau toi thieu 8 ky tu")
    .safeParse(password);

  if (!parsed.success) {
    return { errors: { password: parsed.error.flatten().formErrors } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data });

  if (error) {
    return { message: error.message };
  }

  await supabase
    .from("profiles")
    .update({ has_app_password: true })
    .eq("id", user.id);
  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}
```

- [ ] **Step 3: Create auth form client components**

Create `components/auth/auth-forms.tsx` with client forms that call the server actions:

```tsx
"use client";

import { useActionState } from "react";
import {
  setPasswordAction,
  signInAction,
  signInWithGoogleAction,
  signUpAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <input
        className="input w-full"
        name="email"
        type="email"
        aria-label="Email"
        required
      />
      <input
        className="input w-full"
        name="password"
        type="password"
        aria-label="Mat khau"
        required
      />
      {state.message ? (
        <p className="text-error text-sm">{state.message}</p>
      ) : null}
      <button
        className="btn btn-primary w-full"
        disabled={pending}
        type="submit"
      >
        Dang nhap
      </button>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUpAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <input
        className="input w-full"
        name="email"
        type="email"
        aria-label="Email"
        required
      />
      <input
        className="input w-full"
        name="password"
        type="password"
        aria-label="Mat khau"
        required
        minLength={8}
      />
      {state.message ? (
        <p className="text-error text-sm">{state.message}</p>
      ) : null}
      <button
        className="btn btn-primary w-full"
        disabled={pending}
        type="submit"
      >
        Tao tai khoan
      </button>
    </form>
  );
}

export function GoogleButton() {
  return (
    <form action={signInWithGoogleAction}>
      <button className="btn btn-outline w-full" type="submit">
        Tiep tuc voi Google
      </button>
    </form>
  );
}

export function SetPasswordForm() {
  const [state, action, pending] = useActionState(
    setPasswordAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      <input
        className="input w-full"
        name="password"
        type="password"
        aria-label="Mat khau moi"
        required
        minLength={8}
      />
      {state.message ? (
        <p className="text-error text-sm">{state.message}</p>
      ) : null}
      <button
        className="btn btn-primary w-full"
        disabled={pending}
        type="submit"
      >
        Luu mat khau
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Create auth pages**

Create `app/(auth)/auth/login/page.tsx`:

```tsx
import Link from "next/link";
import { GoogleButton, LoginForm } from "@/components/auth/auth-forms";

export default function LoginPage() {
  return (
    <main className="bg-base-200 grid min-h-screen place-items-center p-6">
      <section className="bg-base-100 w-full max-w-md rounded-lg p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Dang nhap</h1>
        <div className="mt-6 space-y-4">
          <LoginForm />
          <div className="divider">hoac</div>
          <GoogleButton />
        </div>
        <p className="mt-6 text-sm">
          Chua co tai khoan?{" "}
          <Link className="link" href="/auth/sign-up">
            Dang ky
          </Link>
        </p>
      </section>
    </main>
  );
}
```

Create `app/(auth)/auth/sign-up/page.tsx`:

```tsx
import Link from "next/link";
import { GoogleButton, SignUpForm } from "@/components/auth/auth-forms";

export default function SignUpPage() {
  return (
    <main className="bg-base-200 grid min-h-screen place-items-center p-6">
      <section className="bg-base-100 w-full max-w-md rounded-lg p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Tao tai khoan</h1>
        <div className="mt-6 space-y-4">
          <SignUpForm />
          <div className="divider">hoac</div>
          <GoogleButton />
        </div>
        <p className="mt-6 text-sm">
          Da co tai khoan?{" "}
          <Link className="link" href="/auth/login">
            Dang nhap
          </Link>
        </p>
      </section>
    </main>
  );
}
```

Create `app/(auth)/auth/set-password/page.tsx`:

```tsx
import { SetPasswordForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/lib/auth/session";

export default async function SetPasswordPage() {
  await requireUser();

  return (
    <main className="bg-base-200 grid min-h-screen place-items-center p-6">
      <section className="bg-base-100 w-full max-w-md rounded-lg p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Dat mat khau ung dung</h1>
        <p className="text-base-content/70 mt-2 text-sm">
          Mat khau nay chi dung cho ung dung, khong phai mat khau Google.
        </p>
        <div className="mt-6">
          <SetPasswordForm />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 5: Create OAuth callback route**

Create `app/auth/callback/route.ts`:

```ts
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("has_app_password")
        .eq("id", user.id)
        .single();

      if (!profile?.has_app_password) {
        return NextResponse.redirect(`${origin}/auth/set-password`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
```

- [ ] **Step 6: Run auth lint check**

Run:

```powershell
npm run lint
```

Expected: exit 0.

## Task 6: Family Data Access And Mutations

**Files:**

- Create: `lib/family/queries.ts`
- Create: `lib/family/actions.ts`

- [ ] **Step 1: Create server read helpers**

Create `lib/family/queries.ts`:

```ts
import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";

export const getPrimaryTree = cache(async () => {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: membership } = await supabase
    .from("tree_memberships")
    .select("role,family_trees(id,name,slug,visibility,share_token,owner_id)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (membership?.family_trees) {
    return {
      tree: membership.family_trees,
      role: membership.role as "viewer" | "editor" | "owner",
    };
  }

  const { data: tree, error: treeError } = await supabase
    .from("family_trees")
    .insert({
      name: "Gia pha gia dinh",
      owner_id: user.id,
      visibility: "private",
    })
    .select("id,name,slug,visibility,share_token,owner_id")
    .single();

  if (treeError || !tree) {
    throw new Error(treeError?.message ?? "Khong tao duoc cay gia pha");
  }

  await supabase.from("tree_memberships").insert({
    tree_id: tree.id,
    user_id: user.id,
    role: "owner",
    status: "active",
  });

  return { tree, role: "owner" as const };
});

export async function getDashboardStats(treeId: string) {
  const supabase = await createClient();
  const [{ count: peopleCount }, { count: relationshipCount }] =
    await Promise.all([
      supabase
        .from("people")
        .select("id", { count: "exact", head: true })
        .eq("tree_id", treeId),
      supabase
        .from("relationships")
        .select("id", { count: "exact", head: true })
        .eq("tree_id", treeId),
    ]);

  const { data: recentPeople } = await supabase
    .from("people")
    .select("id,full_name,updated_at")
    .eq("tree_id", treeId)
    .order("updated_at", { ascending: false })
    .limit(5);

  return {
    peopleCount: peopleCount ?? 0,
    relationshipCount: relationshipCount ?? 0,
    recentPeople: recentPeople ?? [],
  };
}

export async function listPeople(treeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("people")
    .select("*")
    .eq("tree_id", treeId)
    .order("full_name");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getPerson(treeId: string, personId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("people")
    .select("*")
    .eq("tree_id", treeId)
    .eq("id", personId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listRelationships(treeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("relationships")
    .select("*, relationship_types(code,label_vi)")
    .eq("tree_id", treeId);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getSharedTreeByToken(token: string) {
  const admin = createAdminClient();
  const { data: tree, error } = await admin
    .from("family_trees")
    .select("id,name,visibility,share_token")
    .eq("share_token", token)
    .in("visibility", ["link", "public"])
    .single();

  if (error || !tree) return null;

  const [{ data: people }, { data: relationships }] = await Promise.all([
    admin.from("people").select("*").eq("tree_id", tree.id).order("full_name"),
    admin
      .from("relationships")
      .select("*, relationship_types(code,label_vi)")
      .eq("tree_id", tree.id),
  ]);

  return {
    tree,
    people: people ?? [],
    relationships: relationships ?? [],
  };
}
```

- [ ] **Step 2: Create mutation actions**

Create `lib/family/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getPrimaryTree } from "@/lib/family/queries";

const personSchema = z.object({
  full_name: z.string().trim().min(1, "Ho ten la bat buoc"),
  other_names: z.string().trim().optional(),
  gender: z.string().trim().optional(),
  birth_date: z.string().trim().optional(),
  death_date: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  hometown: z.string().trim().optional(),
  address: z.string().trim().optional(),
  occupation: z.string().trim().optional(),
  short_bio: z.string().trim().optional(),
  photo_url: z
    .string()
    .trim()
    .url("Link anh khong hop le")
    .optional()
    .or(z.literal("")),
});

function emptyToNull(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

export async function createPersonAction(formData: FormData) {
  const { tree } = await getPrimaryTree();
  const parsed = personSchema.parse(Object.fromEntries(formData));
  const supabase = await createClient();

  const { error } = await supabase.from("people").insert({
    tree_id: tree.id,
    full_name: parsed.full_name,
    other_names: emptyToNull(parsed.other_names),
    gender: emptyToNull(parsed.gender),
    birth_date: emptyToNull(parsed.birth_date),
    death_date: emptyToNull(parsed.death_date),
    notes: emptyToNull(parsed.notes),
    hometown: emptyToNull(parsed.hometown),
    address: emptyToNull(parsed.address),
    occupation: emptyToNull(parsed.occupation),
    short_bio: emptyToNull(parsed.short_bio),
    photo_url: emptyToNull(parsed.photo_url),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/people");
  redirect("/people");
}

export async function updatePersonAction(personId: string, formData: FormData) {
  const { tree } = await getPrimaryTree();
  const parsed = personSchema.parse(Object.fromEntries(formData));
  const supabase = await createClient();

  const { error } = await supabase
    .from("people")
    .update({
      full_name: parsed.full_name,
      other_names: emptyToNull(parsed.other_names),
      gender: emptyToNull(parsed.gender),
      birth_date: emptyToNull(parsed.birth_date),
      death_date: emptyToNull(parsed.death_date),
      notes: emptyToNull(parsed.notes),
      hometown: emptyToNull(parsed.hometown),
      address: emptyToNull(parsed.address),
      occupation: emptyToNull(parsed.occupation),
      short_bio: emptyToNull(parsed.short_bio),
      photo_url: emptyToNull(parsed.photo_url),
    })
    .eq("tree_id", tree.id)
    .eq("id", personId);

  if (error) throw new Error(error.message);
  revalidatePath("/people");
  revalidatePath(`/people/${personId}`);
}

export async function updateSharingAction(formData: FormData) {
  const { tree } = await getPrimaryTree();
  const visibility = z
    .enum(["private", "link", "public"])
    .parse(formData.get("visibility"));
  const supabase = await createClient();
  const { error } = await supabase
    .from("family_trees")
    .update({ visibility })
    .eq("id", tree.id);

  if (error) throw new Error(error.message);
  revalidatePath("/sharing");
}
```

- [ ] **Step 3: Run lint**

Run:

```powershell
npm run lint
```

Expected: exit 0.

## Task 7: Authenticated App Shell And Dashboard

**Files:**

- Create: `components/app/app-shell.tsx`
- Create: `components/dashboard/dashboard-view.tsx`
- Create: `app/(app)/layout.tsx`
- Create: `app/(app)/dashboard/page.tsx`

- [ ] **Step 1: Create app shell**

Create `components/app/app-shell.tsx`:

```tsx
import Link from "next/link";
import { LogOut, Network, Table2, Upload, Users } from "lucide-react";
import { signOutAction } from "@/lib/auth/actions";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-base-200 min-h-screen">
      <div className="navbar border-base-300 bg-base-100 border-b">
        <div className="flex-1">
          <Link href="/dashboard" className="btn btn-ghost text-lg">
            Gia pha
          </Link>
        </div>
        <form action={signOutAction}>
          <button
            className="btn btn-ghost btn-sm"
            type="submit"
            aria-label="Dang xuat"
          >
            <LogOut size={18} />
          </button>
        </form>
      </div>
      <div className="drawer lg:drawer-open">
        <input id="app-drawer" type="checkbox" className="drawer-toggle" />
        <main className="drawer-content p-4 lg:p-6">{children}</main>
        <aside className="drawer-side">
          <label
            htmlFor="app-drawer"
            aria-label="Dong menu"
            className="drawer-overlay"
          />
          <nav className="menu bg-base-100 min-h-full w-72 gap-1 p-4">
            <li>
              <Link href="/dashboard">
                <Users size={18} /> Tong quan
              </Link>
            </li>
            <li>
              <Link href="/people">
                <Table2 size={18} /> Danh sach
              </Link>
            </li>
            <li>
              <Link href="/tree">
                <Network size={18} /> Cay gia pha
              </Link>
            </li>
            <li>
              <Link href="/import">
                <Upload size={18} /> Import
              </Link>
            </li>
            <li>
              <Link href="/sharing">Chia se</Link>
            </li>
          </nav>
        </aside>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create app layout**

Create `app/(app)/layout.tsx`:

```tsx
import { AppShell } from "@/components/app/app-shell";
import { getProfile, requireUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  if (profile && !profile.has_app_password) {
    redirect("/auth/set-password");
  }

  return <AppShell>{children}</AppShell>;
}
```

- [ ] **Step 3: Create dashboard view**

Create `components/dashboard/dashboard-view.tsx`:

```tsx
import Link from "next/link";

type DashboardViewProps = {
  peopleCount: number;
  relationshipCount: number;
  recentPeople: Array<{ id: string; full_name: string; updated_at: string }>;
  visibility: string;
};

export function DashboardView({
  peopleCount,
  relationshipCount,
  recentPeople,
  visibility,
}: DashboardViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tong quan gia pha</h1>
        <p className="text-base-content/70 text-sm">
          Quan ly thanh vien, quan he va quyen chia se.
        </p>
      </div>

      <section className="stats stats-vertical lg:stats-horizontal w-full shadow-sm">
        <div className="stat">
          <div className="stat-title">So nguoi</div>
          <div className="stat-value">{peopleCount}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Quan he</div>
          <div className="stat-value">{relationshipCount}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Chia se</div>
          <div className="stat-value text-lg">{visibility}</div>
        </div>
      </section>

      <section className="flex flex-wrap gap-3">
        <Link className="btn btn-primary" href="/people">
          Quan ly danh sach
        </Link>
        <Link className="btn" href="/tree">
          Xem cay
        </Link>
        <Link className="btn" href="/import">
          Import CSV/Excel
        </Link>
      </section>

      <section className="bg-base-100 rounded-lg p-4 shadow-sm">
        <h2 className="font-medium">Cap nhat gan day</h2>
        <ul className="divide-base-200 mt-3 divide-y">
          {recentPeople.map((person) => (
            <li key={person.id} className="py-2">
              <Link className="link" href={`/people/${person.id}`}>
                {person.full_name}
              </Link>
            </li>
          ))}
          {recentPeople.length === 0 ? (
            <li className="text-base-content/60 py-2 text-sm">
              Chua co du lieu
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
```

- [ ] **Step 4: Create dashboard page**

Create `app/(app)/dashboard/page.tsx`:

```tsx
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardStats, getPrimaryTree } from "@/lib/family/queries";

export default async function DashboardPage() {
  const { tree } = await getPrimaryTree();
  const stats = await getDashboardStats(tree.id);

  return (
    <DashboardView
      peopleCount={stats.peopleCount}
      relationshipCount={stats.relationshipCount}
      recentPeople={stats.recentPeople}
      visibility={tree.visibility}
    />
  );
}
```

- [ ] **Step 5: Run build check for route structure**

Run:

```powershell
npm run build
```

Expected: Next.js compiles the route groups and app shell.

## Task 8: People List, Detail, And Form

**Files:**

- Create: `components/people/person-form.tsx`
- Create: `components/people/people-table.tsx`
- Create: `app/(app)/people/page.tsx`
- Create: `app/(app)/people/[id]/page.tsx`

- [ ] **Step 1: Create person form**

Create `components/people/person-form.tsx`:

```tsx
import { createPersonAction, updatePersonAction } from "@/lib/family/actions";

type PersonFormProps = {
  person?: {
    id: string;
    full_name: string;
    other_names: string | null;
    gender: string | null;
    birth_date: string | null;
    death_date: string | null;
    notes: string | null;
    hometown: string | null;
    address: string | null;
    occupation: string | null;
    short_bio: string | null;
    photo_url: string | null;
  };
};

export function PersonForm({ person }: PersonFormProps) {
  const action = person
    ? updatePersonAction.bind(null, person.id)
    : createPersonAction;

  return (
    <form
      action={action}
      className="bg-base-100 grid gap-4 rounded-lg p-4 shadow-sm md:grid-cols-2"
    >
      <label className="form-control md:col-span-2">
        <span className="label-text">Ho ten</span>
        <input
          className="input input-bordered"
          name="full_name"
          defaultValue={person?.full_name ?? ""}
          required
        />
      </label>
      <label className="form-control">
        <span className="label-text">Ten khac</span>
        <input
          className="input input-bordered"
          name="other_names"
          defaultValue={person?.other_names ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Gioi tinh</span>
        <input
          className="input input-bordered"
          name="gender"
          defaultValue={person?.gender ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Ngay sinh</span>
        <input
          className="input input-bordered"
          name="birth_date"
          type="date"
          defaultValue={person?.birth_date ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Ngay mat</span>
        <input
          className="input input-bordered"
          name="death_date"
          type="date"
          defaultValue={person?.death_date ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Que quan</span>
        <input
          className="input input-bordered"
          name="hometown"
          defaultValue={person?.hometown ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Dia chi</span>
        <input
          className="input input-bordered"
          name="address"
          defaultValue={person?.address ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Nghe nghiep</span>
        <input
          className="input input-bordered"
          name="occupation"
          defaultValue={person?.occupation ?? ""}
        />
      </label>
      <label className="form-control">
        <span className="label-text">Link anh</span>
        <input
          className="input input-bordered"
          name="photo_url"
          type="url"
          defaultValue={person?.photo_url ?? ""}
        />
      </label>
      <label className="form-control md:col-span-2">
        <span className="label-text">Tieu su ngan</span>
        <textarea
          className="textarea textarea-bordered"
          name="short_bio"
          defaultValue={person?.short_bio ?? ""}
        />
      </label>
      <label className="form-control md:col-span-2">
        <span className="label-text">Ghi chu</span>
        <textarea
          className="textarea textarea-bordered"
          name="notes"
          defaultValue={person?.notes ?? ""}
        />
      </label>
      <div className="md:col-span-2">
        <button className="btn btn-primary" type="submit">
          {person ? "Luu thay doi" : "Them nguoi"}
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Create people table**

Create `components/people/people-table.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Person } from "@/lib/family/types";

export function PeopleTable({ people }: { people: Person[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return people;
    return people.filter((person) =>
      [person.full_name, person.other_names]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(normalized)),
    );
  }, [people, query]);

  return (
    <section className="space-y-4">
      <input
        className="input input-bordered w-full"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Tim theo ten"
      />
      <div className="bg-base-100 overflow-x-auto rounded-lg shadow-sm">
        <table className="table">
          <thead>
            <tr>
              <th>Ho ten</th>
              <th>Ngay sinh</th>
              <th>Que quan</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((person) => (
              <tr key={person.id}>
                <td>{person.full_name}</td>
                <td>{person.birth_date ?? ""}</td>
                <td>{person.hometown ?? ""}</td>
                <td>
                  <Link className="btn btn-sm" href={`/people/${person.id}`}>
                    Mo
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create people list page**

Create `app/(app)/people/page.tsx`:

```tsx
import { PersonForm } from "@/components/people/person-form";
import { PeopleTable } from "@/components/people/people-table";
import { getPrimaryTree, listPeople } from "@/lib/family/queries";

export default async function PeoplePage() {
  const { tree } = await getPrimaryTree();
  const people = await listPeople(tree.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Danh sach thanh vien</h1>
        <p className="text-base-content/70 text-sm">
          Them, tim kiem va cap nhat thong tin tung nguoi.
        </p>
      </div>
      <PersonForm />
      <PeopleTable people={people} />
    </div>
  );
}
```

- [ ] **Step 4: Create person detail page**

Create `app/(app)/people/[id]/page.tsx`:

```tsx
import { PersonForm } from "@/components/people/person-form";
import { RelationshipEditor } from "@/components/relationships/relationship-editor";
import {
  getPerson,
  getPrimaryTree,
  listPeople,
  listRelationships,
} from "@/lib/family/queries";

export default async function PersonDetailPage(
  props: PageProps<"/people/[id]">,
) {
  const { id } = await props.params;
  const { tree } = await getPrimaryTree();
  const [person, people, relationships] = await Promise.all([
    getPerson(tree.id, id),
    listPeople(tree.id),
    listRelationships(tree.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{person.full_name}</h1>
      <PersonForm person={person} />
      <RelationshipEditor
        currentPersonId={id}
        people={people}
        relationships={relationships}
      />
    </div>
  );
}
```

This page depends on Task 9 `RelationshipEditor`.

- [ ] **Step 5: Run build**

Run:

```powershell
npm run build
```

Expected: fails only if Task 9 has not created `RelationshipEditor`; after Task 9 it exits 0.

## Task 9: Relationships And Centered Tree Graph

**Files:**

- Create: `components/relationships/relationship-editor.tsx`
- Create: `lib/tree/build-graph.ts`
- Create: `test/tree/build-graph.test.ts`
- Create: `components/tree/tree-view.tsx`
- Create: `app/(app)/tree/page.tsx`

- [ ] **Step 1: Write graph builder tests**

Create `test/tree/build-graph.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildCenteredGraph } from "@/lib/tree/build-graph";

const people = [
  {
    id: "a",
    tree_id: "t",
    full_name: "A",
    other_names: null,
    gender: null,
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
  {
    id: "b",
    tree_id: "t",
    full_name: "B",
    other_names: null,
    gender: null,
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
  {
    id: "c",
    tree_id: "t",
    full_name: "C",
    other_names: null,
    gender: null,
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
];

const relationships = [
  {
    id: "r1",
    tree_id: "t",
    person_a_id: "a",
    person_b_id: "b",
    relationship_type_id: "father",
    relationship_code: "father",
    relationship_label: "Cha",
    notes: null,
  },
  {
    id: "r2",
    tree_id: "t",
    person_a_id: "b",
    person_b_id: "c",
    relationship_type_id: "spouse",
    relationship_code: "spouse",
    relationship_label: "Vo/chong",
    notes: null,
  },
];

describe("buildCenteredGraph", () => {
  it("includes the center and first-radius relationships", () => {
    const graph = buildCenteredGraph({
      centerPersonId: "b",
      people,
      relationships,
      radius: 1,
    });
    expect(graph.nodes.map((node) => node.id).sort()).toEqual(["a", "b", "c"]);
    expect(graph.edges).toHaveLength(2);
  });

  it("returns an empty graph for a missing center", () => {
    const graph = buildCenteredGraph({
      centerPersonId: "missing",
      people,
      relationships,
      radius: 1,
    });
    expect(graph.nodes).toEqual([]);
    expect(graph.edges).toEqual([]);
  });
});
```

- [ ] **Step 2: Run failing graph tests**

Run:

```powershell
npm run test -- test/tree/build-graph.test.ts
```

Expected: fail because `lib/tree/build-graph.ts` does not exist.

- [ ] **Step 3: Implement graph builder**

Create `lib/tree/build-graph.ts`:

```ts
import type { Person, Relationship } from "@/lib/family/types";

type BuildCenteredGraphInput = {
  centerPersonId: string;
  people: Person[];
  relationships: Relationship[];
  radius: number;
};

export type TreeGraphNode = {
  id: string;
  label: string;
  depth: number;
};

export type TreeGraphEdge = {
  id: string;
  source: string;
  target: string;
  label: string;
};

export function buildCenteredGraph({
  centerPersonId,
  people,
  relationships,
  radius,
}: BuildCenteredGraphInput) {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const center = peopleById.get(centerPersonId);

  if (!center) {
    return { nodes: [] as TreeGraphNode[], edges: [] as TreeGraphEdge[] };
  }

  const selectedIds = new Set<string>([centerPersonId]);
  const depths = new Map<string, number>([[centerPersonId, 0]]);
  let frontier = [centerPersonId];

  for (let depth = 1; depth <= radius; depth += 1) {
    const nextFrontier: string[] = [];

    for (const id of frontier) {
      for (const relationship of relationships) {
        const neighbor =
          relationship.person_a_id === id
            ? relationship.person_b_id
            : relationship.person_b_id === id
              ? relationship.person_a_id
              : null;

        if (
          neighbor &&
          !selectedIds.has(neighbor) &&
          peopleById.has(neighbor)
        ) {
          selectedIds.add(neighbor);
          depths.set(neighbor, depth);
          nextFrontier.push(neighbor);
        }
      }
    }

    frontier = nextFrontier;
  }

  const nodes = [...selectedIds].map((id) => ({
    id,
    label: peopleById.get(id)!.full_name,
    depth: depths.get(id) ?? radius,
  }));

  const edges = relationships
    .filter(
      (relationship) =>
        selectedIds.has(relationship.person_a_id) &&
        selectedIds.has(relationship.person_b_id),
    )
    .map((relationship) => ({
      id: relationship.id,
      source: relationship.person_a_id,
      target: relationship.person_b_id,
      label: relationship.relationship_label,
    }));

  return { nodes, edges };
}
```

- [ ] **Step 4: Run graph tests**

Run:

```powershell
npm run test -- test/tree/build-graph.test.ts
```

Expected: all graph tests pass.

- [ ] **Step 5: Create relationship editor surface**

Create `components/relationships/relationship-editor.tsx`:

```tsx
"use client";

import type { Person } from "@/lib/family/types";

type RelationshipEditorProps = {
  currentPersonId: string;
  people: Person[];
  relationships: Array<{
    id: string;
    person_a_id: string;
    person_b_id: string;
    relationship_types: { code: string; label_vi: string } | null;
  }>;
};

export function RelationshipEditor({
  currentPersonId,
  people,
  relationships,
}: RelationshipEditorProps) {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const visibleRelationships = relationships.filter(
    (relationship) =>
      relationship.person_a_id === currentPersonId ||
      relationship.person_b_id === currentPersonId,
  );

  return (
    <section className="bg-base-100 rounded-lg p-4 shadow-sm">
      <h2 className="text-lg font-medium">Quan he</h2>
      <ul className="mt-3 space-y-2">
        {visibleRelationships.map((relationship) => {
          const otherId =
            relationship.person_a_id === currentPersonId
              ? relationship.person_b_id
              : relationship.person_a_id;
          const otherPerson = peopleById.get(otherId);
          return (
            <li
              key={relationship.id}
              className="border-base-300 rounded border p-3"
            >
              <span className="font-medium">
                {relationship.relationship_types?.label_vi ?? "Quan he"}
              </span>
              <span className="ml-1">
                {otherPerson?.full_name ?? "Khong ro"}
              </span>
            </li>
          );
        })}
        {visibleRelationships.length === 0 ? (
          <li className="text-base-content/60 text-sm">Chua co quan he</li>
        ) : null}
      </ul>
    </section>
  );
}
```

- [ ] **Step 6: Create tree view client component**

Create `components/tree/tree-view.tsx`:

```tsx
"use client";

import "@xyflow/react/dist/style.css";
import {
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import { useMemo, useState } from "react";
import type { Person, Relationship } from "@/lib/family/types";
import { buildCenteredGraph } from "@/lib/tree/build-graph";

type TreeViewProps = {
  people: Person[];
  relationships: Relationship[];
};

export function TreeView({ people, relationships }: TreeViewProps) {
  const [centerPersonId, setCenterPersonId] = useState(people[0]?.id ?? "");

  const graph = useMemo(
    () =>
      buildCenteredGraph({ centerPersonId, people, relationships, radius: 1 }),
    [centerPersonId, people, relationships],
  );

  const nodes: Node[] = graph.nodes.map((node, index) => ({
    id: node.id,
    position: { x: (index % 4) * 220, y: node.depth * 130 },
    data: { label: node.label },
  }));

  const edges: Edge[] = graph.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <aside className="bg-base-100 rounded-lg p-4 shadow-sm">
        <label className="form-control">
          <span className="label-text">Nguoi trung tam</span>
          <select
            className="select select-bordered"
            value={centerPersonId}
            onChange={(event) => setCenterPersonId(event.target.value)}
          >
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.full_name}
              </option>
            ))}
          </select>
        </label>
      </aside>
      <section className="bg-base-100 h-[640px] overflow-hidden rounded-lg shadow-sm">
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background />
          <Controls />
        </ReactFlow>
      </section>
    </div>
  );
}
```

- [ ] **Step 7: Create tree page**

Create `app/(app)/tree/page.tsx`:

```tsx
import { TreeView } from "@/components/tree/tree-view";
import {
  getPrimaryTree,
  listPeople,
  listRelationships,
} from "@/lib/family/queries";

export default async function TreePage() {
  const { tree } = await getPrimaryTree();
  const [people, rawRelationships] = await Promise.all([
    listPeople(tree.id),
    listRelationships(tree.id),
  ]);

  const relationships = rawRelationships.map((relationship) => ({
    id: relationship.id,
    tree_id: relationship.tree_id,
    person_a_id: relationship.person_a_id,
    person_b_id: relationship.person_b_id,
    relationship_type_id: relationship.relationship_type_id,
    relationship_code: relationship.relationship_types?.code ?? "custom",
    relationship_label: relationship.relationship_types?.label_vi ?? "Quan he",
    notes: relationship.notes,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Cay gia pha</h1>
        <p className="text-base-content/70 text-sm">
          Chon mot nguoi lam trung tam de xem quan he gan nhat.
        </p>
      </div>
      {people.length > 0 ? (
        <TreeView people={people} relationships={relationships} />
      ) : (
        <div className="bg-base-100 rounded-lg p-6 shadow-sm">
          Chua co thanh vien de hien thi.
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 8: Run tests and build**

Run:

```powershell
npm run test -- test/tree/build-graph.test.ts
npm run build
```

Expected: tests pass and build exits 0.

## Task 10: Sharing Panel And Public Link View

**Files:**

- Create: `components/sharing/sharing-panel.tsx`
- Create: `app/(app)/sharing/page.tsx`
- Create: `app/(public-share)/share/[token]/page.tsx`

- [ ] **Step 1: Create sharing panel**

Create `components/sharing/sharing-panel.tsx`:

```tsx
import { updateSharingAction } from "@/lib/family/actions";

type SharingPanelProps = {
  visibility: string;
  shareUrl: string;
};

export function SharingPanel({ visibility, shareUrl }: SharingPanelProps) {
  return (
    <section className="bg-base-100 max-w-2xl rounded-lg p-4 shadow-sm">
      <h1 className="text-2xl font-semibold">Chia se</h1>
      <form action={updateSharingAction} className="mt-6 space-y-4">
        <label className="form-control">
          <span className="label-text">Che do hien thi</span>
          <select
            className="select select-bordered"
            name="visibility"
            defaultValue={visibility}
          >
            <option value="private">Rieng tu</option>
            <option value="link">Ai co link</option>
            <option value="public">Cong khai</option>
          </select>
        </label>
        <button className="btn btn-primary" type="submit">
          Luu chia se
        </button>
      </form>
      <div className="mt-6">
        <label className="label-text">Link chia se</label>
        <input
          className="input input-bordered mt-1 w-full"
          readOnly
          value={shareUrl}
        />
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create sharing page**

Create `app/(app)/sharing/page.tsx`:

```tsx
import { SharingPanel } from "@/components/sharing/sharing-panel";
import { getPrimaryTree } from "@/lib/family/queries";

export default async function SharingPage() {
  const { tree } = await getPrimaryTree();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <SharingPanel
      visibility={tree.visibility}
      shareUrl={`${siteUrl}/share/${tree.share_token}`}
    />
  );
}
```

- [ ] **Step 3: Create public share route**

Create `app/(public-share)/share/[token]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { TreeView } from "@/components/tree/tree-view";
import { getSharedTreeByToken } from "@/lib/family/queries";

export default async function SharedTreePage(
  props: PageProps<"/share/[token]">,
) {
  const { token } = await props.params;
  const snapshot = await getSharedTreeByToken(token);

  if (!snapshot) {
    notFound();
  }

  const relationships = snapshot.relationships.map((relationship) => ({
    id: relationship.id,
    tree_id: relationship.tree_id,
    person_a_id: relationship.person_a_id,
    person_b_id: relationship.person_b_id,
    relationship_type_id: relationship.relationship_type_id,
    relationship_code: relationship.relationship_types?.code ?? "custom",
    relationship_label: relationship.relationship_types?.label_vi ?? "Quan he",
    notes: relationship.notes,
  }));

  return (
    <main className="bg-base-200 min-h-screen p-4 lg:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <h1 className="text-2xl font-semibold">{snapshot.tree.name}</h1>
        <TreeView people={snapshot.people} relationships={relationships} />
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run build**

Run:

```powershell
npm run build
```

Expected: share route compiles. Runtime public-link reading requires `SUPABASE_SECRET_KEY` on the server.

## Task 11: CSV/Excel Import Parser And UI

**Files:**

- Create: `lib/import/parse.ts`
- Create: `lib/import/normalize.ts`
- Create: `test/import/normalize.test.ts`
- Create: `components/import/import-panel.tsx`
- Create: `app/(app)/import/page.tsx`

- [ ] **Step 1: Write import normalization tests**

Create `test/import/normalize.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { normalizeImportRows } from "@/lib/import/normalize";

describe("normalizeImportRows", () => {
  it("accepts simple person rows", () => {
    const result = normalizeImportRows([
      { code: "p1", full_name: "Nguyen Van A" },
    ]);
    expect(result.people).toEqual([
      expect.objectContaining({ code: "p1", full_name: "Nguyen Van A" }),
    ]);
    expect(result.errors).toEqual([]);
  });

  it("reports rows missing full_name", () => {
    const result = normalizeImportRows([{ code: "p1" }]);
    expect(result.people).toEqual([]);
    expect(result.errors[0]).toEqual({ row: 2, message: "Thieu ho ten" });
  });

  it("creates father relationship references from code columns", () => {
    const result = normalizeImportRows([
      { code: "father", full_name: "Cha" },
      { code: "child", full_name: "Con", father: "father" },
    ]);
    expect(result.relationships).toEqual([
      { fromCode: "father", toCode: "child", typeCode: "father" },
    ]);
  });
});
```

- [ ] **Step 2: Run failing import tests**

Run:

```powershell
npm run test -- test/import/normalize.test.ts
```

Expected: fail because import modules do not exist.

- [ ] **Step 3: Implement normalization**

Create `lib/import/normalize.ts`:

```ts
type RawImportRow = Record<string, unknown>;

export type NormalizedImportPerson = {
  code: string;
  full_name: string;
  other_names: string | null;
  gender: string | null;
  birth_date: string | null;
  death_date: string | null;
  hometown: string | null;
  address: string | null;
  occupation: string | null;
  short_bio: string | null;
  photo_url: string | null;
};

export type NormalizedImportRelationship = {
  fromCode: string;
  toCode: string;
  typeCode: "father" | "mother" | "spouse";
};

export type ImportNormalizationResult = {
  people: NormalizedImportPerson[];
  relationships: NormalizedImportRelationship[];
  errors: Array<{ row: number; message: string }>;
};

function text(value: unknown) {
  const result = String(value ?? "").trim();
  return result.length > 0 ? result : null;
}

export function normalizeImportRows(
  rows: RawImportRow[],
): ImportNormalizationResult {
  const people: NormalizedImportPerson[] = [];
  const relationships: NormalizedImportRelationship[] = [];
  const errors: Array<{ row: number; message: string }> = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const fullName = text(row.full_name ?? row["ho_ten"] ?? row["họ tên"]);
    const code = text(row.code ?? row.id) ?? `row-${rowNumber}`;

    if (!fullName) {
      errors.push({ row: rowNumber, message: "Thieu ho ten" });
      return;
    }

    people.push({
      code,
      full_name: fullName,
      other_names: text(row.other_names),
      gender: text(row.gender),
      birth_date: text(row.birth_date),
      death_date: text(row.death_date),
      hometown: text(row.hometown),
      address: text(row.address),
      occupation: text(row.occupation),
      short_bio: text(row.short_bio),
      photo_url: text(row.photo_url),
    });

    const father = text(row.father);
    const mother = text(row.mother);
    const spouse = text(row.spouse);

    if (father)
      relationships.push({
        fromCode: father,
        toCode: code,
        typeCode: "father",
      });
    if (mother)
      relationships.push({
        fromCode: mother,
        toCode: code,
        typeCode: "mother",
      });
    if (spouse)
      relationships.push({
        fromCode: code,
        toCode: spouse,
        typeCode: "spouse",
      });
  });

  const knownCodes = new Set(people.map((person) => person.code));
  relationships.forEach((relationship) => {
    if (
      !knownCodes.has(relationship.fromCode) ||
      !knownCodes.has(relationship.toCode)
    ) {
      errors.push({
        row: 0,
        message: `Khong tim thay ma quan he ${relationship.fromCode} -> ${relationship.toCode}`,
      });
    }
  });

  return { people, relationships, errors };
}
```

- [ ] **Step 4: Implement file parser**

Create `lib/import/parse.ts`:

```ts
import Papa from "papaparse";
import { readSheet } from "read-excel-file/browser";

export async function parseImportFile(file: File) {
  if (file.name.toLowerCase().endsWith(".csv")) {
    const text = await file.text();
    const result = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    });

    return result.data;
  }

  const rows = await readSheet(file);
  const [headerRow, ...dataRows] = rows;

  if (!headerRow) {
    return [];
  }

  const headers = headerRow.map((header) => String(header ?? "").trim());
  return dataRows.map((row) => {
    return Object.fromEntries(
      headers.map((header, index) => [header, row[index] ?? ""]),
    );
  });
}
```

- [ ] **Step 5: Run import tests**

Run:

```powershell
npm run test -- test/import/normalize.test.ts
```

Expected: all import tests pass.

- [ ] **Step 6: Create import panel**

Create `components/import/import-panel.tsx`:

```tsx
"use client";

import { useState } from "react";
import {
  normalizeImportRows,
  type ImportNormalizationResult,
} from "@/lib/import/normalize";
import { parseImportFile } from "@/lib/import/parse";

export function ImportPanel() {
  const [result, setResult] = useState<ImportNormalizationResult | null>(null);

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const rows = await parseImportFile(file);
    setResult(normalizeImportRows(rows));
  }

  return (
    <section className="bg-base-100 space-y-4 rounded-lg p-4 shadow-sm">
      <input
        className="file-input file-input-bordered w-full"
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={onFileChange}
      />
      {result ? (
        <div className="grid gap-3 md:grid-cols-3">
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Nguoi hop le</div>
            <div className="stat-value">{result.people.length}</div>
          </div>
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Quan he</div>
            <div className="stat-value">{result.relationships.length}</div>
          </div>
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Loi</div>
            <div className="stat-value">{result.errors.length}</div>
          </div>
        </div>
      ) : null}
      {result?.errors.length ? (
        <ul className="border-error/30 text-error rounded-lg border p-3 text-sm">
          {result.errors.map((error, index) => (
            <li key={`${error.row}-${index}`}>
              Dong {error.row}: {error.message}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
```

- [ ] **Step 7: Create import page**

Create `app/(app)/import/page.tsx`:

```tsx
import { ImportPanel } from "@/components/import/import-panel";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Import CSV/Excel</h1>
        <p className="text-base-content/70 text-sm">
          File co the chi gom danh sach nguoi hoac them cot father, mother,
          spouse de noi quan he.
        </p>
      </div>
      <ImportPanel />
    </div>
  );
}
```

- [ ] **Step 8: Run import tests and build**

Run:

```powershell
npm run test -- test/import/normalize.test.ts
npm run build
```

Expected: tests pass and build exits 0.

## Task 12: Complete MVP Mutations For Relationships, Sharing Roles, And Import Persistence

**Files:**

- Modify: `lib/family/queries.ts`
- Modify: `lib/family/actions.ts`
- Modify: `components/relationships/relationship-editor.tsx`
- Modify: `app/(app)/people/[id]/page.tsx`
- Modify: `components/sharing/sharing-panel.tsx`
- Modify: `app/(app)/sharing/page.tsx`
- Create: `lib/import/actions.ts`
- Modify: `components/import/import-panel.tsx`

- [ ] **Step 1: Extend family queries**

Modify `lib/family/queries.ts` by adding invitation activation inside `getPrimaryTree` immediately after `const supabase = await createClient();`:

```ts
if (user.email) {
  await supabase
    .from("tree_memberships")
    .update({ user_id: user.id, status: "active" })
    .is("user_id", null)
    .eq("status", "invited")
    .ilike("invited_email", user.email);
}
```

Add these exports at the end of `lib/family/queries.ts`:

```ts
export async function listRelationshipTypes(treeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("relationship_types")
    .select("id,code,label_vi,tree_id,is_system")
    .or(`tree_id.is.null,tree_id.eq.${treeId}`)
    .order("is_system", { ascending: false })
    .order("label_vi");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listMemberships(treeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tree_memberships")
    .select("id,user_id,invited_email,role,status,created_at")
    .eq("tree_id", treeId)
    .neq("status", "revoked")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}
```

- [ ] **Step 2: Extend family actions**

Modify `lib/family/actions.ts` by adding imports:

```ts
import { revalidatePath } from "next/cache";
```

If `revalidatePath` already exists from earlier tasks, keep a single import.

Add these schemas below `personSchema`:

```ts
const relationshipSchema = z.object({
  other_person_id: z.string().uuid(),
  relationship_type_id: z.string().uuid(),
  notes: z.string().trim().optional(),
});

const inviteSchema = z.object({
  invited_email: z.string().email("Email khong hop le"),
  role: z.enum(["viewer", "editor", "owner"]),
});
```

Add these actions at the end of `lib/family/actions.ts`:

```ts
export async function createRelationshipAction(
  currentPersonId: string,
  formData: FormData,
) {
  const { tree } = await getPrimaryTree();
  const parsed = relationshipSchema.parse(Object.fromEntries(formData));

  if (parsed.other_person_id === currentPersonId) {
    throw new Error("Khong the tao quan he voi chinh nguoi nay");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("relationships").insert({
    tree_id: tree.id,
    person_a_id: currentPersonId,
    person_b_id: parsed.other_person_id,
    relationship_type_id: parsed.relationship_type_id,
    notes: emptyToNull(parsed.notes),
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/people/${currentPersonId}`);
  revalidatePath("/tree");
}

export async function inviteMemberAction(formData: FormData) {
  const { tree } = await getPrimaryTree();
  const parsed = inviteSchema.parse(Object.fromEntries(formData));
  const supabase = await createClient();

  const { error } = await supabase.from("tree_memberships").insert({
    tree_id: tree.id,
    invited_email: parsed.invited_email.toLowerCase(),
    role: parsed.role,
    status: "invited",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/sharing");
}

export async function updateMembershipRoleAction(
  membershipId: string,
  formData: FormData,
) {
  const role = z
    .enum(["viewer", "editor", "owner"])
    .parse(formData.get("role"));
  const supabase = await createClient();
  const { error } = await supabase
    .from("tree_memberships")
    .update({ role })
    .eq("id", membershipId);

  if (error) throw new Error(error.message);
  revalidatePath("/sharing");
}

export async function revokeMembershipAction(membershipId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("tree_memberships")
    .update({ status: "revoked" })
    .eq("id", membershipId);

  if (error) throw new Error(error.message);
  revalidatePath("/sharing");
}
```

- [ ] **Step 3: Replace relationship editor with create form**

Replace `components/relationships/relationship-editor.tsx` with:

```tsx
"use client";

import type { Person } from "@/lib/family/types";
import { createRelationshipAction } from "@/lib/family/actions";

type RelationshipEditorProps = {
  currentPersonId: string;
  people: Person[];
  relationshipTypes: Array<{ id: string; code: string; label_vi: string }>;
  relationships: Array<{
    id: string;
    person_a_id: string;
    person_b_id: string;
    relationship_types: { code: string; label_vi: string } | null;
  }>;
};

export function RelationshipEditor({
  currentPersonId,
  people,
  relationshipTypes,
  relationships,
}: RelationshipEditorProps) {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const visibleRelationships = relationships.filter(
    (relationship) =>
      relationship.person_a_id === currentPersonId ||
      relationship.person_b_id === currentPersonId,
  );
  const action = createRelationshipAction.bind(null, currentPersonId);

  return (
    <section className="bg-base-100 space-y-4 rounded-lg p-4 shadow-sm">
      <h2 className="text-lg font-medium">Quan he</h2>
      <form action={action} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <select
          className="select select-bordered"
          name="other_person_id"
          required
        >
          <option value="">Chon nguoi lien quan</option>
          {people
            .filter((person) => person.id !== currentPersonId)
            .map((person) => (
              <option key={person.id} value={person.id}>
                {person.full_name}
              </option>
            ))}
        </select>
        <select
          className="select select-bordered"
          name="relationship_type_id"
          required
        >
          <option value="">Loai quan he</option>
          {relationshipTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label_vi}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" type="submit">
          Them
        </button>
      </form>
      <ul className="space-y-2">
        {visibleRelationships.map((relationship) => {
          const otherId =
            relationship.person_a_id === currentPersonId
              ? relationship.person_b_id
              : relationship.person_a_id;
          const otherPerson = peopleById.get(otherId);
          return (
            <li
              key={relationship.id}
              className="border-base-300 rounded border p-3"
            >
              <span className="font-medium">
                {relationship.relationship_types?.label_vi ?? "Quan he"}
              </span>
              <span className="ml-1">
                {otherPerson?.full_name ?? "Khong ro"}
              </span>
            </li>
          );
        })}
        {visibleRelationships.length === 0 ? (
          <li className="text-base-content/60 text-sm">Chua co quan he</li>
        ) : null}
      </ul>
    </section>
  );
}
```

- [ ] **Step 4: Pass relationship types to person detail**

Modify `app/(app)/people/[id]/page.tsx` imports:

```tsx
import {
  getPerson,
  getPrimaryTree,
  listPeople,
  listRelationshipTypes,
  listRelationships,
} from "@/lib/family/queries";
```

Modify the `Promise.all` block:

```tsx
const [person, people, relationships, relationshipTypes] = await Promise.all([
  getPerson(tree.id, id),
  listPeople(tree.id),
  listRelationships(tree.id),
  listRelationshipTypes(tree.id),
]);
```

Modify the editor call:

```tsx
<RelationshipEditor
  currentPersonId={id}
  people={people}
  relationships={relationships}
  relationshipTypes={relationshipTypes}
/>
```

- [ ] **Step 5: Replace sharing panel with role management**

Replace `components/sharing/sharing-panel.tsx` with:

```tsx
import {
  inviteMemberAction,
  revokeMembershipAction,
  updateMembershipRoleAction,
  updateSharingAction,
} from "@/lib/family/actions";

type Membership = {
  id: string;
  user_id: string | null;
  invited_email: string | null;
  role: string;
  status: string;
};

type SharingPanelProps = {
  visibility: string;
  shareUrl: string;
  memberships: Membership[];
};

export function SharingPanel({
  visibility,
  shareUrl,
  memberships,
}: SharingPanelProps) {
  return (
    <div className="max-w-3xl space-y-6">
      <section className="bg-base-100 rounded-lg p-4 shadow-sm">
        <h1 className="text-2xl font-semibold">Chia se</h1>
        <form action={updateSharingAction} className="mt-6 space-y-4">
          <label className="form-control">
            <span className="label-text">Che do hien thi</span>
            <select
              className="select select-bordered"
              name="visibility"
              defaultValue={visibility}
            >
              <option value="private">Rieng tu</option>
              <option value="link">Ai co link</option>
              <option value="public">Cong khai</option>
            </select>
          </label>
          <button className="btn btn-primary" type="submit">
            Luu chia se
          </button>
        </form>
        <div className="mt-6">
          <label className="label-text">Link chia se</label>
          <input
            className="input input-bordered mt-1 w-full"
            readOnly
            value={shareUrl}
          />
        </div>
      </section>

      <section className="bg-base-100 rounded-lg p-4 shadow-sm">
        <h2 className="text-lg font-medium">Moi thanh vien</h2>
        <form
          action={inviteMemberAction}
          className="mt-4 grid gap-3 md:grid-cols-[1fr_160px_auto]"
        >
          <input
            className="input input-bordered"
            name="invited_email"
            type="email"
            aria-label="Email moi"
            required
          />
          <select
            className="select select-bordered"
            name="role"
            defaultValue="viewer"
          >
            <option value="viewer">Xem</option>
            <option value="editor">Sua</option>
            <option value="owner">Owner</option>
          </select>
          <button className="btn btn-primary" type="submit">
            Moi
          </button>
        </form>
        <ul className="divide-base-200 mt-4 divide-y">
          {memberships.map((membership) => (
            <li
              key={membership.id}
              className="grid gap-3 py-3 md:grid-cols-[1fr_160px_auto]"
            >
              <div>
                <p className="font-medium">
                  {membership.invited_email ?? membership.user_id}
                </p>
                <p className="text-base-content/60 text-sm">
                  {membership.status}
                </p>
              </div>
              <form
                action={updateMembershipRoleAction.bind(null, membership.id)}
              >
                <select
                  className="select select-bordered w-full"
                  name="role"
                  defaultValue={membership.role}
                >
                  <option value="viewer">Xem</option>
                  <option value="editor">Sua</option>
                  <option value="owner">Owner</option>
                </select>
                <button className="btn btn-sm mt-2 w-full" type="submit">
                  Luu role
                </button>
              </form>
              <form action={revokeMembershipAction.bind(null, membership.id)}>
                <button className="btn btn-error btn-outline" type="submit">
                  Go quyen
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
```

- [ ] **Step 6: Pass memberships to sharing page**

Modify `app/(app)/sharing/page.tsx`:

```tsx
import { SharingPanel } from "@/components/sharing/sharing-panel";
import { getPrimaryTree, listMemberships } from "@/lib/family/queries";

export default async function SharingPage() {
  const { tree } = await getPrimaryTree();
  const memberships = await listMemberships(tree.id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <SharingPanel
      visibility={tree.visibility}
      shareUrl={`${siteUrl}/share/${tree.share_token}`}
      memberships={memberships}
    />
  );
}
```

- [ ] **Step 7: Create import persistence action**

Create `lib/import/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getPrimaryTree, listRelationshipTypes } from "@/lib/family/queries";

const importPayloadSchema = z.object({
  people: z.array(
    z.object({
      code: z.string(),
      full_name: z.string(),
      other_names: z.string().nullable(),
      gender: z.string().nullable(),
      birth_date: z.string().nullable(),
      death_date: z.string().nullable(),
      hometown: z.string().nullable(),
      address: z.string().nullable(),
      occupation: z.string().nullable(),
      short_bio: z.string().nullable(),
      photo_url: z.string().nullable(),
    }),
  ),
  relationships: z.array(
    z.object({
      fromCode: z.string(),
      toCode: z.string(),
      typeCode: z.enum(["father", "mother", "spouse"]),
    }),
  ),
  errors: z.array(z.object({ row: z.number(), message: z.string() })),
});

export async function persistImportAction(formData: FormData) {
  const payload = importPayloadSchema.parse(
    JSON.parse(String(formData.get("payload") ?? "{}")),
  );

  if (payload.errors.length > 0) {
    throw new Error("Hay sua loi import truoc khi luu");
  }

  const { tree } = await getPrimaryTree();
  const supabase = await createClient();
  const relationshipTypes = await listRelationshipTypes(tree.id);
  const typeByCode = new Map(
    relationshipTypes.map((type) => [type.code, type.id]),
  );

  const codeToPersonId = new Map<string, string>();

  for (const person of payload.people) {
    const { data, error } = await supabase
      .from("people")
      .insert({
        tree_id: tree.id,
        full_name: person.full_name,
        other_names: person.other_names,
        gender: person.gender,
        birth_date: person.birth_date,
        death_date: person.death_date,
        hometown: person.hometown,
        address: person.address,
        occupation: person.occupation,
        short_bio: person.short_bio,
        photo_url: person.photo_url,
      })
      .select("id")
      .single();

    if (error || !data)
      throw new Error(error?.message ?? "Khong luu duoc nguoi import");
    codeToPersonId.set(person.code, data.id);
  }

  for (const relationship of payload.relationships) {
    const fromId = codeToPersonId.get(relationship.fromCode);
    const toId = codeToPersonId.get(relationship.toCode);
    const typeId = typeByCode.get(relationship.typeCode);

    if (!fromId || !toId || !typeId) {
      throw new Error(
        `Quan he import khong hop le ${relationship.fromCode} -> ${relationship.toCode}`,
      );
    }

    const { error } = await supabase.from("relationships").insert({
      tree_id: tree.id,
      person_a_id: fromId,
      person_b_id: toId,
      relationship_type_id: typeId,
    });

    if (error) throw new Error(error.message);
  }

  await supabase.from("imports").insert({
    tree_id: tree.id,
    status: "completed",
    total_rows: payload.people.length,
    success_rows: payload.people.length,
    error_rows: 0,
  });

  revalidatePath("/people");
  revalidatePath("/tree");
  revalidatePath("/import");
}
```

- [ ] **Step 8: Add save button to import panel**

Modify `components/import/import-panel.tsx` imports:

```tsx
import { persistImportAction } from "@/lib/import/actions";
```

Add this block after the error list:

```tsx
{
  result && result.errors.length === 0 ? (
    <form action={persistImportAction}>
      <input name="payload" type="hidden" value={JSON.stringify(result)} />
      <button className="btn btn-primary" type="submit">
        Luu vao gia pha
      </button>
    </form>
  ) : null;
}
```

- [ ] **Step 9: Run full checks for MVP gaps**

Run:

```powershell
npm run lint
npm run test
npm run build
```

Expected: lint, tests, and build exit 0.

## Task 13: Verification Pass And Manual Run

**Files:**

- Review all touched files.

- [ ] **Step 1: Run full automated checks**

Run:

```powershell
npm run lint
npm run test
npm run build
```

Expected: all commands exit 0. Read full output before reporting status.

- [ ] **Step 2: Start the dev server**

Run:

```powershell
npm run dev
```

Expected: Next.js starts on `http://localhost:3000` or the next available port.

- [ ] **Step 3: Manual browser verification**

Verify these flows:

- `/auth/sign-up`: create email/password account.
- `/auth/login`: sign in with email/password.
- Google login: redirects through Supabase and lands on `/auth/set-password` for first Google login.
- `/dashboard`: shows stats and navigation.
- `/people`: creates a person and lists it.
- `/people/[id]`: edits person details.
- `/tree`: selects a center person and renders a graph.
- `/sharing`: switches private/link/public and shows share URL.
- `/share/[token]`: renders public/link tree when visibility allows it.
- `/import`: parses CSV/Excel and reports valid people, relationships, and row errors.

- [ ] **Step 4: Summarize status without git actions**

Run:

```powershell
git status --short
```

Expected: list changed files for the user. Do not stage, commit, or push.

## Known Follow-Up Work After MVP

- Send real invitation emails instead of only storing pending email invitations.
- Add safeguards that prevent removing the last active owner from a tree.
- Add stronger duplicate detection for people and relationships.
- Add storage upload for photos.
- Add GEDCOM import.
- Add history and rollback for imports.
