# Plan: Monthly report and CSV

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
The rations are already saved with CNIC, date and package, so the report needs no new saved data: `getMonthlyReport(month)` walks the rations whose date starts with the month, counts them by area and by item, and lists eligible families with no ration that month in registration order. A second small function, `monthlyReportCsv(month, report, families)`, turns the same numbers into the four CSV sections, using `maskCnic` for the not-served list. The screen at `/report` has a month picker (this month by default), the tables, and a Download button that saves the CSV from the browser.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| specs/04-report/spec.md | New | What and why for this feature |
| specs/04-report/plan.md | New | How we build it |
| specs/04-report/tasks.md | New | The steps, one at a time |
| tests/04-report.test.ts | New | One test per acceptance criterion |
| lib/ration-desk.ts | Changed | `getMonthlyReport` and `monthlyReportCsv` |
| app/report/page.tsx | New | The report screen with the Download CSV button |
| app/nav.tsx | Changed | Adds the Report link |

## 3. Data
No new saved data. The report is built from what is already saved:
```json
{
  "rations": [
    { "cnic": "42101-1234567-1", "date": "2026-12-12", "slip": "SLIP-0001", "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 } }
  ]
}
```
- A ration belongs to a month when the first 7 characters of its date equal the month.
- `notServed` is CNICs only; the screen and the CSV look up the name with `getFamily`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month like 2026-12 | `{ familiesServed, byArea, stockUsed, notServed }` with all 5 areas and all 5 items | R22–R25 |
| monthlyReportCsv(month, report, families) | month, report and the family list | the CSV text with 4 sections | R26 |

## 5. Screens
- `/report`: a month picker (this month by default), "Families served" with the number, a by-area table (5 rows), a stock-used table (5 rows), a not-served table (name and masked CNIC) with a friendly empty line, and a Download CSV button.
- The menu on all pages gains **Report**.
- Download makes a file named `report-2026-12.csv` (the chosen month) in the browser.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: two rations in the month count as 2 | R22-a | tests/04-report.test.ts |
| R22-b: last month's ration does not count | R22-b | tests/04-report.test.ts |
| R22-c: a month with no rations shows 0 | R22-c | tests/04-report.test.ts |
| R23-a: counts by area, all 5 areas | R23-a | tests/04-report.test.ts |
| R23-b: empty month has 0 in every area | R23-b | tests/04-report.test.ts |
| R24-a: two Small rations use the package amounts | R24-a | tests/04-report.test.ts |
| R24-b: empty month uses nothing | R24-b | tests/04-report.test.ts |
| R25-a: only the eligible not-served family is listed | R25-a | tests/04-report.test.ts |
| R25-b: not-served names keep registration order | R25-b | tests/04-report.test.ts |
| R25-c: an empty month lists every eligible family | R25-c | tests/04-report.test.ts |
| R26-a: the CSV has the 4 sections and the same numbers | R26-a | tests/04-report.test.ts |
| R26-b: the CSV never holds a full CNIC | R26-b | tests/04-report.test.ts |

## 7. Risks
- Area and item objects must always hold all 5 keys, in the fixed order, because hidden tests may compare them whole.
- Month comparison must use the date text, not today's date.
- A family registered after the chosen month still counts as "eligible now" (client answer), so the report may name families that did not exist then.
- CSV commas and quotes in names must be escaped, or Excel breaks the columns.
- The Download button must work in the browser only (no server file).
