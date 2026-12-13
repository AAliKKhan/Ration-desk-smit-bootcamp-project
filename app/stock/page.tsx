"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ITEMS } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";
import { addStock, loadStock } from "@/app/actions";
import Nav from "@/app/nav";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const PACKAGES = [
  { name: "Small", size: "1 to 4 members", amounts: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } },
  { name: "Large", size: "5 to 20 members", amounts: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } },
];

const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

export default function StockPage() {
  const [stock, setStock] = useState<Record<Item, number>>(EMPTY_STOCK);
  const [low, setLow] = useState<Item[]>([]);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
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
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const result = await addStock(item, Number(quantity));
      if (!result.ok) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      // If result.ok is true, result.stock is guaranteed to exist
      setMessage({ kind: "ok", text: `Added ${Number(quantity)} to ${item}.` });
      setQuantity("");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <Nav />
      <h1>Stock</h1>
      <p className="muted">Add the stock that arrives and see what is left.</p>

      <form className="card" onSubmit={onSubmit}>
        <label>
          Item
          <select value={item} onChange={(event) => setItem(event.target.value as Item)}>
            {ITEMS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Quantity (whole number)
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="50"
          />
        </label>

        <button type="submit" disabled={saving}>
          Add stock
        </button>
      </form>

      {message ? <p className={`message ${message.kind}`}>{message.text}</p> : null}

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
          {ITEMS.map((name) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{stock[name]}</td>
              <td>{UNITS[name]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Low stock</h2>
      {low.length === 0 ? (
        <p className="muted">No item is running low.</p>
      ) : (
        <p className="warning">
          Running low: {low.map((name) => `${name} (${stock[name]} ${UNITS[name]})`).join(", ")}.
        </p>
      )}

      <h2>Packages</h2>
      <table>
        <thead>
          <tr>
            <th>Package</th>
            <th>Family size</th>
            {ITEMS.map((name) => (
              <th key={name}>
                {name} ({UNITS[name]})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PACKAGES.map((pack) => (
            <tr key={pack.name}>
              <td>{pack.name}</td>
              <td>{pack.size}</td>
              {ITEMS.map((name) => (
                <td key={name}>{pack.amounts[name]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
