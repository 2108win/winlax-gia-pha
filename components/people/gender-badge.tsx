import { CircleHelp, Mars, Venus } from "lucide-react";
import { getGenderMeta, normalizeGender } from "@/lib/family/gender";
import { cn } from "@/lib/utils";

type GenderBadgeProps = {
  gender: string | null | undefined;
  compact?: boolean;
};

export function GenderBadge({ gender, compact = true }: GenderBadgeProps) {
  const normalizedGender = normalizeGender(gender);
  const meta = getGenderMeta(normalizedGender);
  const Icon =
    normalizedGender === "Nam"
      ? Mars
      : normalizedGender === "Nữ"
        ? Venus
        : CircleHelp;

  return (
    <span
      aria-label={`Giới tính: ${meta.label}`}
      className={cn(
        "badge gap-1 whitespace-nowrap",
        compact && "badge-sm",
        meta.toneClassName,
      )}
      title={`Giới tính: ${meta.label}`}
    >
      <Icon aria-hidden="true" size={compact ? 13 : 16} />
      {compact ? <span className="sr-only">{meta.label}</span> : meta.label}
    </span>
  );
}
