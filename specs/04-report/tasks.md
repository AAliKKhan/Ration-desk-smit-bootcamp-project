# Tasks: Monthly report and CSV

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22, R23): Count families served and families by area for a month, with all 5 areas shown | Files: lib/ration-desk.ts | Done when: R22 and R23 tests pass
- [x] 2 (R24): Sum the package amounts used per item in the month | Files: lib/ration-desk.ts | Done when: R24 tests pass
- [x] 3 (R25): List eligible families with no ration that month, in registration order | Files: lib/ration-desk.ts | Done when: R25 tests pass
- [x] 4 (R26): Make the CSV text with 4 sections and masked CNICs | Files: lib/ration-desk.ts | Done when: R26 tests pass
- [x] 5 (all): Build the report screen with the month picker, the tables and the menu link | Files: app/report/page.tsx, app/nav.tsx | Done when: the month picker shows the right numbers by hand
- [ ] 6 (R26): Make the Download CSV button save the same numbers as a file | Files: app/report/page.tsx | Done when: the CSV opens in Excel with the same numbers
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: specs/04-report/spec.md | Done when: both are green
