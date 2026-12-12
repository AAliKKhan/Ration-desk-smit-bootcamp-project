# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16, R17, R19, R21): Refuse unregistered, review and not-eligible families in the client's order; a good ration returns the package for the family size with SLIP-0001 upward, saved | Files: lib/ration-desk.ts | Done when: R16, R17, R19-c/d and R21 tests pass
- [x] 2 (R18): Allow only one ration per calendar month, refuse a badly written date, and check "already received" before stock | Files: lib/ration-desk.ts | Done when: R18 tests pass
- [x] 3 (R19): Refuse when any item is short; exactly enough is accepted and nothing changes on a refusal | Files: lib/ration-desk.ts | Done when: R19-a and R19-b pass
- [ ] 4 (R20): Take the package amounts off the stock and update the low list | Files: lib/ration-desk.ts | Done when: R20 tests pass
- [ ] 5 (all): Build the distribution screen: CNIC, date starting at today, slip card with masked CNIC, refusal message, stock table and warning, menu link | Files: app/distribution/page.tsx, app/nav.tsx | Done when: a full ration works by hand from CNIC to slip
- [ ] 6 (all): Save the rations and the slip count with getData and load them with createRationDesk | Files: app/distribution/page.tsx | Done when: the slip count and the monthly rule survive a page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: specs/03-distribution/spec.md | Done when: both are green
