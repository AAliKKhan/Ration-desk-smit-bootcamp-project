import { ITEMS, type Family, type Item, type Status } from "./ration-desk";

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

function zeroStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

export function familyToRow(family: Family): FamilyRow {
  return {
    cnic: family.cnic,
    name: family.name,
    phone: family.phone,
    area: family.area,
    members: family.members,
    income: family.income,
    status: family.status,
    note: family.notes ?? "",
    registered_at: family.registeredAt ?? null,
  };
}

export function familyFromRow(row: FamilyRow): Family {
  const family: Family = {
    cnic: row.cnic,
    name: row.name,
    phone: row.phone,
    area: row.area,
    members: row.members,
    income: row.income,
    status: row.status,
    notes: row.note ?? "",
  };
  if (row.registered_at) {
    family.registeredAt = row.registered_at;
  }
  return family;
}

export function stockRowsToStock(rows: StockRow[]): Record<Item, number> {
  const stock = zeroStock();
  for (const row of rows) {
    if ((ITEMS as readonly string[]).includes(row.item)) {
      stock[row.item] += row.amount;
    }
  }
  return stock;
}

export function stockToRows(stock: Record<Item, number>): StockRow[] {
  return ITEMS.map((item) => ({ item, amount: stock[item] }));
}

export function rationToRow(
  slip: string,
  cnic: string,
  date: string,
  pack: Record<Item, number>,
): RationRow {
  return {
    slip,
    cnic,
    ration_date: date,
    month: date.slice(0, 7),
    size: pack.flour === 20 ? "Large" : "Small",
    flour: pack.flour,
    rice: pack.rice,
    sugar: pack.sugar,
    oil: pack.oil,
    daal: pack.daal,
  };
}

export function rowToRation(row: RationRow): {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
} {
  return {
    cnic: row.cnic,
    date: row.ration_date,
    slip: row.slip,
    package: {
      flour: row.flour,
      rice: row.rice,
      sugar: row.sugar,
      oil: row.oil,
      daal: row.daal,
    },
  };
}

export function deskDataFromRows(
  families: FamilyRow[],
  stock: StockRow[],
  rations: RationRow[],
  nextSlip: number,
): unknown {
  return {
    families: families.map(familyFromRow),
    stock: stockRowsToStock(stock),
    rations: rations.map(rowToRation),
    nextSlip,
  };
}

export function nextSlipValue(counter: number): { slip: string; next: number } {
  const value = Number.isInteger(counter) && counter >= 1 ? counter : 1;
  return { slip: `SLIP-${String(value).padStart(4, "0")}`, next: value + 1 };
}

export const DB_DOWN_MESSAGE =
  "The database is not reachable right now. Nothing was saved. Try again in a moment.";

export function withDatabaseError(error: unknown): string {
  void error;
  return DB_DOWN_MESSAGE;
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
  if (!result.ok) {
    return { ok: false, error: result.error, writes: [] };
  }
  const after = { ...stock };
  for (const item of ITEMS) {
    after[item] -= result.package[item];
  }
  return {
    ok: true,
    writes: {
      ration: rationToRow(result.slip, cnic, date, result.package),
      stock: after,
      next: nextSlip + 1,
    },
  };
}
