"use server";

import { withDatabase, withTransaction } from "@/lib/db";
import {
  DB_DOWN_MESSAGE,
  deskDataFromRows,
  familyFromRow,
  familyToRow,
  planDistribution,
  stockRowsToStock,
  type FamilyRow,
  type RationRow,
  type StockRow,
} from "@/lib/db-map";
import {
  createRationDesk,
  type Family,
  type FamilyInput,
  type Item,
  ITEMS,
  type Result,
  type Status,
} from "@/lib/ration-desk";

const FAMILY_COLUMNS = "cnic, name, phone, area, members, income, status, note, registered_at";
const STOCK_COLUMNS = "item, amount";

export async function loadFamilies(): Promise<
  { ok: true; families: Family[] } | { ok: false; error: string }
> {
  try {
    const rows = await withDatabase(async (client) => {
      const result = await client.query<FamilyRow>(
        `SELECT ${FAMILY_COLUMNS} FROM families ORDER BY registered_at NULLS LAST, cnic`,
      );
      return result.rows;
    });
    return { ok: true, families: rows.map(familyFromRow) };
  } catch {
    return { ok: false, error: DB_DOWN_MESSAGE };
  }
}

export async function registerFamily(
  input: FamilyInput,
): Promise<Result<{ status: Status; family: Family }>> {
  try {
    return await withDatabase(async (client) => {
      const existing = await client.query<FamilyRow>(
        `SELECT ${FAMILY_COLUMNS} FROM families`,
      );
      const desk = createRationDesk({ families: existing.rows.map(familyFromRow) });
      const result = desk.registerFamily(input);
      if (!result.ok) {
        return result;
      }
      const family = desk.getFamily(input.cnic);
      if (!family) {
        return { ok: false as const, error: "Internal error: family not found after registration." };
      }
      const row = familyToRow(family);
      const inserted = await client.query(
        `INSERT INTO families (cnic, name, phone, area, members, income, status, note, registered_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (cnic) DO NOTHING
         RETURNING cnic`,
        [
          row.cnic,
          row.name,
          row.phone,
          row.area,
          row.members,
          row.income,
          row.status,
          row.note,
          row.registered_at,
        ],
      );
      if (inserted.rowCount === 0) {
        return { ok: false as const, error: "This CNIC is already registered." };
      }
      return { ok: true as const, status: family.status, family };
    });
  } catch {
    return { ok: false, error: DB_DOWN_MESSAGE };
  }
}

async function readStock(): Promise<Record<Item, number>> {
  return withDatabase(async (client) => {
    const result = await client.query<StockRow>(
      `SELECT ${STOCK_COLUMNS} FROM stock`,
    );
    return stockRowsToStock(result.rows);
  });
}

export async function loadStock(): Promise<
  { ok: true; stock: Record<Item, number>; low: Item[] } | { ok: false; error: string }
> {
  try {
    const stock = await readStock();
    const desk = createRationDesk({ stock });
    return { ok: true, stock, low: desk.getLowStockItems() };
  } catch {
    return { ok: false, error: DB_DOWN_MESSAGE };
  }
}

export async function addStock(item: string, quantity: number): Promise<Result<{ stock: Record<Item, number> }>> {
  try {
    const result = createRationDesk().addStock(item, quantity);
    if (!result.ok) {
      return result;
    }
    return await withDatabase(async (client) => {
      await client.query("UPDATE stock SET amount = amount + $1 WHERE item = $2", [quantity, item]);
      const rows = await client.query<StockRow>(
        `SELECT ${STOCK_COLUMNS} FROM stock`,
      );
      return { ok: true as const, stock: stockRowsToStock(rows.rows) };
    });
  } catch {
    return { ok: false, error: DB_DOWN_MESSAGE };
  }
}

export async function giveRation(
  cnic: string,
  date: string,
): Promise<Result<{ slip: string; package: Record<Item, number>; family: Family }>> {
  try {
    return await withTransaction(async (client) => {
      const counter = await client.query<{ value: number }>(
        "SELECT value FROM counters WHERE name = 'next_slip' FOR UPDATE",
      );
      const stockRows = await client.query<StockRow>("SELECT item, amount FROM stock FOR UPDATE");
      const familyRows = await client.query<FamilyRow>(`SELECT ${FAMILY_COLUMNS} FROM families`);
      const rationRows = await client.query<RationRow>("SELECT * FROM rations");
      const nextSlip = counter.rows[0]?.value ?? 1;
      const desk = createRationDesk(
        deskDataFromRows(familyRows.rows, stockRows.rows, rationRows.rows, nextSlip),
      );
      const stockBefore = stockRowsToStock(stockRows.rows);
      const result = desk.distribute(cnic, date);
      const family = desk.getFamily(cnic);
      
      if (!result.ok) {
        return result;
      }
      
      const plan = planDistribution(result, cnic, date, stockBefore, nextSlip);
      if (!plan.ok || !family) {
        return {
          ok: false as const,
          error: plan.ok ? "This CNIC is not registered." : plan.error,
        };
      }
      const { ration, stock, next } = plan.writes;
      for (const itemName of ITEMS) {
        await client.query("UPDATE stock SET amount = $1 WHERE item = $2", [stock[itemName], itemName]);
      }
      await client.query(
        `INSERT INTO rations (slip, cnic, ration_date, month, size, flour, rice, sugar, oil, daal)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          ration.slip,
          ration.cnic,
          ration.ration_date,
          ration.month,
          ration.size,
          ration.flour,
          ration.rice,
          ration.sugar,
          ration.oil,
          ration.daal,
        ],
      );
      await client.query("UPDATE counters SET value = $1 WHERE name = 'next_slip'", [next]);
      return { ok: true as const, slip: ration.slip, package: result.package, family };
    });
  } catch (error) {
    const cause = (error as { cause?: { code?: string } }).cause;
    if (cause?.code === "23505") {
      return { ok: false, error: "This family already got ration this month." };
    }
    return { ok: false, error: DB_DOWN_MESSAGE };
  }
}

export async function loadReportData(): Promise<
  { ok: true; families: Family[]; rations: RationRow[] } | { ok: false; error: string }
> {
  try {
    return await withDatabase(async (client) => {
      const familyRows = await client.query<FamilyRow>(`SELECT ${FAMILY_COLUMNS} FROM families`);
      const rationRows = await client.query<RationRow>("SELECT * FROM rations");
      return {
        ok: true,
        families: familyRows.rows.map(familyFromRow),
        rations: rationRows.rows,
      };
    });
  } catch {
    return { ok: false, error: DB_DOWN_MESSAGE };
  }
}
