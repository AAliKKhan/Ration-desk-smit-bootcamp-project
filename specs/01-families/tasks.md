# Tasks: Register a family and decide its status

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R2, R3, R4, R5, R6): Write the tests for name, CNIC, phone, area, members and income | Files: tests/01-families.test.ts | Done when: `npm test` runs and the new tests fail with "Not built yet"
- [x] 2 (R7, R8, R9, R10): Write the tests for a repeated CNIC, the status limits and rounding, the masked CNIC and a refusal saving nothing | Files: tests/01-families.test.ts | Done when: `npm test` runs and the new tests fail with "Not built yet"
- [x] 3 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: the maskCnic test (R9-a) passes
- [x] 4 (R1, R2, R3, R4): Build registerFamily checks for name, CNIC, phone and area, and getFamily, saving a valid family | Files: lib/ration-desk.ts | Done when: R1, R2, R3 and R4 tests pass, and R9-b passes
- [x] 5 (R5, R6): Add the members 1 to 20 check and the income whole-number, at least Rs 10,000 check | Files: lib/ration-desk.ts | Done when: R5 and R6 tests pass
- [x] 6 (R8): Compute the status from income per person, rounded to the nearest rupee | Files: lib/ration-desk.ts | Done when: R8 tests pass
- [x] 7 (R7, R10): Refuse a CNIC that is already saved and make every refusal save nothing | Files: lib/ration-desk.ts | Done when: R7 and R10 tests pass and all older tests stay green
- [x] 8 (all): Build the families screen: form, dropdown of the 5 areas, status or one clear error, and the family list with masked CNIC; save with getData and load with createRationDesk | Files: app/page.tsx | Done when: registering works by hand, wrong inputs show clear messages, and data stays after refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: specs/01-families/spec.md | Done when: both are green

## Change 1: registration note

- [x] C1-1 (R27): Trim the note, refuse more than 80 characters and save it with the family | Files: lib/ration-desk.ts | Done when: R27-a to R27-d pass
- [x] C1-2 (R27): Add the Notes box and show the note on the families page and the slip | Files: app/page.tsx, app/distribution/page.tsx | Done when: a note shows by hand after registering and on the slip
- [x] C1-3: run `npm test` and `npm run build`, set the spec status to Done | Files: specs/01-families/spec.md | Done when: both are green
