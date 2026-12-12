# Tasks: Register a family and decide its status

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1, R2, R3, R4, R5, R6): Write the tests for name, CNIC, phone, area, members and income | Files: tests/01-families.test.ts | Done when: `npm test` runs and the new tests fail with "Not built yet"
- [ ] 2 (R7, R8, R9, R10): Write the tests for a repeated CNIC, the status limits and rounding, the masked CNIC and a refusal saving nothing | Files: tests/01-families.test.ts | Done when: `npm test` runs and the new tests fail with "Not built yet"
- [ ] 3 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: the maskCnic test (R9-a) passes
- [ ] 4 (R1, R2, R3, R4): Build registerFamily checks for name, CNIC, phone and area, and getFamily, saving a valid family | Files: lib/ration-desk.ts | Done when: R1, R2, R3 and R4 tests pass, and R9-b passes
- [ ] 5 (R5, R6): Add the members 1 to 20 check and the income whole-number, at least Rs 10,000 check | Files: lib/ration-desk.ts | Done when: R5 and R6 tests pass
- [ ] 6 (R8): Compute the status from income per person, rounded to the nearest rupee | Files: lib/ration-desk.ts | Done when: R8 tests pass
- [ ] 7 (R7, R10): Refuse a CNIC that is already saved and make every refusal save nothing | Files: lib/ration-desk.ts | Done when: R7 and R10 tests pass and all older tests stay green
- [ ] 8 (all): Build the families screen: form, dropdown of the 5 areas, status or one clear error, and the family list with masked CNIC; save with getData and load with createRationDesk | Files: app/page.tsx | Done when: registering works by hand, wrong inputs show clear messages, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: specs/01-families/spec.md | Done when: both are green
