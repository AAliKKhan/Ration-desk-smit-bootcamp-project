"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createRationDesk, ITEMS, maskCnic } from "@/lib/ration-desk";
import type { Family, Item, RationDesk } from "@/lib/ration-desk";
import Nav from "@/app/nav";

const STORAGE_KEY = "ration-desk-data";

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

type Slip = {
  number: string;
  family: Family;
  date: string;
  package: Record<Item, number>;
};

export default function DistributionPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [stock, setStock] = useState(() => desk.getStock());
  const [low, setLow] = useState(() => desk.getLowStockItems());
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    let loaded: RationDesk = createRationDesk();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        loaded = createRationDesk(JSON.parse(raw));
      }
    } catch {
      loaded = createRationDesk();
    }
    setDesk(loaded);
    setStock(loaded.getStock());
    setLow(loaded.getLowStockItems());
    setDate(todayIso());
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const family = desk.getFamily(cnic);
    const result = desk.distribute(cnic, date);

    if (!result.ok || !family) {
      setSlip(null);
      setMessage({
        kind: "error",
        text: result.ok ? "This CNIC is not registered." : result.error,
      });
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
    setSlip({ number: result.slip, family, date, package: result.package });
    setMessage({ kind: "ok", text: `Ration given. Slip ${result.slip}.` });
    setCnic("");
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

        <button type="submit">Give ration</button>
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
