# Ration Desk

**Live app:** https://ration-desk-lovat.vercel.app

## What it does
A web desk for a Karachi welfare desk that registers families and gives them a free monthly ration.
Volunteers register families and add stock, give the ration and print a slip, and the supervisor reads the monthly report and downloads it as a CSV.
Data is saved in the browser (localStorage); only made-up names, CNICs and phone numbers are used.

## Features
- [x] Feature 1: Families — register with checks (name, CNIC, phone, area, members, income) and the eligible / review / not_eligible status
- [x] Feature 2: Stock — add stock, see the amounts and the warning when an item is 20 or less
- [x] Feature 3: Distribution day — one ration per family per month, slip numbers, check order, stock goes down
- [x] Feature 4: Monthly report — families served, by area, stock used, eligible families not served, Download CSV
- [ ] Change 1 — no client change cards in this project
- [ ] Change 2 — no client change cards in this project
- [ ] Optional level 2: database — not done, data lives in the browser
- [ ] Optional level 3: login — not done

## How to run it
```
npm install
npm run dev
```
Then open http://localhost:3000

## How to run the tests
```
npm test
npm run build
```
87 tests: 2 setup, 38 families, 16 stock, 19 distribution, 12 report. `npm run build` must pass before every pull request.

## Made by
Ali Adnan, roll no. 03173999735 — SMIT BootCamp 8.0
