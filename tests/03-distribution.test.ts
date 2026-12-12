import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

const CNIC = "42101-1111111-1";
const CNIC_TWO = "42101-2222222-2";

function register(desk: RationDesk, overrides: Partial<{ cnic: string; members: number; income: number }> = {}) {
  expect(
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: overrides.cnic ?? CNIC,
      phone: "03001234567",
      area: "Orangi",
      members: overrides.members ?? 4,
      income: overrides.income ?? 20000,
    }),
  ).toMatchObject({ ok: true });
}

function stockUp(desk: RationDesk, amounts: Partial<Record<Item, number>>) {
  for (const item of ITEMS) {
    const quantity = amounts[item];
    if (quantity !== undefined) {
      expect(desk.addStock(item, quantity)).toMatchObject({ ok: true });
    }
  }
}

function fullStock(desk: RationDesk) {
  stockUp(desk, { flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 });
}

describe("Feature 3: Distribution day", () => {
  describe("R16: only eligible families get ration", () => {
    it("R16-a: an eligible family gets ration with a slip", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      const result = desk.distribute(CNIC, "2026-12-12");
      expect(result).toMatchObject({ ok: true });
      if (result.ok) {
        expect(result.slip).toBe("SLIP-0001");
      }
    });

    it("R16-b: a review family is refused and nothing changes", () => {
      const desk = createRationDesk();
      register(desk, { income: 55000 });
      fullStock(desk);
      const before = desk.getStock();
      const result = desk.distribute(CNIC, "2026-12-12");
      expect(result).toMatchObject({ ok: false });
      expect(desk.getStock()).toEqual(before);
    });

    it("R16-c: not-eligible is refused before stock is checked", () => {
      const desk = createRationDesk();
      register(desk, { income: 100000 });
      const result = desk.distribute(CNIC, "2026-12-12");
      expect(result).toMatchObject({ ok: false });
      if (!result.ok) {
        expect(result.error).toContain("not eligible");
        expect(result.error).not.toContain("stock");
      }
    });
  });

  describe("R17: unregistered CNIC", () => {
    it("R17-a: an unregistered CNIC is refused first", () => {
      const desk = createRationDesk();
      const result = desk.distribute("42101-9999999-9", "2026-12-12");
      expect(result).toMatchObject({ ok: false });
      if (!result.ok) {
        expect(result.error).toContain("not registered");
        expect(result.error).not.toContain("stock");
      }
    });
  });

  describe("R18: once in a calendar month", () => {
    it("R18-a: a second ration in the same month is refused", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      expect(desk.distribute(CNIC, "2026-12-05")).toMatchObject({ ok: true });
      const before = desk.getStock();
      const result = desk.distribute(CNIC, "2026-12-20");
      expect(result).toMatchObject({ ok: false });
      if (!result.ok) {
        expect(result.error).toContain("already");
      }
      expect(desk.getStock()).toEqual(before);
    });

    it("R18-b: 30 January then 1 February is allowed", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      expect(desk.distribute(CNIC, "2026-01-30")).toMatchObject({ ok: true });
      expect(desk.distribute(CNIC, "2026-02-01")).toMatchObject({ ok: true });
    });

    it("R18-c: 31 December then 1 January is allowed", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      expect(desk.distribute(CNIC, "2026-12-31")).toMatchObject({ ok: true });
      expect(desk.distribute(CNIC, "2027-01-01")).toMatchObject({ ok: true });
    });

    it("R18-d: already received comes before stock", () => {
      const desk = createRationDesk();
      register(desk);
      stockUp(desk, { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
      expect(desk.distribute(CNIC, "2026-12-05")).toMatchObject({ ok: true });
      const result = desk.distribute(CNIC, "2026-12-20");
      expect(result).toMatchObject({ ok: false });
      if (!result.ok) {
        expect(result.error).toContain("already");
        expect(result.error).not.toContain("stock");
      }
    });

    it("R18-e: a badly written date is refused", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      const before = desk.getStock();
      const result = desk.distribute(CNIC, "14-12-2026");
      expect(result).toMatchObject({ ok: false });
      if (!result.ok) {
        expect(result.error).toContain("date");
      }
      expect(desk.getStock()).toEqual(before);
    });
  });

  describe("R19: enough stock and the right package", () => {
    it("R19-a: exactly enough stock is accepted", () => {
      const desk = createRationDesk();
      register(desk);
      stockUp(desk, { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
      expect(desk.distribute(CNIC, "2026-12-12")).toMatchObject({ ok: true });
    });

    it("R19-b: one short is refused and nothing changes", () => {
      const desk = createRationDesk();
      register(desk);
      stockUp(desk, { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
      const before = desk.getStock();
      expect(desk.distribute(CNIC, "2026-12-12")).toMatchObject({ ok: false });
      expect(desk.getStock()).toEqual(before);
    });

    it("R19-c: 4 members get the Small package", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      const result = desk.distribute(CNIC, "2026-12-12");
      expect(result).toMatchObject({ ok: true });
      if (result.ok) {
        expect(result.package).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
      }
    });

    it("R19-d: 5 members get the Large package", () => {
      const desk = createRationDesk();
      register(desk, { members: 5 });
      fullStock(desk);
      const result = desk.distribute(CNIC, "2026-12-12");
      expect(result).toMatchObject({ ok: true });
      if (result.ok) {
        expect(result.package).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
      }
    });
  });

  describe("R20: stock goes down", () => {
    it("R20-a: a ration takes the amounts off the stock", () => {
      const desk = createRationDesk();
      register(desk);
      stockUp(desk, { flour: 50, rice: 30, sugar: 20, oil: 20, daal: 20 });
      expect(desk.distribute(CNIC, "2026-12-12")).toMatchObject({ ok: true });
      expect(desk.getStock()).toEqual({ flour: 40, rice: 25, sugar: 18, oil: 18, daal: 18 });
    });

    it("R20-b: the low warning updates after a ration", () => {
      const desk = createRationDesk();
      register(desk);
      stockUp(desk, { flour: 50, rice: 30, sugar: 21, oil: 21, daal: 21 });
      expect(desk.getLowStockItems()).toEqual([]);
      expect(desk.distribute(CNIC, "2026-12-12")).toMatchObject({ ok: true });
      expect(desk.getLowStockItems()).toEqual(["sugar", "oil", "daal"]);
    });
  });

  describe("R21: slip numbers", () => {
    it("R21-a: slips go SLIP-0001 then SLIP-0002", () => {
      const desk = createRationDesk();
      register(desk);
      register(desk, { cnic: CNIC_TWO });
      fullStock(desk);
      const first = desk.distribute(CNIC, "2026-12-10");
      const second = desk.distribute(CNIC_TWO, "2026-12-10");
      expect(first).toMatchObject({ ok: true });
      expect(second).toMatchObject({ ok: true });
      if (first.ok && second.ok) {
        expect(first.slip).toBe("SLIP-0001");
        expect(second.slip).toBe("SLIP-0002");
      }
    });

    it("R21-b: a refusal uses no slip number", () => {
      const desk = createRationDesk();
      expect(desk.distribute("42101-9999999-9", "2026-12-12")).toMatchObject({ ok: false });
      register(desk);
      fullStock(desk);
      const result = desk.distribute(CNIC, "2026-12-12");
      expect(result).toMatchObject({ ok: true });
      if (result.ok) {
        expect(result.slip).toBe("SLIP-0001");
      }
    });

    it("R21-c: slips continue across months", () => {
      const desk = createRationDesk();
      register(desk);
      register(desk, { cnic: CNIC_TWO });
      fullStock(desk);
      const first = desk.distribute(CNIC, "2026-01-30");
      const second = desk.distribute(CNIC_TWO, "2026-02-01");
      expect(first).toMatchObject({ ok: true });
      expect(second).toMatchObject({ ok: true });
      if (first.ok && second.ok) {
        expect(first.slip).toBe("SLIP-0001");
        expect(second.slip).toBe("SLIP-0002");
      }
    });

    it("R21-d: the slip count continues from saved data", () => {
      const desk = createRationDesk();
      register(desk);
      fullStock(desk);
      expect(desk.distribute(CNIC, "2026-12-10")).toMatchObject({ ok: true });
      const saved = JSON.parse(JSON.stringify(desk.getData()));
      const next = createRationDesk(saved);
      register(next, { cnic: CNIC_TWO });
      const result = next.distribute(CNIC_TWO, "2026-12-10");
      expect(result).toMatchObject({ ok: true });
      if (result.ok) {
        expect(result.slip).toBe("SLIP-0002");
      }
    });
  });
});
