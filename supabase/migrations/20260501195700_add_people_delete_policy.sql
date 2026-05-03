drop policy if exists people_delete_editor on public.people;
create policy people_delete_editor on public.people
for delete using (app_private.has_tree_role(tree_id, array['editor', 'owner']));

drop policy if exists relationships_delete_editor on public.relationships;
create policy relationships_delete_editor on public.relationships
for delete using (app_private.has_tree_role(tree_id, array['editor', 'owner']));
