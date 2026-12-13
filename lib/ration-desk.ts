/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

const LOW_LEVEL = 20;

const PACKAGES: Record<"Small" | "Large", Record<Item, number>> = {
  Small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  Large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
};

type Ration = { cnic: string; date: string; slip: string; package: Record<Item, number> };

function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function monthOf(date: string): string {
  return date.slice(0, 7);
}

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
  notes?: string; // optional short note about the family, at most 80 characters
};

export type Family = FamilyInput & { status: Status; registeredAt?: string };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  familiesRegistered: number; // families that joined the desk in this month
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length === 3) {
    return `${parts[0]}-${"*".repeat(parts[1].length)}-${parts[2]}`;
  }
  return "*".repeat(cnic.length);
}

export function monthlyReportCsv(month: string, report: MonthlyReport, families: Family[]): string {
  const cell = (value: string | number): string => {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines: string[] = [];
  lines.push(`Month,${cell(month)}`);
  lines.push(`Families served,${report.familiesServed}`);
  lines.push(`Families registered,${report.familiesRegistered}`);
  lines.push("");
  lines.push("Area,Families served");
  for (const area of AREAS) {
    lines.push(`${cell(area)},${report.byArea[area]}`);
  }
  lines.push("");
  lines.push("Item,Used");
  for (const item of ITEMS) {
    lines.push(`${cell(item)},${report.stockUsed[item]}`);
  }
  lines.push("");
  lines.push("Eligible families not served,CNIC");
  for (const cnic of report.notServed) {
    const name = families.find((person) => person.cnic === cnic)?.name ?? "";
    lines.push(`${cell(name)},${maskCnic(cnic)}`);
  }
  return lines.join("\n") + "\n";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const data = (saved ?? {}) as {
    families?: Family[];
    stock?: Partial<Record<Item, number>>;
    rations?: Ration[];
    nextSlip?: number;
  };
  const families: Family[] = Array.isArray(data.families) ? [...data.families] : [];
  const stock: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
  const rations: Ration[] = Array.isArray(data.rations) ? [...data.rations] : [];
  let nextSlip =
    typeof data.nextSlip === "number" && Number.isInteger(data.nextSlip) && data.nextSlip >= 1
      ? data.nextSlip
      : 1;

  if (data.stock) {
    for (const item of ITEMS) {
      const amount = data.stock[item];
      if (typeof amount === "number" && Number.isInteger(amount) && amount >= 0) {
        stock[item] = amount;
      }
    }
  }

  function notBuilt(): never {
    throw new Error("Not built yet");
  }

  return {
    registerFamily(input) {
      const name = typeof input.name === "string" ? input.name.trim() : "";
      if (!name) {
        return { ok: false, error: "Enter the name of the head of the family." };
      }
      if (!/^\d{5}-\d{7}-\d{1}$/.test(input.cnic)) {
        return { ok: false, error: "CNIC must look like 42101-1234567-1." };
      }
      if (!/^03\d{9}$/.test(input.phone)) {
        return { ok: false, error: "Phone must be 11 digits and start with 03." };
      }
      if (!(AREAS as readonly string[]).includes(input.area)) {
        return { ok: false, error: "Pick an area from the list." };
      }
      if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
        return { ok: false, error: "Members must be a whole number from 1 to 20." };
      }
      if (!Number.isInteger(input.income) || input.income < 10000) {
        return { ok: false, error: "Income must be a whole number of rupees, at least 10,000." };
      }
      if (families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }
      const notes = typeof input.notes === "string" ? input.notes.trim() : "";
      if (notes.length > 80) {
        return { ok: false, error: "The note can be at most 80 characters." };
      }

      const perPerson = Math.round(input.income / input.members);
      const status: Status =
        perPerson <= 8000 ? "eligible" : perPerson <= 12000 ? "review" : "not_eligible";

      const family: Family = {
        ...input,
        name,
        notes,
        status,
        registeredAt: new Date().toISOString().slice(0, 10),
      };
      families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic) {
      return families.find((family) => family.cnic === cnic);
    },

    addStock(item, quantity) {
      if (!(ITEMS as readonly string[]).includes(item)) {
        return { ok: false, error: "Pick an item from the list." };
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }
      stock[item as Item] += quantity;
      return { ok: true };
    },
    getStock() {
      return { ...stock };
    },
    getLowStockItems() {
      return ITEMS.filter((item) => stock[item] <= LOW_LEVEL);
    },
    distribute(cnic, date) {
      const family = families.find((entry) => entry.cnic === cnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status === "review") {
        return { ok: false, error: "This family is for review by a supervisor; no ration yet." };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }
      if (!isRealDate(date)) {
        return { ok: false, error: "Pick a real date like 2026-12-14." };
      }
      if (rations.some((ration) => ration.cnic === cnic && monthOf(ration.date) === monthOf(date))) {
        return { ok: false, error: "This family already got ration this month." };
      }

      const pack = family.members <= 4 ? PACKAGES.Small : PACKAGES.Large;
      const short = ITEMS.filter((item) => stock[item] < pack[item]);
      if (short.length > 0) {
        return { ok: false, error: `Not enough stock: ${short.join(", ")}.` };
      }

      for (const item of ITEMS) {
        stock[item] -= pack[item];
      }

      const slip = `SLIP-${String(nextSlip).padStart(4, "0")}`;
      rations.push({ cnic, date, slip, package: { ...pack } });
      nextSlip += 1;
      return { ok: true, slip, package: { ...pack } };
    },
    getMonthlyReport(month) {
      const report: MonthlyReport = {
        familiesServed: 0,
        familiesRegistered: 0,
        byArea: { "Naya Nazimabad": 0, Orangi: 0, Korangi: 0, Lyari: 0, Malir: 0 },
        stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
        notServed: [],
      };
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return report;
      }
      const monthRations = rations.filter((ration) => monthOf(ration.date) === month);
      report.familiesServed = monthRations.length;
      report.familiesRegistered = families.filter(
        (person) => typeof person.registeredAt === "string" && monthOf(person.registeredAt) === month,
      ).length;
      for (const ration of monthRations) {
        for (const item of ITEMS) {
          report.stockUsed[item] += ration.package[item];
        }
        const family = families.find((person) => person.cnic === ration.cnic);
        if (family && AREAS.includes(family.area as Area)) {
          report.byArea[family.area as Area] += 1;
        }
      }
      report.notServed = families
        .filter(
          (person) =>
            person.status === "eligible" &&
            !monthRations.some((ration) => ration.cnic === person.cnic),
        )
        .map((person) => person.cnic);
      return report;
    },

    getData() {
      return { families, stock: { ...stock }, rations: [...rations], nextSlip };
    },
  };
}
