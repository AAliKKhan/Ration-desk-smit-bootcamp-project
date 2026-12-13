import { afterEach, describe, expect, it, vi } from "vitest";
import { AREAS, createRationDesk, ITEMS, monthlyReportCsv } from "@/lib/ration-desk";
import type { Family, Item, RationDesk } from "@/lib/ration-desk";

type FamilySetup = { cnic: string; name?: string; area?: string; members?: number; income?: number };

function register(desk: RationDesk, setup: FamilySetup) {
  expect(
    desk.registerFamily({
      name: setup.name ?? "Rashid Ali",
      cnic: setup.cnic,
      phone: "03001234567",
      area: setup.area ?? "Orangi",
      members: setup.members ?? 4,
      income: setup.income ?? 20000,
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
  stockUp(desk, { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 });
}

function families(desk: RationDesk): Family[] {
  return (desk.getData() as { families: Family[] }).families;
}

describe("Feature 4: Monthly report", () => {
  describe("R22: families served", () => {
    it("R22-a: two rations in the month count as 2", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      register(desk, { cnic: "42101-2222222-2" });
      fullStock(desk);
      expect(desk.distribute("42101-1111111-1", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.distribute("42101-2222222-2", "2026-12-20")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
    });

    it("R22-b: last month's ration does not count", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      fullStock(desk);
      expect(desk.distribute("42101-1111111-1", "2026-11-20")).toMatchObject({ ok: true });
      expect(desk.distribute("42101-1111111-1", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
    });

    it("R22-c: a month with no rations shows 0", () => {
      const desk = createRationDesk();
      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
    });
  });

  describe("R23: families by area", () => {
    it("R23-a: counts by area, all 5 areas", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1", area: "Orangi" });
      register(desk, { cnic: "42101-2222222-2", area: "Lyari" });
      fullStock(desk);
      expect(desk.distribute("42101-1111111-1", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.distribute("42101-2222222-2", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
        "Naya Nazimabad": 0,
        Orangi: 1,
        Korangi: 0,
        Lyari: 1,
        Malir: 0,
      });
    });

    it("R23-b: empty month has 0 in every area", () => {
      const desk = createRationDesk();
      const zero = Object.fromEntries(AREAS.map((area) => [area, 0]));
      expect(desk.getMonthlyReport("2026-12").byArea).toEqual(zero);
    });
  });

  describe("R24: stock used", () => {
    it("R24-a: two Small rations use the package amounts", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      register(desk, { cnic: "42101-2222222-2" });
      fullStock(desk);
      expect(desk.distribute("42101-1111111-1", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.distribute("42101-2222222-2", "2026-12-06")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
        flour: 20,
        rice: 10,
        sugar: 4,
        oil: 4,
        daal: 4,
      });
    });

    it("R24-b: last month's package does not count", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      fullStock(desk);
      expect(desk.distribute("42101-1111111-1", "2026-11-20")).toMatchObject({ ok: true });
      expect(desk.distribute("42101-1111111-1", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
        flour: 10,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });
    });
  });

  describe("R25: eligible families not served", () => {
    it("R25-a: only the eligible not-served family is listed", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      register(desk, { cnic: "42101-2222222-2" });
      register(desk, { cnic: "42101-3333333-3", income: 55000 });
      register(desk, { cnic: "42101-4444444-4", income: 100000 });
      fullStock(desk);
      expect(desk.distribute("42101-2222222-2", "2026-12-05")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").notServed).toEqual(["42101-1111111-1"]);
    });

    it("R25-b: not-served names keep registration order", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      register(desk, { cnic: "42101-2222222-2" });
      expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
        "42101-1111111-1",
        "42101-2222222-2",
      ]);
    });

    it("R25-c: an empty month lists every eligible family", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      register(desk, { cnic: "42101-2222222-2" });
      fullStock(desk);
      expect(desk.distribute("42101-1111111-1", "2026-11-05")).toMatchObject({ ok: true });
      expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
        "42101-1111111-1",
        "42101-2222222-2",
      ]);
    });
  });

  describe("R26: the CSV file", () => {
    it("R26-a: the CSV has the 4 sections and the same numbers", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-2222222-2", name: "Ali Khan" });
      register(desk, { cnic: "42101-3333333-3", name: "Sara Bibi" });
      fullStock(desk);
      expect(desk.distribute("42101-2222222-2", "2026-12-05")).toMatchObject({ ok: true });
      const report = desk.getMonthlyReport("2026-12");
      const csv = monthlyReportCsv("2026-12", report, families(desk));

      expect(csv).toContain("Month,2026-12");
      expect(csv).toContain("Families served,1");
      expect(csv).toContain("Orangi,1");
      expect(csv).toContain("Malir,0");
      expect(csv).toContain("flour,10");
      expect(csv).toContain("daal,2");
      expect(csv).toContain("Sara Bibi,42101-*******-3");
    });

    it("R26-b: the CSV never holds a full CNIC", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-2222222-2", name: "Ali Khan" });
      register(desk, { cnic: "42101-3333333-3", name: "Sara Bibi" });
      fullStock(desk);
      expect(desk.distribute("42101-2222222-2", "2026-12-05")).toMatchObject({ ok: true });
      const csv = monthlyReportCsv("2026-12", desk.getMonthlyReport("2026-12"), families(desk));
      expect(csv).not.toContain("42101-2222222-2");
      expect(csv).not.toContain("42101-3333333-3");
    });
  });

  describe("R28: families registered", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("R28-a: two registrations this month and one last month count 2", () => {
      vi.useFakeTimers();
      const desk = createRationDesk();
      vi.setSystemTime(new Date("2026-11-20T12:00:00Z"));
      register(desk, { cnic: "42101-1111111-1" });
      vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
      register(desk, { cnic: "42101-2222222-2" });
      register(desk, { cnic: "42101-3333333-3" });
      expect(desk.getMonthlyReport("2026-12").familiesRegistered).toBe(2);
    });

    it("R28-b: a month with no registrations shows 0", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1111111-1" });
      expect(desk.getMonthlyReport("2026-10").familiesRegistered).toBe(0);
    });

    it("R28-c: the CSV shows the registered row next to families served", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
      const desk = createRationDesk();
      register(desk, { cnic: "42101-2222222-2", name: "Ali Khan" });
      register(desk, { cnic: "42101-3333333-3", name: "Sara Bibi" });
      fullStock(desk);
      expect(desk.distribute("42101-2222222-2", "2026-12-05")).toMatchObject({ ok: true });
      const csv = monthlyReportCsv("2026-12", desk.getMonthlyReport("2026-12"), families(desk));
      expect(csv).toContain("Families registered,2");
      expect(csv).toContain("Families served,1");
    });

    it("R28-d: an old family with no date is never counted", () => {
      const desk = createRationDesk({
        families: [
          {
            name: "Old Family",
            cnic: "42101-4444444-4",
            phone: "03001234567",
            area: "Orangi",
            members: 4,
            income: 20000,
            status: "eligible",
          },
        ],
      });
      expect(desk.getMonthlyReport("2026-12").familiesRegistered).toBe(0);
    });
  });
});