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
