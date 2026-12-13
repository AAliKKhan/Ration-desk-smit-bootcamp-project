"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, RationDesk } from "@/lib/ration-desk";
import Nav from "@/app/nav";

const STORAGE_KEY = "ration-desk-data";

type SavedData = { families?: Family[] };

const STATUS_LABEL: Record<Family["status"], string> = {
  eligible: "Eligible",
  review: "Review (supervisor must check)",
  not_eligible: "Not eligible",
};

const EMPTY_FORM = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
  notes: "",
};

export default function Home() {
  const deskRef = useRef<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    let saved: SavedData | undefined;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      saved = raw ? (JSON.parse(raw) as SavedData) : undefined;
    } catch {
      saved = undefined;
    }
    const desk = createRationDesk(saved);
    deskRef.current = desk;
    setFamilies((desk.getData() as SavedData).families ?? []);
  }, []);

  function update(key: keyof typeof EMPTY_FORM, value: string) {
    setForm((old) => ({ ...old, [key]: value }));
  }

  function save(desk: RationDesk) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setFamilies((desk.getData() as SavedData).families ?? []);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) {
      return;
    }

    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: Number(form.members),
      income: Number(form.income),
      notes: form.notes,
    });

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }

    save(desk);
    setMessage({ kind: "ok", text: `Registered. Status: ${STATUS_LABEL[result.status]}.` });
    setForm(EMPTY_FORM);
  }

  return (
    <main>
      <Nav />
      <h1>Ration Desk</h1>
      <p className="muted">Register a family and see if it can get ration.</p>

      <form className="card" onSubmit={onSubmit}>
        <label>
          Head of the family
          <input
            type="text"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Rashid Ali"
          />
        </label>

        <label>
          CNIC
          <input
            type="text"
            value={form.cnic}
            onChange={(event) => update("cnic", event.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label>
          Phone
          <input
            type="text"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="03001234567"
          />
        </label>

        <label>
          Area
          <select value={form.area} onChange={(event) => update("area", event.target.value)}>
            <option value="">Pick an area</option>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>

        <label>
          Family members
          <input
            type="number"
            value={form.members}
            onChange={(event) => update("members", event.target.value)}
            placeholder="4"
          />
        </label>

        <label>
          Monthly income (Rs)
          <input
            type="number"
            value={form.income}
            onChange={(event) => update("income", event.target.value)}
            placeholder="20000"
          />
        </label>

        <label>
          Note (optional, at most 80 characters)
          <textarea
            rows={2}
            value={form.notes}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Optional note about the family"
          />
        </label>

        <button type="submit">Register</button>
      </form>

      {message ? <p className={`message ${message.kind}`}>{message.text}</p> : null}

      <h2>Families</h2>
      {families.length === 0 ? (
        <p className="muted">No families registered yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Status</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>{STATUS_LABEL[family.status]}</td>
                <td>{family.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
