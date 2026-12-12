# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11): Keep the stock of all 5 items, each starting at 0, and save it | Files: lib/ration-desk.ts | Done when: R11 tests pass
- [ ] 2 (R12, R15): Add stock only for a known item and a whole quantity above 0; refusals change nothing | Files: lib/ration-desk.ts | Done when: R12 and R15 tests pass and older tests stay green
- [ ] 3 (R14): Mark an item as low at 20 or less, in the fixed item order | Files: lib/ration-desk.ts | Done when: R14 tests pass
- [ ] 4 (R11, R12, R13, R14): Build the stock screen with the form, the table with units, the warning, both packages, and the menu | Files: app/stock/page.tsx, app/nav.tsx, app/page.tsx | Done when: adding stock by hand updates the table and the warning, and both packages are shown
- [ ] 5 (all): Save stock with getData and load it with createRationDesk | Files: app/stock/page.tsx | Done when: the stock is still there after a page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: specs/02-stock/spec.md | Done when: both are green
