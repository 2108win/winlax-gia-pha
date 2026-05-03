"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  actionFailure,
  actionSuccess,
  type ToastActionState,
} from "@/lib/actions/toast-state";
import { getPrimaryTree, listRelationshipTypes } from "@/lib/family/queries";
import { createClient } from "@/lib/supabase/server";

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

export async function persistImportAction(
  _state: ToastActionState,
  formData: FormData,
) {
  try {
    const payload = importPayloadSchema.parse(
      JSON.parse(String(formData.get("payload") ?? "{}")),
    );

    if (payload.errors.length > 0) {
      throw new Error("Hãy sửa lỗi import trước khi lưu");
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

      if (error || !data) {
        throw new Error(error?.message ?? "Không lưu được người import");
      }

      codeToPersonId.set(person.code, data.id);
    }

    for (const relationship of payload.relationships) {
      const fromId = codeToPersonId.get(relationship.fromCode);
      const toId = codeToPersonId.get(relationship.toCode);
      const typeId = typeByCode.get(relationship.typeCode);

      if (!fromId || !toId || !typeId) {
        throw new Error(
          `Quan hệ import không hợp lệ ${relationship.fromCode} -> ${relationship.toCode}`,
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
    return actionSuccess("Đã import dữ liệu vào gia phả");
  } catch (error) {
    return actionFailure(error, "Không import được dữ liệu");
  }
}
