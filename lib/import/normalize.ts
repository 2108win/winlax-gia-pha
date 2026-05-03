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
    const fullName = text(row.full_name ?? row.ho_ten ?? row["họ tên"]);
    const code = text(row.code ?? row.id) ?? `row-${rowNumber}`;

    if (!fullName) {
      errors.push({ row: rowNumber, message: "Thiếu họ tên" });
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
        message: `Không tìm thấy mã quan hệ ${relationship.fromCode} -> ${relationship.toCode}`,
      });
    }
  });

  return { people, relationships, errors };
}
