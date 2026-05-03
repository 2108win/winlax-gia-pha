import "server-only";

import { cache } from "react";
import { requireUser } from "@/lib/auth/session";
import {
  createDefaultTreeForUser,
  type DefaultTreeClient,
  type PrimaryTree,
} from "@/lib/family/default-tree";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function normalizeJoinedTree(value: unknown) {
  if (Array.isArray(value)) {
    return (value[0] ?? null) as PrimaryTree | null;
  }

  return (value ?? null) as PrimaryTree | null;
}

export const getPrimaryTree = cache(async () => {
  const user = await requireUser();
  const supabase = await createClient();

  if (user.email) {
    await supabase
      .from("tree_memberships")
      .update({ user_id: user.id, status: "active" })
      .is("user_id", null)
      .eq("status", "invited")
      .ilike("invited_email", user.email);
  }

  const { data: membership } = await supabase
    .from("tree_memberships")
    .select("role,family_trees(id,name,slug,visibility,share_token,owner_id)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  const membershipTree = normalizeJoinedTree(membership?.family_trees);

  if (membershipTree) {
    return {
      tree: membershipTree,
      role: membership!.role as "viewer" | "editor" | "owner",
    };
  }

  return createDefaultTreeForUser(
    supabase as unknown as DefaultTreeClient,
    user.id,
  );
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
