import type { Person } from "@/lib/family/types";

function parseDate(value: string | null | undefined) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function getCompletedYears(start: Date, end: Date) {
  if (end < start) return null;

  let years = end.getFullYear() - start.getFullYear();
  const hasNotReachedBirthday =
    end.getMonth() < start.getMonth() ||
    (end.getMonth() === start.getMonth() && end.getDate() < start.getDate());

  if (hasNotReachedBirthday) years -= 1;

  return years;
}

export function isPersonDeceased(person: Pick<Person, "death_date">) {
  return Boolean(person.death_date);
}

export function getPersonTreeSubtitle(
  person: Pick<Person, "birth_date" | "death_date" | "hometown">,
  referenceDate = new Date(),
) {
  const birthDate = parseDate(person.birth_date);
  const deathDate = parseDate(person.death_date);

  if (birthDate) {
    const age = getCompletedYears(birthDate, deathDate ?? referenceDate);

    if (age !== null) {
      return deathDate ? `Thọ ${age} tuổi` : `${age} tuổi`;
    }
  }

  if (person.death_date) return "Đã mất";
  return person.hometown ?? "Thành viên";
}
