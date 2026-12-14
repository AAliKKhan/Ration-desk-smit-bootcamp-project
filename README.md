# Ration Desk

**Live app:** https://ration-desk-lovat.vercel.app

## What it does
A web desk for a Karachi welfare desk that registers families and gives them a free monthly ration.
Volunteers register families and add stock, give the ration and print a slip, and the supervisor reads the monthly report and downloads it as a CSV.
Data is saved in Neon Postgres, so every device sees the same desk. Only made-up names, CNICs and phone numbers are used.

## Features
- [x] Feature 1: Families — register with checks (name, CNIC, phone, area, members, income) and the eligible / review / not_eligible status
- [x] Feature 2: Stock — add stock, see the amounts and the warning when an item is 20 or less
- [x] Feature 3: Distribution day — one ration per family per month, slip numbers, check order, stock goes down
- [x] Feature 4: Monthly report — families served, by area, stock used, eligible families not served, Download CSV
- [x] Change 1 — optional family note of at most 80 characters (R27)
- [x] Change 2 — families registered in the month, in the report and CSV (R28)
- [x] Optional level 2: database — Neon Postgres
- [ ] Optional level 3: login — not done

## How to run it
1. `npm install`
2. Copy `.env.example` to `.env.local` and add your pooled Neon `DATABASE_URL`.
3. Run `db/schema.sql` on that database.
4. `npm run dev`

Then open http://localhost:3000

## How to run the tests
```
npm test
npm run build
```
99 tests: 2 setup, 42 families, 16 stock, 19 distribution, 16 report, 4 database. `npm run build` must pass before every pull request.

## Made by
Ali Adnan, roll no. 03173999735 — SMIT BootCamp 8.0
