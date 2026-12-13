"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ITEMS, maskCnic } from "@/lib/ration-desk";
import type { Family, Item } from "@/lib/ration-desk";
import { giveRation, loadStock } from "@/app/actions";
import Nav from "@/app/nav";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

type Slip = {
  number: string;
  family: Family;
  date: string;
  package: Record<Item, number>;
};

export default function DistributionPage() {
  const [stock, setStock] = useState<Record<Item, number>>(EMPTY_STOCK);
  const [low, setLow] = useState<Item[]>([]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function refresh() {
    const result = await loadStock();
    if (result.ok) {
      setStock(result.stock);
      setLow(result.low);
    } else {
      setMessage({ kind: "error", text: result.error });
    }
  }

  useEffect(() => {
    void refresh();
    setDate(todayIso());
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const result = await giveRation(cnic, date);
      if (!result.ok) {
        setSlip(null);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      
      setSlip({ 
        number: result.slip, 
        family: result.family, 
        date, 
        package: result.package 
      });
      setMessage({ kind: "ok", text: `Ration given. Slip ${result.slip}.` });
      setCnic("");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <Nav />
      <h1>Distribution day</h1>
      <p className="muted">Give the monthly ration and print one slip for every ration given.</p>

      <form className="card" onSubmit={onSubmit}>
        <label>
          CNIC
          <input
            type="text"
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label>
          Date
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>

        <button type="submit" disabled={saving}>
          Give ration
        </button>
      </form>

      {message ? <p className={`message ${message.kind}`}>{message.text}</p> : null}

      {slip ? (
        <section className="slip">
          <h2>Slip {slip.number}</h2>
          <table>
            <tbody>
              <tr>
                <th>Family</th>
                <td>{slip.family.name}</td>
              </tr>
              <tr>
                <th>CNIC</th>
                <td>{maskCnic(slip.family.cnic)}</td>
              </tr>
              <tr>
                <th>Area</th>
                <td>{slip.family.area}</td>
              </tr>
              <tr>
                <th>Date</th>
                <td>{slip.date}</td>
              </tr>
              <tr>
                <th>Package</th>
                <td>{slip.family.members <= 4 ? "Small" : "Large"}</td>
              </tr>
              {slip.family.notes ? (
                <tr>
                  <th>Note</th>
                  <td>{slip.family.notes}</td>
                </tr>
              ) : null}
              <tr>
                <th>Ration</th>
                <td>
                  {ITEMS.map((item) => `${slip.package[item]} ${UNITS[item]} ${item}`).join(", ")}
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      ) : null}

      <h2>Current stock</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Amount</th>
            <th>Unit</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <td>{item}</td>
              <td>{stock[item]}</td>
              <td>{UNITS[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Low stock</h2>
      {low.length === 0 ? (
        <p className="muted">No item is running low.</p>
      ) : (
        <p className="warning">
          Running low: {low.map((item) => `${item} (${stock[item]} ${UNITS[item]})`).join(", ")}.
        </p>
      )}
    </main>
  );
}
