import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "@/lib/ration-desk";
import {
  deskDataFromRows,
  familyFromRow,
  familyToRow,
  nextSlipValue,
  planDistribution,
  type FamilyRow,
  type StockRow,
} from "@/lib/db-map";

describe("real database mapping (R29, R30)", () => {
  it("R29-c: rules and mapping work with no database", () => {
    const input: FamilyInput = {
      name: "  Ali Khan ",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
      notes: "  need help  ",
    };
    const desk = createRationDesk();
    expect(desk.registerFamily(input)).toEqual({ ok: true, status: "eligible" });
    const saved = desk.getFamily(input.cnic);
    expect(saved).toBeDefined();
    if (!saved) {
      return;
    }
    const row = familyToRow(saved);
    expect(row).toEqual({
      cnic: "42101-1234567-1",
      name: "Ali Khan",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
      status: "eligible",
      note: "need help",
      registered_at: expect.any(String),
    });
    expect(familyFromRow(row)).toEqual(saved);
  });

  it("R29-d: empty rows give an empty report and slip 0001", () => {
    const desk = createRationDesk(deskDataFromRows([], [], [], 1));
    expect(desk.getMonthlyReport("2026-12")).toEqual({
      familiesServed: 0,
      familiesRegistered: 0,
      byArea: { "Naya Nazimabad": 0, Orangi: 0, Korangi: 0, Lyari: 0, Malir: 0 },
      stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      notServed: [],
    });
    expect(nextSlipValue(1)).toEqual({ slip: "SLIP-0001", next: 2 });
  });

  it("R30-c: a refused distribution plans no writes", () => {
    const reviewRow: FamilyRow = {
      cnic: "42101-1234567-2",
      name: "Sara Bibi",
      phone: "03007654321",
      area: "Lyari",
      members: 2,
      income: 30000,
      status: "review",
      note: "",
      registered_at: "2026-12-01",
    };
    const stockRows: StockRow[] = [
      { item: "flour", amount: 100 },
      { item: "rice", amount: 100 },
      { item: "sugar", amount: 100 },
      { item: "oil", amount: 100 },
      { item: "daal", amount: 100 },
    ];
    const desk = createRationDesk(deskDataFromRows([reviewRow], stockRows, [], 1));
    const stockBefore = desk.getStock();
    const result = desk.distribute(reviewRow.cnic, "2026-12-14");
    expect(result).toEqual({
      ok: false,
      error: "This family is for review by a supervisor; no ration yet.",
    });
    const plan = planDistribution(result, reviewRow.cnic, "2026-12-14", stockBefore, 1);
    expect(plan).toEqual({
      ok: false,
      error: "This family is for review by a supervisor; no ration yet.",
      writes: [],
    });
    expect(desk.getStock()).toEqual(stockBefore);
  });

  it("R30-d: two rations take slip 0001 then 0002 from the counter", () => {
    const first = nextSlipValue(1);
    expect(first).toEqual({ slip: "SLIP-0001", next: 2 });
    const second = nextSlipValue(first.next);
    expect(second).toEqual({ slip: "SLIP-0002", next: 3 });
  });
});
