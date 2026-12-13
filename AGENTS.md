# AGENTS.md: rules for AI in this project

## 1. About the project
Ration Desk is a web app for a welfare desk in Karachi that registers families and gives them free monthly ration. Volunteers use it at the desk; a supervisor checks the "review" cases. Built for SMIT BootCamp 8.0.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` pages and UI only. `lib/` business rules only (ration-desk.ts). `tests/` Vitest test files. `specs/` one folder per feature with spec.md, plan.md, tasks.md.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Build one feature at a time, in this order: branch, spec, check spec, plan and tasks, tests (red), code (green), try by hand, final checks, pull request, review and merge.
- Read the feature's spec, plan and tasks first. Do one task, then stop and tell me how to check it.
- No feature code before its spec, plan and tasks are committed. Git history must show spec, then plan and tasks, then tests, then code.
- Write each spec in `specs/<NN-feature>/spec.md` from the template, keeping its headings. Every rule keeps its number (R1, R2 ...) and gets acceptance criteria numbered like R8-a with real Given / When / Then numbers, including exactly at, just below and just above each limit.
- Copy `specs/_templates/*.md` into the feature folder when the branch starts. Set the spec Status to Checked after checking it, and to Done when the feature is merged.
- Never guess a rule. Ask me when the brief or the client meeting does not answer something.
- For a client change card: new branch from an up-to-date main, update the specs first (with a Change log line), then plan and tasks, then types in `lib/ration-desk.ts` and AGENTS.md section 10, then tests, then code.
- Start the next feature only after the previous one is merged.

## 5. Code rules
- Business rules live in `lib/ration-desk.ts` only. No React, no localStorage, no database code there.
- Keep every function name, input and output exactly as written in `lib/ration-desk.ts`. Build the insides only.
- Small functions. Simple names. UI in `app/` only shows data and calls `lib/`.

## 6. Testing rules
- Write the tests for every acceptance criterion before the code, then run `npm test`. New tests must fail with "Not built yet" first; a new test that already passes checks nothing.
- One test per acceptance criterion, named with its ID (like `"R8-a: ..."`), in `tests/<NN-feature>.test.ts`, importing from `@/lib/ration-desk`.
- Run `npm test` after every task. Only tick a task when all its tests are green.
- Test the limits (exactly at, just below, just above) and the refusals (nothing is saved; stock and slip numbers do not change).
- Never delete a test, add `.skip` or `.only`, or change an expected answer just to make a test pass.
- If a test is wrong, fix the spec first and say why in the pull request. If the code is wrong, fix the code. Never change the test to hide a bug.

## 7. Git rules
- Never commit straight to main. Each piece of work gets its own branch: `setup/agents-md`, `feature/01-families`, `feature/02-stock`, `feature/03-distribution`, `feature/04-report`, `change/1-...`, `docs/readme`.
- Start every branch from an up-to-date main: `git switch main`, `git pull`, then `git switch -c <branch>`.
- Commit small and often: separate commits for spec, plan and tasks, tests (failing), and each task, with clear messages like "Task 2: register checks for name, CNIC and phone".
- Everything goes into main only through a pull request. Before merging: green check, Vercel preview works, every line in "Files changed" read, and the PR description filled.
- The git history must show spec, then plan and tasks, then tests, then code, for every feature.

## 8. Safety and data
- Made-up names, CNICs and phone numbers only. Never real people's details.
- Never show a full CNIC on screen. Use `maskCnic` (42101-\*\*\*\*\*\*\*-1).
- Ask before installing a new package or deleting a file.
- Never commit `.env.local` or any secrets.

## 9. A task is done when
- `npm test` passes, `npm run build` passes, and the task is ticked in tasks.md.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Change 1: `FamilyInput` has an optional `notes?: string` (at most 80 characters after trimming).
- Change 2: `Family` has an optional `registeredAt?: string` (date YYYY-MM-DD stamped by the desk) and `MonthlyReport` has `familiesRegistered: number`.
- Feature 05: data lives in Neon Postgres. `db/schema.sql` is the only schema source; `lib/db.ts` connects only inside functions and writes inside one transaction; `lib/db-map.ts` holds the pure row mappings; pages call server actions in `app/actions.ts`, never `lib/db.ts`. `DATABASE_URL` stays in `.env.local` and Vercel env vars.

