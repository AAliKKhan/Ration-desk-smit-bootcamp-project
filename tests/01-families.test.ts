import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

function family(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

describe("Feature 1: Families", () => {
  describe("R1: name of the head", () => {
    it("R1-a: the name is saved as typed", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ name: "Rashid Ali" }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
    });

    it("R1-b: spaces at the ends of the name are removed", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ name: "   Rashid Ali  " }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
    });

    it("R1-c: a name of only spaces is refused and nothing is saved", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ name: "   " }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R2: CNIC format", () => {
    it("R2-a: a correct CNIC is accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ cnic: "42101-1234567-1" }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")).toBeDefined();
    });

    it("R2-b: a 4-digit first part is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ cnic: "4210-1234567-1" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("4210-1234567-1")).toBeUndefined();
    });

    it("R2-c: a 6-digit middle is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ cnic: "42101-123456-1" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-123456-1")).toBeUndefined();
    });

    it("R2-d: an 8-digit middle is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ cnic: "42101-12345678-1" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-12345678-1")).toBeUndefined();
    });

    it("R2-e: spaces instead of dashes are refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ cnic: "42101 1234567 1" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101 1234567 1")).toBeUndefined();
    });

    it("R2-f: a CNIC with no dashes is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ cnic: "4210112345671" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("4210112345671")).toBeUndefined();
    });
  });

  describe("R3: phone format", () => {
    it("R3-a: a correct phone is accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ phone: "03001234567" }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")).toBeDefined();
    });

    it("R3-b: a 10-digit phone is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ phone: "0300123456" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-c: a 12-digit phone is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ phone: "030012345678" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-d: a phone not starting with 03 is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ phone: "04001234567" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-e: a phone with a dash is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ phone: "0300-1234567" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R4: area", () => {
    it("R4-a: Orangi is accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ area: "Orangi" }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.area).toBe("Orangi");
    });

    it("R4-b: a wrong spelling is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ area: "orangi" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R4-c: an area not in the list is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ area: "Gulshan" }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R5: family members", () => {
    it("R5-a: 1 member is accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 1 }));
      expect(result).toMatchObject({ ok: true });
    });

    it("R5-b: 20 members are accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 20 }));
      expect(result).toMatchObject({ ok: true });
    });

    it("R5-c: 0 members is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 0 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5-d: 21 members is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 21 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5-e: 2.5 members is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 2.5 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R6: monthly income", () => {
    it("R6-a: income 10,000 is accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ income: 10000 }));
      expect(result).toMatchObject({ ok: true });
    });

    it("R6-b: income 9,999 is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ income: 9999 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R6-c: income 0 is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ income: 0 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R6-d: a negative income is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ income: -5 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R6-e: income 12,000.50 is refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ income: 12000.5 }));
      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R7: the same CNIC twice", () => {
    it("R7-a: the same CNIC twice is refused and the first stays", () => {
      const desk = createRationDesk();
      desk.registerFamily(family({ name: "Rashid Ali", cnic: "42101-1234567-1" }));

      const second = desk.registerFamily(family({ name: "Second Person", cnic: "42101-1234567-1" }));

      expect(second).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");

      const data = desk.getData() as { families: Array<{ cnic: string }> };
      expect(data.families.filter((f) => f.cnic === "42101-1234567-1")).toHaveLength(1);
    });
  });

  describe("R8: status by income per person", () => {
    it("R8-a: 8,000 per person gives eligible", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 5, income: 40000 }));
      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });

    it("R8-b: 8,000.20 rounds to 8,000 and gives eligible", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 5, income: 40001 }));
      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });

    it("R8-c: 8,000.80 rounds to 8,001 and gives review", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 5, income: 40004 }));
      expect(result).toMatchObject({ ok: true, status: "review" });
    });

    it("R8-d: exactly 12,000 per person gives review", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 5, income: 60000 }));
      expect(result).toMatchObject({ ok: true, status: "review" });
    });

    it("R8-e: 12,000.60 rounds to 12,001 and gives not eligible", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 5, income: 60003 }));
      expect(result).toMatchObject({ ok: true, status: "not_eligible" });
    });

    it("R8-f: 2 members with 16,000 gives eligible", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 2, income: 16000 }));
      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });

    it("R8-g: a half (8,000.50) rounds up and gives review", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ members: 2, income: 16001 }));
      expect(result).toMatchObject({ ok: true, status: "review" });
    });
  });

  describe("R9: masked CNIC", () => {
    it("R9-a: maskCnic hides the middle", () => {
      expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
    });

    it("R9-b: a saved family's CNIC shows masked", () => {
      const desk = createRationDesk();
      desk.registerFamily(family({ cnic: "42101-1234567-1" }));
      const saved = desk.getFamily("42101-1234567-1");
      expect(saved?.cnic).toBe("42101-1234567-1");
      expect(maskCnic(saved?.cnic ?? "")).toBe("42101-*******-1");
    });
  });

  describe("R10: a refusal saves nothing", () => {
    it("R10-a: a refusal saves nothing and the list does not change", () => {
      const desk = createRationDesk();
      const before = desk.getData() as { families: unknown[] };

      const result = desk.registerFamily(family({ phone: "0300123456", area: "Gulshan" }));

      expect(result).toMatchObject({ ok: false });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
      const after = desk.getData() as { families: unknown[] };
      expect(after.families).toHaveLength(before.families.length);
    });
  });
  describe("R27: registration note", () => {
    it("R27-a: an 80-character note is accepted and saved", () => {
      const desk = createRationDesk();
      const note = "a".repeat(80);
      const result = desk.registerFamily(family({ notes: `  ${note}  ` }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.notes).toBe(note);
    });

    it("R27-b: an 81-character note is refused and nothing is saved", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family({ notes: "a".repeat(81) }));
      expect(result).toMatchObject({ ok: false });
      expect((result as { error: string }).error).toContain("80");
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R27-c: spaces at the ends are removed before counting", () => {
      const desk = createRationDesk();
      const note = "Needs a new roof";
      const result = desk.registerFamily(family({ notes: `   ${note}   ` }));
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.notes).toBe(note);
    });

    it("R27-d: no note is fine", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(family());
      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.notes).toBe("");
    });
  });
});