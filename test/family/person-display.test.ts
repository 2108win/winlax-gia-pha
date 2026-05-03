import { describe, expect, it } from "vitest";
import { getPersonTreeSubtitle } from "@/lib/family/person-display";
import type { Person } from "@/lib/family/types";

const person: Person = {
  id: "p1",
  tree_id: "tree-1",
  full_name: "Nguyễn Văn A",
  other_names: null,
  gender: null,
  birth_date: null,
  death_date: null,
  notes: null,
  hometown: null,
  address: null,
  occupation: null,
  short_bio: null,
  photo_url: null,
};

describe("person display helpers", () => {
  it("shows current age before hometown when birth date exists", () => {
    expect(
      getPersonTreeSubtitle(
        {
          ...person,
          birth_date: "1970-01-01",
          hometown: "Hà Nội",
        },
        new Date("2026-05-02"),
      ),
    ).toBe("56 tuổi");
  });

  it("shows lifespan age for deceased people", () => {
    expect(
      getPersonTreeSubtitle(
        {
          ...person,
          birth_date: "1940-05-10",
          death_date: "2020-05-09",
          hometown: "Nam Định",
        },
        new Date("2026-05-02"),
      ),
    ).toBe("Thọ 79 tuổi");
  });

  it("falls back to deceased state, hometown, then generic member text", () => {
    expect(
      getPersonTreeSubtitle(
        {
          ...person,
          death_date: "2020-05-09",
          hometown: "Nam Định",
        },
        new Date("2026-05-02"),
      ),
    ).toBe("Đã mất");

    expect(
      getPersonTreeSubtitle(
        {
          ...person,
          hometown: "Nam Định",
        },
        new Date("2026-05-02"),
      ),
    ).toBe("Nam Định");

    expect(getPersonTreeSubtitle(person, new Date("2026-05-02"))).toBe(
      "Thành viên",
    );
  });
});
