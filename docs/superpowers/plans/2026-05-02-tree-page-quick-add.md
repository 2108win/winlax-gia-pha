# Tree Page Quick Add Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Project constraint: do not use git worktrees, commits, staging, or pushes.

**Goal:** Make `/tree` the main work surface with a large family-tree canvas, a right-side selected-person drawer, and quick person creation from that page.

**Architecture:** Keep data loading in the server page and interactivity in a focused client component. Add one server action that creates a person and, when requested, creates a relationship to the currently selected person. Use existing RLS and relationship type rows.

**Tech Stack:** Next.js App Router, React client components, Server Actions, Supabase, DaisyUI, `@xyflow/react`, Vitest.

---

### Task 1: Tree Creation Action

**Files:**
- Modify: `lib/family/actions.ts`
- Test: `test/family/tree-actions.test.ts`

- [ ] Write a failing test for building the insert payload and relationship edge for `parent`, `child`, `spouse`, and `free` add modes.
- [ ] Run `npm run test -- test/family/tree-actions.test.ts` and confirm it fails because the helper does not exist.
- [ ] Add a small pure helper in `lib/family/actions.ts` to map form intent into person payload and optional relationship payload.
- [ ] Add `createTreePersonAction(formData)` that validates input, inserts the person, optionally inserts the relationship, and revalidates `/tree` and `/people`.
- [ ] Run the targeted test and then the full test suite.

### Task 2: Tree UI Workbench

**Files:**
- Modify: `components/tree/tree-view.tsx`
- Modify: `app/(app)/tree/page.tsx`

- [ ] Write a failing component test that verifies selected-person details and add form controls render in the tree workbench.
- [ ] Replace the basic left-selector layout with a full workbench: top toolbar, large React Flow canvas, right drawer.
- [ ] Support node click selection and keep a sensible default center person.
- [ ] Add drawer actions for `Thêm cha/mẹ`, `Thêm con`, `Thêm vợ/chồng`, and `Thêm người tự do`.
- [ ] Render an empty state with a first-person form when there are no people.

### Task 3: Verification

**Files:**
- Use existing files only.

- [ ] Run `npm run lint`.
- [ ] Run `npm run test`.
- [ ] Run `npm run build`.
- [ ] Smoke test `http://127.0.0.1:3000/tree` for a logged-out redirect and verify page bundle compiles.
