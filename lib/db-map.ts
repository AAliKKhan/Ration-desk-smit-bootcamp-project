import type { Family, Item, Status } from "./ration-desk";

export type FamilyRow = {
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: Status;
  note: string | null;
  registered_at: string | null;
};

export type StockRow = { item: Item; amount: number };

export type RationRow = {
  slip: string;
  cnic: string;
  ration_date: string;
  month: string;
  size: "Small" | "Large";
  flour: number;
  rice: number;
  sugar: number;
  oil: number;
  daal: number;
};

export function familyToRow(family: Family): FamilyRow {
  throw new Error("Not built yet");
}

export function familyFromRow(row: FamilyRow): Family {
  throw new Error("Not built yet");
}

export function stockRowsToStock(rows: StockRow[]): Record<Item, number> {
  throw new Error("Not built yet");
}

export function stockToRows(stock: Record<Item, number>): StockRow[] {
  throw new Error("Not built yet");
}

export function rationToRow(
  slip: string,
  cnic: string,
  date: string,
  pack: Record<Item, number>,
): RationRow {
  throw new Error("Not built yet");
}

export function rationFromRow(row: RationRow): {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
} {
  throw new Error("Not built yet");
}

export function deskDataFromRows(
  families: FamilyRow[],
  stock: StockRow[],
  rations: RationRow[],
  nextSlip: number,
): unknown {
  throw new Error("Not built yet");
}

export function nextSlipFrom(counter: number): { slip: string; next: number } {
  throw new Error("Not built yet");
}

export type DistributionPlan =
  | {
      ok: true;
      writes: { ration: RationRow; stock: Record<Item, number>; next: number };
    }
  | { ok: false; error: string; writes: [] };

export function planDistribution(
  result: { ok: true; slip: string; package: Record<Item, number> } | { ok: false; error: string },
  cnic: string,
  date: string,
  stock: Record<Item, number>,
  nextSlip: number,
): DistributionPlan {
  throw new Error("Not built yet");
}
