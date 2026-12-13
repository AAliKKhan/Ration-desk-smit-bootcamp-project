"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AREAS, maskCnic } from "@/lib/ration-desk";
import type { Family } from "@/lib/ration-desk";
import { loadFamilies, registerFamily } from "@/app/actions";
import Nav from "@/app/nav";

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
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function refresh() {
    const result = await loadFamilies();
    if (result.ok) {
      setFamilies(result.families);
    } else {
      setMessage({ kind: "error", text: result.error });
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  function update(key: keyof typeof EMPTY_FORM, value: string) {
    setForm((old) => ({ ...old, [key]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const result = await registerFamily({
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
      setMessage({ kind: "ok", text: `Registered. Status: ${STATUS_LABEL[result.status]}.` });
      setForm(EMPTY_FORM);
      await refresh();
    } finally {
      setSaving(false);
    }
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

        <button type="submit" disabled={saving}>
          Register
        </button>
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
