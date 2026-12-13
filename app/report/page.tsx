"use client";

import { useEffect, useState } from "react";
import { AREAS, createRationDesk, ITEMS, maskCnic, monthlyReportCsv } from "@/lib/ration-desk";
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

function thisMonth(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

export default function ReportPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [month, setMonth] = useState("");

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
    setMonth(thisMonth());
  }, []);

  const report = desk.getMonthlyReport(month);

  function downloadCsv() {
    const families = (desk.getData() as { families?: Family[] }).families ?? [];
    const csv = monthlyReportCsv(month, report, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `report-${month === "" ? "month" : month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <Nav />
      <h1>Monthly report</h1>
      <p className="muted">The month in numbers, by area, with the families who missed it.</p>

      <div className="card">
        <label>
          Month
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
        <button type="button" onClick={downloadCsv} disabled={month === ""}>
          Download CSV
        </button>
      </div>

      <h2>Families served</h2>
      <p>
        <strong>{report.familiesServed}</strong>{" "}
        {report.familiesServed === 1 ? "family got" : "families got"} ration in{" "}
        {month === "" ? "the chosen month" : month}.
      </p>
      <p>
        <strong>{report.familiesRegistered}</strong>{" "}
        {report.familiesRegistered === 1 ? "family joined" : "families joined"} the desk in{" "}
        {month === "" ? "the chosen month" : month}.
      </p>

      <h2>By area</h2>
      <table>
        <thead>
          <tr>
            <th>Area</th>
            <th>Families served</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((area) => (
            <tr key={area}>
              <td>{area}</td>
              <td>{report.byArea[area]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Stock used</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Used</th>
            <th>Unit</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <td>{item}</td>
              <td>{report.stockUsed[item]}</td>
              <td>{UNITS[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Eligible families not served</h2>
      {report.notServed.length === 0 ? (
        <p className="muted">Every eligible family got ration this month.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Family</th>
              <th>CNIC</th>
            </tr>
          </thead>
          <tbody>
            {report.notServed.map((cnic) => (
              <tr key={cnic}>
                <td>{desk.getFamily(cnic)?.name ?? "Unknown"}</td>
                <td>{maskCnic(cnic)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
