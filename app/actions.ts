"use server";

import { withDatabase } from "@/lib/db";
import { DB_DOWN_MESSAGE, familyFromRow, familyToRow, type FamilyRow } from "@/lib/db-map";
import {
  createRationDesk,
  type Family,
  type FamilyInput,
  type Result,
  type Status,
} from "@/lib/ration-desk";

const FAMILY_COLUMNS = "cnic, name, phone, area, members, income, status, note, registered_at";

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
      const existing = await client.query<FamilyRow>(`SELECT ${FAMILY_COLUMNS} FROM families`);
      const desk = createRationDesk({ families: existing.rows.map(familyFromRow) });
      const result = desk.registerFamily(input);
      if (!result.ok) {
        return result;
      }
      const family = desk.getFamily(input.cnic);
      if (!family) {
        return { ok: false as const, error: "This CNIC is already registered." };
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
