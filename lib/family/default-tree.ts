import { randomUUID } from "node:crypto";

export type PrimaryTree = {
  id: string;
  name: string;
  slug: string | null;
  visibility: "private" | "link" | "public";
  share_token: string;
  owner_id: string;
};

type QueryError = {
  message: string;
};

type InsertResult = {
  error: QueryError | null;
};

type SingleResult<T> = {
  data: T | null;
  error: QueryError | null;
};

export type DefaultTreeClient = {
  from(table: "family_trees"): {
    insert(payload: Record<string, unknown>): Promise<InsertResult>;
    select(columns: string): {
      eq(
        column: string,
        value: string,
      ): {
        single(): Promise<SingleResult<PrimaryTree>>;
      };
    };
  };
  from(table: "tree_memberships"): {
    insert(payload: Record<string, unknown>): Promise<InsertResult>;
  };
};

export async function createDefaultTreeForUser(
  supabase: DefaultTreeClient,
  userId: string,
  treeId = randomUUID(),
) {
  const { error: treeError } = await supabase.from("family_trees").insert({
    id: treeId,
    name: "Gia phả gia đình",
    owner_id: userId,
    visibility: "private",
  });

  if (treeError) {
    throw new Error(treeError.message);
  }

  const { error: membershipError } = await supabase
    .from("tree_memberships")
    .insert({
      tree_id: treeId,
      user_id: userId,
      role: "owner",
      status: "active",
    });

  if (membershipError) {
    throw new Error(membershipError.message);
  }

  const { data: tree, error: selectError } = await supabase
    .from("family_trees")
    .select("id,name,slug,visibility,share_token,owner_id")
    .eq("id", treeId)
    .single();

  if (selectError || !tree) {
    throw new Error(selectError?.message ?? "Không tạo được cây gia phả");
  }

  return { tree, role: "owner" as const };
}
