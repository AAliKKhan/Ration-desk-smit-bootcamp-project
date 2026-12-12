# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
`distribute(cnic, date)` runs the checks in the client's order: find the family, check eligible, check this month, check stock, then act. A good ration saves a ration record (CNIC, date, slip, package amounts), takes the amounts off the stock, and bumps the slip counter. Slips are `SLIP-` plus the counter padded to 4 digits. The rations and the counter live in the saved data, so `createRationDesk(saved)` continues both. The screen is a new page at `/distribution` with a CNIC box, a date that starts at today, and a slip card.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| specs/03-distribution/spec.md | New | What and why for this feature |
| specs/03-distribution/plan.md | New | How we build it |
| specs/03-distribution/tasks.md | New | The steps, one at a time |
| tests/03-distribution.test.ts | New | One test per acceptance criterion |
| lib/ration-desk.ts | Changed | `distribute`, ration records, slip counter, `getData`, saved-data load |
| app/distribution/page.tsx | New | The distribution screen |
| app/nav.tsx | Changed | Adds the Distribution link |
| app/page.tsx, app/stock/page.tsx | Not changed | They already show the menu |

## 3. Data
```json
{
  "families": [{ "name": "Rashid Ali", "cnic": "42101-1234567-1", "phone": "03001234567", "area": "Orangi", "members": 4, "income": 20000, "status": "eligible" }],
  "stock": { "flour": 40, "rice": 25, "sugar": 18, "oil": 18, "daal": 18 },
  "rations": [{ "cnic": "42101-1234567-1", "date": "2026-12-12", "slip": "SLIP-0001", "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 } }],
  "nextSlip": 2
}
```
- The month for R18 is the first 7 characters (year-month) of the ration date.
- The slip is `SLIP-` + `String(nextSlip).padStart(4, "0")`.
- Old saved data: no rations and `nextSlip` starts at 1.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC text and date like 2026-12-14 | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16–R21 |
| createRationDesk(saved) | saved data or nothing | continues families, stock, rations and slip count | R21 |
| getData() | none | `{ families, stock, rations, nextSlip }` | saving (Part 8) |

## 5. Screens
- `/distribution`: a CNIC box, a date box (starts at today) and a Give ration button.
- On success: a slip card with the slip number, family name, masked CNIC, area, date, package size (Small/Large by members) and the 5 amounts with units.
- On refusal: one clear message, nothing else changes.
- Below: the current stock table and the low-stock warning, both updated at once.
- The menu on all pages gains **Distribution**.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: an eligible family gets ration with a slip | R16-a | tests/03-distribution.test.ts |
| R16-b: a review family is refused and nothing changes | R16-b | tests/03-distribution.test.ts |
| R16-c: not-eligible is refused before stock is checked | R16-c | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused first | R17-a | tests/03-distribution.test.ts |
| R18-a: a second ration in the same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b: 30 January then 1 February is allowed | R18-b | tests/03-distribution.test.ts |
| R18-c: 31 December then 1 January is allowed | R18-c | tests/03-distribution.test.ts |
| R18-d: already received comes before stock | R18-d | tests/03-distribution.test.ts |
| R18-e: a badly written date is refused | R18-e | tests/03-distribution.test.ts |
| R19-a: exactly enough stock is accepted | R19-a | tests/03-distribution.test.ts |
| R19-b: one short is refused and nothing changes | R19-b | tests/03-distribution.test.ts |
| R19-c: 4 members get the Small package | R19-c | tests/03-distribution.test.ts |
| R19-d: 5 members get the Large package | R19-d | tests/03-distribution.test.ts |
| R20-a: a ration takes the amounts off the stock | R20-a | tests/03-distribution.test.ts |
| R20-b: the low warning updates after a ration | R20-b | tests/03-distribution.test.ts |
| R21-a: slips go SLIP-0001 then SLIP-0002 | R21-a | tests/03-distribution.test.ts |
| R21-b: a refusal uses no slip number | R21-b | tests/03-distribution.test.ts |
| R21-c: slips continue across months | R21-c | tests/03-distribution.test.ts |
| R21-d: the slip count continues from saved data | R21-d | tests/03-distribution.test.ts |

## 7. Risks
- Hidden tests compare the package object: always return all 5 items.
- Month check must use the written date, not today's date, so the screen can give last month's ration.
- A refused ration must not bump `nextSlip`: bump only after every check passes.
- A decimal or negative saved slip count must not break: start at 1 unless it is a whole number above 0.
- The date default on the screen is set after mount, so the page never crashes at build time.
