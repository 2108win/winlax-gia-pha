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
