# Tasks: Real database

- Plan: specs/05-database/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R29-c, R29-d, R30-c, R30-d): Pure mapping and write-plan helpers, tests written first | Files: lib/db-map.ts, tests/05-database.test.ts | Done when: the 4 new tests pass and fail with "Not built yet" before the code
- [x] 2 (R29): Add the dependency, the schema SQL and the server-only connection with transactions | Files: package.json, db/schema.sql, .env.example, lib/db.ts, AGENTS.md | Done when: `npm run build` passes with no `DATABASE_URL`
- [x] 3 (R29-a, R29-b): Families screen saves to and loads from the database | Files: app/actions.ts, app/page.tsx | Done when: a family stays listed after clearing the browser data
- [x] 4 (R29-b): Stock screen saves to and loads from the database | Files: app/actions.ts, app/stock/page.tsx | Done when: stock numbers stay after clearing the browser data
- [x] 5 (R29-b, R30-c): Distribution reads stock, rules and the slip counter from the database and writes one transaction | Files: app/actions.ts, app/distribution/page.tsx, lib/db.ts | Done when: one ration and one slip per family per month, stock down by one package
- [x] 6 (R29-a, R29-d): Report screen and CSV load from the database | Files: app/actions.ts, app/report/page.tsx | Done when: the report matches the database by hand, including an empty month
- [x] 7 (R30-a, R30-b): Show a clear message when the database cannot be reached, on every save | Files: app/actions.ts, the 4 pages | Done when: stopping the database shows the message and nothing is half-saved
- [x] Last: run `npm test` and `npm run build`, check two devices and a cleared browser, set the spec status to Done | Files: specs/05-database/spec.md | Done when: both are green and both checks pass
