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
## Change 2: families registered in the report

- Card: "The monthly report should also say how many families joined the desk that month." (client answers: stamp the date automatically; old families with no date are never counted)

### Approach
`registerFamily` already saves the family; it now also stamps `registeredAt` with the desk's date (`new Date().toISOString().slice(0, 10)`), so nobody types it. `getMonthlyReport` counts the families whose `registeredAt` month equals the chosen month, next to the families served, and `monthlyReportCsv` writes the same number as a `Families registered,N` row in the first section. Old saved families have no date and are skipped by a `typeof ... === "string"` check, so saved data from before the change keeps working.

### Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `Family.registeredAt`, `MonthlyReport.familiesRegistered`, the stamp and the count, the CSV row |
| tests/04-report.test.ts | changed | R28-a to R28-d added |
| app/report/page.tsx | changed | shows "Families registered" next to families served |
| AGENTS.md | changed | section 10 lists the new output |
| README.md | changed | ticks Change 1 and Change 2 |

### Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input) | the same inputs | { ok: true, status }, now with `registeredAt` saved | R28 |
| getMonthlyReport(month) | month | the same report plus `familiesRegistered` | R28 |
| monthlyReportCsv(month, report, families) | month, report, families | the same 4 sections plus the registered row | R28 |

### Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R28-a: two registrations this month and one last month count 2 | R28-a | tests/04-report.test.ts |
| R28-b: a month with no registrations shows 0 | R28-b | tests/04-report.test.ts |
| R28-c: the CSV shows the registered row next to families served | R28-c | tests/04-report.test.ts |
| R28-d: an old family with no date is never counted | R28-d | tests/04-report.test.ts |

### Risks
- Tests freeze the clock with `vi.useFakeTimers` and `vi.setSystemTime`, and must return to real timers afterwards.
- Compare the month text (`slice(0, 7)`), never today's date, so an older month still reads correctly.
- `registeredAt` is UTC (`toISOString`), so a family registered late at night near a month end uses the desk's UTC date; the tests pin it.
- Old saved data must not crash the report: skip families without a date string.
- The report object gains a field; old tests read single fields and `toContain` lines, so they still agree (checked, nothing changed).