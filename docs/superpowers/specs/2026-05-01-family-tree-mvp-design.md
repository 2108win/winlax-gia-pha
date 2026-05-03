# Family Tree MVP Design

Date: 2026-05-01
Project: `winlax-gia-pha`

## Context

The repository is a fresh Next.js app using Next 16.2.4, React 19, Tailwind CSS 4, and DaisyUI 5. The current app only contains the starter `app/page.tsx`, root layout, and global CSS.

The project instructions require reading relevant Next.js guides from `node_modules/next/dist/docs/` before implementation because this Next.js version may differ from older conventions. The design below assumes the App Router, Server Components by default, Client Components only for interactive UI, and `proxy.ts` for Supabase auth session refresh.

Supabase guidance checked for this design:

- Supabase Next.js Auth quickstart: https://supabase.com/docs/guides/auth/quickstarts/nextjs
- Supabase SSR client setup: https://supabase.com/docs/guides/auth/server-side/creating-a-client
- Supabase identity linking and adding password auth to OAuth users: https://supabase.com/docs/guides/auth/auth-identity-linking
- Supabase Google OAuth: https://supabase.com/docs/guides/auth/social-login/auth-google

## Goals

Build an MVP web app for a Vietnamese family tree with:

- Email/password authentication from the start.
- Google login from the start.
- A required post-Google first-login step where the user sets an app password, allowing future login with the same email and password.
- A single open extended family graph that can include paternal, maternal, marital, adoptive, guardian, in-law, and custom relationships.
- Dashboard, people list, visual tree, manual data entry, CSV/Excel import, and Drive-like sharing settings.
- Vietnamese-only UI for MVP.
- Supabase Postgres with RLS for data access.

## Non-Goals

The MVP will not include:

- GEDCOM import.
- Import rollback or full history/audit timeline.
- Admin approval workflow for every edit.
- Direct image upload to Supabase Storage.
- Multi-language UI.
- A fully expanded all-generations visualization in one canvas.

The MVP stores `photo_url` as an external link instead of uploading images.

## Architecture

Use Next.js App Router with route groups and feature-oriented modules.

Primary routes:

- `/auth/login`
- `/auth/sign-up`
- `/auth/callback`
- `/auth/set-password`
- `/dashboard`
- `/people`
- `/people/[id]`
- `/tree`
- `/import`
- `/sharing`
- `/settings`

Server Components should read data close to Supabase wherever possible. Client Components should be limited to interactive forms, the visual tree, import mapping UI, dialogs, and controls that need browser state.

Supabase integration will use:

- `@supabase/supabase-js`
- `@supabase/ssr`
- `lib/supabase/client.ts` for browser clients.
- `lib/supabase/server.ts` for Server Components, Server Actions, and Route Handlers.
- `lib/supabase/proxy.ts` plus root `proxy.ts` to refresh auth cookies.

Server code should validate authenticated access using trusted Supabase auth methods such as claims/user verification instead of trusting raw session cookie data.

## Data Model

The app is conceptually one open extended family tree for MVP. The database still uses a `family_trees` table so visibility, sharing, ownership, import history, and future multi-tree support have a clear parent record. The UI should not emphasize creating multiple trees in MVP.

### `profiles`

Stores app-level user profile data linked to `auth.users`.

Key fields:

- `id uuid primary key references auth.users(id)`
- `display_name text`
- `email text`
- `has_app_password boolean not null default false`
- `created_at timestamptz`
- `updated_at timestamptz`

`has_app_password` is used to route first-time Google users through `/auth/set-password`.

### `family_trees`

Stores the primary family tree and sharing mode.

Key fields:

- `id uuid primary key`
- `name text not null`
- `slug text unique`
- `owner_id uuid references auth.users(id)`
- `visibility text not null check in ('private', 'link', 'public')`
- `share_token text unique`
- `created_at timestamptz`
- `updated_at timestamptz`

Access modes:

- `private`: only invited members can view.
- `link`: anyone with the share link can view.
- `public`: anyone can view.

Only editors and owners can mutate data.

### `tree_memberships`

Stores Drive-like sharing permissions and email invitations.

Key fields:

- `id uuid primary key`
- `tree_id uuid references family_trees(id)`
- `user_id uuid references auth.users(id)`
- `invited_email text`
- `role text not null check in ('viewer', 'editor', 'owner')`
- `status text not null check in ('invited', 'active', 'revoked')`
- `created_at timestamptz`
- `updated_at timestamptz`

At least one active owner must remain for each tree.

### `people`

Stores people in the family graph.

Required:

- `id uuid primary key`
- `tree_id uuid references family_trees(id)`
- `full_name text not null`

Optional:

- `other_names text`
- `gender text`
- `birth_date date`
- `death_date date`
- `notes text`
- `hometown text`
- `address text`
- `occupation text`
- `short_bio text`
- `photo_url text`

Metadata:

- `created_by uuid references auth.users(id)`
- `updated_by uuid references auth.users(id)`
- `created_at timestamptz`
- `updated_at timestamptz`

### `relationship_types`

Stores standard and custom relationship names.

Standard seed types:

- father
- mother
- child
- spouse
- divorced_spouse
- remarried_spouse
- adoptive_parent
- adopted_child
- guardian
- ward
- in_law
- custom

Key fields:

- `id uuid primary key`
- `tree_id uuid null references family_trees(id)`
- `code text not null`
- `label_vi text not null`
- `is_system boolean not null default false`

System types are shared defaults. Tree-specific custom types can be added later.

### `relationships`

Stores edges between two people.

Key fields:

- `id uuid primary key`
- `tree_id uuid references family_trees(id)`
- `person_a_id uuid references people(id)`
- `person_b_id uuid references people(id)`
- `relationship_type_id uuid references relationship_types(id)`
- `notes text`
- `metadata jsonb not null default '{}'::jsonb`
- `created_by uuid references auth.users(id)`
- `updated_by uuid references auth.users(id)`
- `created_at timestamptz`
- `updated_at timestamptz`

Validation:

- `person_a_id` and `person_b_id` cannot be the same.
- Both people must belong to the same tree.
- Duplicate edges of the same type should be warned against in UI and constrained where feasible.

### `imports`

Stores import jobs.

Key fields:

- `id uuid primary key`
- `tree_id uuid references family_trees(id)`
- `created_by uuid references auth.users(id)`
- `source_filename text`
- `status text not null check in ('uploaded', 'parsed', 'completed', 'failed')`
- `total_rows integer`
- `success_rows integer`
- `error_rows integer`
- `errors jsonb not null default '[]'::jsonb`
- `created_at timestamptz`
- `updated_at timestamptz`

## Authorization And RLS

RLS must be enabled on all app tables in the exposed `public` schema.

Authorization rules:

- Public and link-visible trees can be read by anonymous users where the request includes the appropriate public route or share token.
- Private trees can be read only by active members.
- People, relationship, import, and sharing mutations require `editor` or `owner`.
- Sharing settings and owner transfer require `owner`.
- Server Actions must repeat permission checks and not rely only on hidden UI controls.
- RLS policies must not use `user_metadata` for authorization decisions.
- Service role keys must never be exposed to client code.

## Auth Flow

Email/password:

1. User signs up with email and password.
2. Supabase Auth creates the user.
3. App creates/updates `profiles`.
4. User lands on `/dashboard`.

Google:

1. User signs in with Google via Supabase OAuth.
2. Supabase completes OAuth callback.
3. App ensures a `profiles` row exists.
4. If `has_app_password = false`, route to `/auth/set-password`.
5. The user sets an app password using Supabase user update flow.
6. App marks `has_app_password = true`.
7. User can later sign in with either Google or email/password.

The app password is not the Google password. The app never asks for or stores Google credentials.

## User Experience

### Dashboard

After login, users land on `/dashboard`.

Dashboard contents:

- Total people.
- Total relationships.
- Recent updates.
- Primary actions: add person, import CSV/Excel, view people list, view tree.
- Current sharing status summary.

### People List

`/people` is the management surface.

Features:

- Search by name and other names.
- Filter by gender where available.
- Filter by living/deceased where death date is available.
- Add, edit, and view person details.
- Open relation editor from a person detail page.

Only `full_name` is required. All other fields are optional.

### Visual Tree

`/tree` is an equal primary view, not a secondary afterthought.

The user chooses any person as the center. The tree initially renders nearby relationships instead of trying to show the whole graph. Users can expand branches progressively and open a side panel for person details and quick edits.

This avoids unreadable all-family canvases for large paternal/maternal/in-law graphs.

### Sharing

`/sharing` behaves like a simplified Drive sharing panel.

Controls:

- Visibility: private, anyone with link, public.
- Copy share link.
- Invite by email.
- Role per user: viewer, editor, owner.
- Revoke access.

Viewers can read but not mutate. Editors can add/edit people and relationships. Owners can manage sharing and settings.

### Import

`/import` supports CSV and Excel.

Import modes:

- Basic person list only.
- Person list with relationship columns.

Expected columns can include:

- `id` or `code`
- `full_name`
- `other_names`
- `gender`
- `birth_date`
- `death_date`
- `hometown`
- `address`
- `occupation`
- `short_bio`
- `photo_url`
- `father`
- `mother`
- `spouse`
- `relationship_type`

Relationship columns may refer to imported row codes or existing people where the app can match safely. Ambiguous or missing references are reported per row for manual correction.

## Error Handling

Auth errors:

- Duplicate email.
- Wrong password.
- Google OAuth missing provider configuration.
- Google user has not set an app password yet.

Authorization errors:

- User cannot view a private tree.
- User can view but cannot edit.
- User is not owner for sharing settings.

Data errors:

- Person name missing.
- Relationship points to the same person.
- Relationship references a missing person.
- Duplicate relationship warning.
- Import row parse failure.

Tree rendering:

- If a centered person has many relationships, show a limited initial radius and let the user expand branches.
- If a cycle exists, prevent infinite rendering and show already-seen nodes once.

## Testing And Verification

Implementation should include:

- Typecheck and lint.
- Unit tests for CSV/Excel parsing and relationship normalization.
- Data access tests for private/link/public visibility.
- Permission tests for viewer/editor/owner mutations.
- Manual browser verification for auth, dashboard, people CRUD, tree center selection, sharing, and import.

Before claiming completion, run the project verification commands available in `package.json`, at minimum `npm run lint` and `npm run build`.

## Implementation Notes

Recommended packages to evaluate during implementation:

- `@supabase/supabase-js`
- `@supabase/ssr`
- `read-excel-file` and `papaparse` for spreadsheet and CSV parsing
- A focused graph/tree visualization package for React, unless a simple custom renderer is sufficient for MVP

Keep the implementation scoped to a working MVP. Avoid adding audit history, rollback, GEDCOM, storage uploads, or advanced approval workflows until the base app is usable.
