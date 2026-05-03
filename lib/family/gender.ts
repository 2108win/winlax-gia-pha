export const genderOptions = [
  { value: "Nam", label: "Nam" },
  { value: "Nữ", label: "Nữ" },
  { value: "Không xác định", label: "Không xác định" },
] as const;

export type GenderValue = (typeof genderOptions)[number]["value"];

const genderValues = new Set<string>(
  genderOptions.map((option) => option.value),
);

export function normalizeGender(value: string | null | undefined): GenderValue {
  const normalized = String(value ?? "").trim().toLowerCase();

  if (!normalized) return "Không xác định";
  if (genderValues.has(String(value).trim())) {
    return String(value).trim() as GenderValue;
  }

  if (["nam", "male", "m"].includes(normalized)) return "Nam";
  if (["nữ", "nu", "female", "f"].includes(normalized)) return "Nữ";

  return "Không xác định";
}

export function getGenderMeta(value: string | null | undefined) {
  const gender = normalizeGender(value);

  if (gender === "Nam") {
    return {
      label: gender,
      toneClassName: "badge-info",
      iconClassName: "text-info",
    };
  }

  if (gender === "Nữ") {
    return {
      label: gender,
      toneClassName: "badge-secondary",
      iconClassName: "text-secondary",
    };
  }

  return {
    label: gender,
    toneClassName: "badge-ghost",
    iconClassName: "text-base-content/50",
  };
}
