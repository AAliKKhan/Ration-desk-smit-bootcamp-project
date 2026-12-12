# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep a stock object in the desk: one whole number for each of the 5 items, starting at 0. `addStock` checks the item and the quantity, then adds on top. `getLowStockItems` returns the items at 20 or less in the fixed item order. The stock is saved with `getData` and given back to `createRationDesk`. The screen is a new page at `/stock`, with a form, a table, a warning and both packages; a small menu links it to the families page.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| specs/02-stock/spec.md | New | What and why for this feature |
| specs/02-stock/plan.md | New | How we build it |
| specs/02-stock/tasks.md | New | The steps, one at a time |
| tests/02-stock.test.ts | New | One test per acceptance criterion |
| lib/ration-desk.ts | Changed | `addStock`, `getStock`, `getLowStockItems`, stock in `getData`, stock loaded in `createRationDesk` |
| app/nav.tsx | New | Small menu with links to Families and Stock |
| app/stock/page.tsx | New | The stock screen |
| app/page.tsx | Changed | Shows the menu |
| app/globals.css | Changed | A few classes for the warning and package tables, if needed |

## 3. Data
```json
{
  "families": [
    { "name": "Rashid Ali", "cnic": "42101-1234567-1", "phone": "03001234567", "area": "Orangi", "members": 4, "income": 20000, "status": "eligible" }
  ],
  "stock": { "flour": 50, "rice": 0, "sugar": 5, "oil": 0, "daal": 12 }
}
```
- Every item is always present in `getStock`, even at 0.
- When saved data has no stock, or a saved amount is not a whole number of 0 or more, that item starts at 0.
- The low level (20) is one constant inside the rules file.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | item name and quantity | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| getStock() | none | `Record<Item, number>` with all 5 items | R11 |
| getLowStockItems() | none | `Item[]`, items at 20 or less, in the fixed order | R14 |
| getData() | none | `{ families, stock }` | saving (Part 8) |
| createRationDesk(saved) | saved data or nothing | a desk that continues from the saved stock | R11 |

## 5. Screens
- `/stock`: a form with an item list (the 5 items), a quantity box and an Add stock button. Below it, a table: item, amount, unit. Below that, a clear warning naming every low item (with its current amount), and both packages (Small and Large) with their 5 amounts.
- `/` (families) and `/stock` both show a small menu: Families, Stock. The menu grows as later features arrive.
- The stock table and the warning update at once after a successful add. A refused add shows one clear message and changes nothing.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk has 0 of every item | R11-a | tests/02-stock.test.ts |
| R11-b: adding rice changes only rice | R11-b | tests/02-stock.test.ts |
| R12-a: rice 50 is added | R12-a | tests/02-stock.test.ts |
| R12-b: 0 is refused | R12-b | tests/02-stock.test.ts |
| R12-c: -5 is refused | R12-c | tests/02-stock.test.ts |
| R12-d: 2.5 is refused | R12-d | tests/02-stock.test.ts |
| R12-e: 1 is accepted | R12-e | tests/02-stock.test.ts |
| R12-f: wheat is refused | R12-f | tests/02-stock.test.ts |
| R12-g: two adds add up | R12-g | tests/02-stock.test.ts |
| R14-a: a new desk lists all 5 items as low | R14-a | tests/02-stock.test.ts |
| R14-b: exactly 20 is low | R14-b | tests/02-stock.test.ts |
| R14-c: 19 is low | R14-c | tests/02-stock.test.ts |
| R14-d: 21 is not low | R14-d | tests/02-stock.test.ts |
| R14-e: adding 1 takes flour off the warning | R14-e | tests/02-stock.test.ts |
| R14-f: every low item is listed in order | R14-f | tests/02-stock.test.ts |
| R15-a: a refused add leaves the stock unchanged | R15-a | tests/02-stock.test.ts |
| R13-a: the screen shows the Small package | R13-a | by hand on `/stock` |
| R13-b: the screen shows the Large package | R13-b | by hand on `/stock` |

## 7. Risks
- Old saved data from Feature 1 has no stock: every item must load as 0, not crash.
- Hidden tests may compare the whole stock object: always return all 5 keys in the same order.
- The warning shows all 5 items on a new desk: that is correct, not a bug.
- If the client changes the low level later, only one constant changes.
- A decimal or negative saved amount must not break the screen: treat it as 0.
