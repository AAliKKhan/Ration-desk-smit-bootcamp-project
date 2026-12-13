# Plan: Real database

- Spec: specs/05-database/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep every rule in `lib/ration-desk.ts` untouched and pure, so the existing tests need no database. Add a thin, server-only data file that connects to Neon Postgres only inside functions, and a pure mapping file (rows to/from the app's own types) that can be tested with no connection. Save through server actions: load the rows, call the existing rules, then write inside one transaction (row lock on the stock and the slip counter). Pages stop using localStorage and read from the database on the server.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/05-database/spec.md`, `plan.md`, `tasks.md` | New | Spec, plan and tasks |
| `db/schema.sql` | New | Makes the 4 tables, safe to run twice |
| `.env.example` | New | Shows `DATABASE_URL=` with no secret |
| `lib/db-map.ts` | New | Pure rows <-> app types and the no-write refusal plan |
| `lib/db.ts` | New | Server-only Neon connection, queries, transactions, slip counter |
| `app/actions.ts` | New | Server actions for families, stock, distribution, report |
| `app/page.tsx` | Changed | Families screen reads/writes the database |
| `app/stock/page.tsx` | Changed | Stock screen reads/writes the database |
| `app/distribution/page.tsx` | Changed | Distribution reads address, rules and slip number from the database |
| `app/report/page.tsx` | Changed | Report and CSV read rations and families from the database |
| `tests/05-database.test.ts` | New | Tests R29-c, R29-d, R30-c, R30-d |
| `AGENTS.md` | Changed | Section 10: database rules and files |
| `package.json`, `package-lock.json` | Changed | `@neondatabase/serverless` dependency |

## 3. Data
Tables (each row is one record, never one big JSON text):
- `families`: `cnic` (key), `name`, `area`, `members`, `income`, `status`, `note`, `registered_at`
- `stock`: `item` (key), `amount` (flour, rice, sugar, oil, daal)
- `rations`: `slip` (key), `cnic`, `ration_date`, `month`, `size`, `flour`, `rice`, `sugar`, `oil`, `daal`; one row per family per month (`unique (cnic, month)`)
- `counters`: `name` (key), `value`; the row `('next_slip', 1)` means the next slip is 0001

Example ration row: `('SLIP-0001', '42101-1234567-1', '2026-12-14', '2026-12', 'Small', 10, 5, 2, 2, 2)`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `familyFromRow` / `familyToRow` | database row / `Family` | `Family` / row | R29 |
| `stockRowsToStock` / `stockToRows` | stock rows / stock | stock / rows | R29 |
| `rationToRow` | slip, cnic, date, package | ration row | R29 |
| `rowToRation` | ration row | cnic, date, slip, package | R29 |
| `deskDataFromRows` | family, stock and ration rows + counter | desk data input | R29-c, R29-d |
| `planDistribution` | rules result + stock | writes or refusal with 0 writes | R30-c |
| `nextSlipValue` | counter value | formatted slip and next counter | R29-d, R30-d |
| `withDatabaseError` / `DB_DOWN_MESSAGE` | thrown error | safe message | R30-a, R30-b |

## 5. Screens
No new buttons or fields. The same 4 screens keep their forms, tables and messages, but Save/Add/Give/Download read and write the database. When the database is unreachable a clear message appears and the form stays filled with nothing saved.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `"R29-c: rules and mapping work with no database"` | R29-c | `tests/05-database.test.ts` |
| `"R29-d: empty rows give an empty report and slip 0001"` | R29-d | `tests/05-database.test.ts` |
| `"R30-c: a refused distribution plans no writes"` | R30-c | `tests/05-database.test.ts` |
| `"R30-d: two rations take slip 0001 then 0002 from the counter"` | R29-d, R30-d | `tests/05-database.test.ts` |

## 7. Risks
- CI has no `DATABASE_URL`: connect only inside functions, and tests import only pure files; the build must not touch the database.
- Importing the database file into a client page: keep pages that need interactivity as client forms that call server actions, never `lib/db.ts`.
- Two devices giving ration at the same time: row lock the counter and the family's `rations` check inside one transaction; the unique key on `(cnic, month)` is the last guard.
- Free database sleeps: first click after a pause is slower; tests do not use the live database.
- Secrets: only `.env.local` (git-ignored) and Vercel env vars; `.env.example` holds an empty placeholder.
