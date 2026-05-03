"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  actionFailure,
  actionSuccess,
  type ToastActionState,
} from "@/lib/actions/toast-state";
import {
  buildTreePersonMutation,
  type TreePersonAddMode,
} from "@/lib/family/tree-person-form";
import { normalizeGender } from "@/lib/family/gender";
import { buildExistingRelationshipMutation } from "@/lib/family/tree-relationship-suggestions";
import { getPrimaryTree } from "@/lib/family/queries";
import {
  inferRelationshipInserts,
  type RelationshipInsert,
  type RelationshipLink,
} from "@/lib/family/relationship-inference";
import { createClient } from "@/lib/supabase/server";

const optionalUrl = z
  .string()
  .trim()
  .url("Link ảnh không hợp lệ")
  .optional()
  .or(z.literal(""));

const personSchema = z.object({
  full_name: z.string().trim().min(1, "Họ tên là bắt buộc"),
  other_names: z.string().trim().optional(),
  gender: z.enum(["Nam", "Nữ", "Không xác định"]).optional(),
  birth_date: z.string().trim().optional(),
  death_date: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  hometown: z.string().trim().optional(),
  address: z.string().trim().optional(),
  occupation: z.string().trim().optional(),
  short_bio: z.string().trim().optional(),
  photo_url: optionalUrl,
});

const relationshipSchema = z.object({
  other_person_id: z.string().uuid(),
  relationship_type_id: z.string().uuid(),
  notes: z.string().trim().optional(),
});

const treePersonSchema = personSchema.extend({
  mode: z.enum(["parent", "child", "spouse", "sibling", "root"]),
  selected_person_id: z.string().uuid().optional().or(z.literal("")),
  relationship_code: z.string().trim().optional(),
});

const treeExistingRelationshipSchema = z.object({
  mode: z.enum(["parent", "child", "spouse", "sibling"]),
  selected_person_id: z.string().uuid(),
  existing_person_id: z.string().uuid(),
  relationship_code: z.string().trim().min(1, "Loại quan hệ là bắt buộc"),
});

const inviteSchema = z.object({
  invited_email: z.email("Email không hợp lệ"),
  role: z.enum(["viewer", "editor", "owner"]),
});

const deletePersonSchema = z.object({
  person_id: z.string().uuid(),
});

function emptyToNull(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function runFamilyAction(
  task: () => Promise<void>,
  successMessage: string,
  fallbackErrorMessage: string,
): Promise<ToastActionState> {
  try {
    await task();
    return actionSuccess(successMessage);
  } catch (error) {
    return actionFailure(error, fallbackErrorMessage);
  }
}

type SupabaseActionClient = Awaited<ReturnType<typeof createClient>>;

type RelationshipTypeRow = {
  id: string;
  code: string;
  label_vi: string;
  tree_id: string | null;
  is_system: boolean;
};

type RelationshipRow = RelationshipInsert & {
  id: string;
  relationship_types:
    | {
        code: string;
        label_vi: string;
      }
    | Array<{
        code: string;
        label_vi: string;
      }>
    | null;
};

function normalizeJoinedRelationshipType(
  value: RelationshipRow["relationship_types"],
) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

async function listRelationshipTypeRows(
  supabase: SupabaseActionClient,
  treeId: string,
) {
  const { data, error } = await supabase
    .from("relationship_types")
    .select("id,code,label_vi,tree_id,is_system")
    .or(`tree_id.is.null,tree_id.eq.${treeId}`)
    .order("is_system", { ascending: false })
    .order("label_vi");

  if (error) throw new Error(error.message);
  return (data ?? []) as RelationshipTypeRow[];
}

async function listRelationshipLinks(
  supabase: SupabaseActionClient,
  treeId: string,
) {
  const { data, error } = await supabase
    .from("relationships")
    .select(
      "id,tree_id,person_a_id,person_b_id,relationship_type_id,notes,relationship_types(code,label_vi)",
    )
    .eq("tree_id", treeId);

  if (error) throw new Error(error.message);

  return ((data ?? []) as RelationshipRow[]).map((relationship) => {
    const relationshipType = normalizeJoinedRelationshipType(
      relationship.relationship_types,
    );

    return {
      id: relationship.id,
      tree_id: relationship.tree_id,
      person_a_id: relationship.person_a_id,
      person_b_id: relationship.person_b_id,
      relationship_type_id: relationship.relationship_type_id,
      relationship_code: relationshipType?.code ?? "custom",
      relationship_label: relationshipType?.label_vi ?? "Quan hệ",
      notes: relationship.notes,
    } satisfies RelationshipLink;
  });
}

async function upsertRelationships(
  supabase: SupabaseActionClient,
  relationships: RelationshipInsert[],
) {
  if (relationships.length === 0) return;

  const { error } = await supabase.from("relationships").upsert(relationships, {
    onConflict: "tree_id,person_a_id,person_b_id,relationship_type_id",
    ignoreDuplicates: true,
  });

  if (error) throw new Error(error.message);
}

export async function createPersonAction(
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
      const { tree } = await getPrimaryTree();
      const parsed = personSchema.parse(Object.fromEntries(formData));
      const supabase = await createClient();

      const { error } = await supabase.from("people").insert({
        tree_id: tree.id,
        full_name: parsed.full_name,
        other_names: emptyToNull(parsed.other_names),
        gender: normalizeGender(parsed.gender),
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
      revalidatePath("/tree");
    },
    "Đã thêm người vào gia phả",
    "Không thêm được người",
  );
}

export async function createTreePersonAction(
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
      const { tree } = await getPrimaryTree();
      const parsed = treePersonSchema.parse(Object.fromEntries(formData));
      const supabase = await createClient();
      const relationshipTypes = await listRelationshipTypeRows(
        supabase,
        tree.id,
      );
      let relationshipCode: string | null = null;
      let relationshipTypeId: string | null = null;

      if (parsed.mode !== "root") {
        if (!parsed.selected_person_id) {
          throw new Error("Chọn một người trên cây trước khi thêm quan hệ");
        }

        if (!parsed.relationship_code) {
          throw new Error("Chọn loại quan hệ trước khi thêm người");
        }

        const relationshipType = relationshipTypes.find(
          (type) => type.code === parsed.relationship_code,
        );

        if (!relationshipType) {
          throw new Error("Không tìm thấy loại quan hệ");
        }

        relationshipTypeId = relationshipType.id;
        relationshipCode = relationshipType.code;
      }

      const mutation = buildTreePersonMutation({
        treeId: tree.id,
        selectedPersonId: parsed.selected_person_id ?? "",
        newPersonId: randomUUID(),
        relationshipTypeId,
        mode: parsed.mode as TreePersonAddMode,
        form: parsed,
      });

      const { error: personError } = await supabase
        .from("people")
        .insert(mutation.person);

      if (personError) throw new Error(personError.message);

      if (mutation.relationship) {
        const existingRelationships = await listRelationshipLinks(
          supabase,
          tree.id,
        );
        const relationshipInserts = inferRelationshipInserts({
          treeId: tree.id,
          relationshipTypes,
          existingRelationships,
          baseRelationship: {
            ...mutation.relationship,
            relationship_code: relationshipCode ?? "custom",
          },
        });

        await upsertRelationships(supabase, relationshipInserts);
      }

      revalidatePath("/tree");
      revalidatePath("/people");
    },
    "Đã thêm người vào cây",
    "Không thêm được người vào cây",
  );
}

export async function createTreeExistingRelationshipAction(
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
      const { tree } = await getPrimaryTree();
      const parsed = treeExistingRelationshipSchema.parse(
        Object.fromEntries(formData),
      );

      if (parsed.selected_person_id === parsed.existing_person_id) {
        throw new Error("Không thể tạo quan hệ với chính người này");
      }

      const supabase = await createClient();
      const relationshipTypes = await listRelationshipTypeRows(
        supabase,
        tree.id,
      );
      const relationshipType = relationshipTypes.find(
        (type) => type.code === parsed.relationship_code,
      );

      if (!relationshipType) {
        throw new Error("Không tìm thấy loại quan hệ");
      }

      const existingRelationships = await listRelationshipLinks(
        supabase,
        tree.id,
      );
      const relationshipInserts = inferRelationshipInserts({
        treeId: tree.id,
        relationshipTypes,
        existingRelationships,
        baseRelationship: buildExistingRelationshipMutation({
          treeId: tree.id,
          selectedPersonId: parsed.selected_person_id,
          existingPersonId: parsed.existing_person_id,
          relationshipTypeId: relationshipType.id,
          relationshipCode: relationshipType.code,
          mode: parsed.mode,
        }),
      });

      await upsertRelationships(supabase, relationshipInserts);

      revalidatePath("/tree");
      revalidatePath("/people");
      revalidatePath(`/people/${parsed.selected_person_id}`);
      revalidatePath(`/people/${parsed.existing_person_id}`);
    },
    "Đã nối người vào cây",
    "Không nối được quan hệ",
  );
}

export async function updatePersonAction(
  personId: string,
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
      const { tree } = await getPrimaryTree();
      const parsed = personSchema.parse(Object.fromEntries(formData));
      const supabase = await createClient();

      const { error } = await supabase
        .from("people")
        .update({
          full_name: parsed.full_name,
          other_names: emptyToNull(parsed.other_names),
          gender: normalizeGender(parsed.gender),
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
      revalidatePath("/tree");
      revalidatePath(`/people/${personId}`);
    },
    "Đã lưu hồ sơ",
    "Không lưu được hồ sơ",
  );
}

export async function deletePersonAction(
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
      const { tree } = await getPrimaryTree();
      const parsed = deletePersonSchema.parse(Object.fromEntries(formData));
      const supabase = await createClient();

      const { error } = await supabase
        .from("people")
        .delete()
        .eq("tree_id", tree.id)
        .eq("id", parsed.person_id);

      if (error) throw new Error(error.message);

      revalidatePath("/people");
      revalidatePath("/tree");
      revalidatePath("/dashboard");
    },
    "Đã xoá người khỏi cây",
    "Không xoá được người",
  );
}

export async function createRelationshipAction(
  currentPersonId: string,
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
      const { tree } = await getPrimaryTree();
      const parsed = relationshipSchema.parse(Object.fromEntries(formData));

      if (parsed.other_person_id === currentPersonId) {
        throw new Error("Không thể tạo quan hệ với chính người này");
      }

      const supabase = await createClient();
      const relationshipTypes = await listRelationshipTypeRows(
        supabase,
        tree.id,
      );
      const relationshipType = relationshipTypes.find(
        (type) => type.id === parsed.relationship_type_id,
      );

      if (!relationshipType) {
        throw new Error("Không tìm thấy loại quan hệ");
      }

      const existingRelationships = await listRelationshipLinks(
        supabase,
        tree.id,
      );
      const relationshipInserts = inferRelationshipInserts({
        treeId: tree.id,
        relationshipTypes,
        existingRelationships,
        baseRelationship: {
          tree_id: tree.id,
          person_a_id: currentPersonId,
          person_b_id: parsed.other_person_id,
          relationship_type_id: parsed.relationship_type_id,
          relationship_code: relationshipType.code,
          notes: emptyToNull(parsed.notes),
        },
      });

      await upsertRelationships(supabase, relationshipInserts);

      revalidatePath(`/people/${currentPersonId}`);
      revalidatePath(`/people/${parsed.other_person_id}`);
      revalidatePath("/tree");
    },
    "Đã thêm quan hệ",
    "Không thêm được quan hệ",
  );
}

export async function updateSharingAction(
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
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
    },
    "Đã lưu cài đặt chia sẻ",
    "Không lưu được cài đặt chia sẻ",
  );
}

export async function inviteMemberAction(
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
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
    },
    "Đã gửi lời mời",
    "Không gửi được lời mời",
  );
}

export async function updateMembershipRoleAction(
  membershipId: string,
  _state: ToastActionState,
  formData: FormData,
) {
  return runFamilyAction(
    async () => {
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
    },
    "Đã lưu quyền thành viên",
    "Không lưu được quyền thành viên",
  );
}

export async function revokeMembershipAction(
  membershipId: string,
  _state: ToastActionState,
  _formData: FormData,
) {
  void _state;
  void _formData;

  return runFamilyAction(
    async () => {
      const supabase = await createClient();
      const { error } = await supabase
        .from("tree_memberships")
        .update({ status: "revoked" })
        .eq("id", membershipId);

      if (error) throw new Error(error.message);
      revalidatePath("/sharing");
    },
    "Đã gỡ quyền thành viên",
    "Không gỡ được quyền thành viên",
  );
}
