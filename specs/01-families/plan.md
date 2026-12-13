# Plan: Register a family and decide its status

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep every rule in `lib/ration-desk.ts` inside the existing contract: `maskCnic()` and `createRationDesk()` with `registerFamily`, `getFamily` and `getData`. Each action checks all inputs first and returns `{ ok: false, error }` with a simple message; nothing is saved until every check passes. Each desk keeps families in its own array (no global state), and `createRationDesk(saved)` continues from saved data. The page is a `"use client"` page that loads saved data once in `useEffect` (to avoid hydration errors), calls these functions, and saves `getData()` in localStorage after every action. Tests for every criterion come before the code.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | maskCnic; createRationDesk returns registerFamily, getFamily, getData |
| tests/01-families.test.ts | new | one test for every acceptance criterion, R1 to R10 |
| app/page.tsx | changed | families screen: form, status or error, family list |

## 3. Data
```ts
{ families: [
    { name: "Rashid Ali", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ] }
```
Stock and slips belong to later features; this feature only stores families.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | CNIC text | masked text, 42101-*******-1 | R9 |
| createRationDesk(saved?) | saved data or nothing | a desk with its own families | R7, R10 |
| registerFamily(input) | name, CNIC, phone, area, members, income | { ok: true, status } or { ok: false, error } | R1 to R8, R10 |
| getFamily(cnic) | CNIC text | the family, or undefined | R7, R9 |
| getData() | nothing | all saved data, ready to save | R7, R9 |

`addStock`, `getStock`, `getLowStockItems`, `distribute` and `getMonthlyReport` stay "Not built yet" until their features; their tests arrive with those features.

## 5. Screens
The home page has a form with name, CNIC, phone, area (a dropdown of exactly the 5 areas), members, monthly income and a Register button. After Register the volunteer sees the status in clear words (eligible, review or not eligible) or one simple error. Below is a table of families: name, masked CNIC, area, members, status. The data stays after a refresh.

## 6. Test plan
All tests are in `tests/01-families.test.ts`.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: the name is saved as typed | R1-a | tests/01-families.test.ts |
| R1-b: spaces at the ends of the name are removed | R1-b | tests/01-families.test.ts |
| R1-c: a name of only spaces is refused and nothing is saved | R1-c | tests/01-families.test.ts |
| R2-a: a correct CNIC is accepted | R2-a | tests/01-families.test.ts |
| R2-b: a 4-digit first part is refused | R2-b | tests/01-families.test.ts |
| R2-c: a 6-digit middle is refused | R2-c | tests/01-families.test.ts |
| R2-d: an 8-digit middle is refused | R2-d | tests/01-families.test.ts |
| R2-e: spaces instead of dashes are refused | R2-e | tests/01-families.test.ts |
| R2-f: a CNIC with no dashes is refused | R2-f | tests/01-families.test.ts |
| R3-a: a correct phone is accepted | R3-a | tests/01-families.test.ts |
| R3-b: a 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c: a 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d: a phone not starting with 03 is refused | R3-d | tests/01-families.test.ts |
| R3-e: a phone with a dash is refused | R3-e | tests/01-families.test.ts |
| R4-a: Orangi is accepted | R4-a | tests/01-families.test.ts |
| R4-b: a wrong spelling is refused | R4-b | tests/01-families.test.ts |
| R4-c: an area not in the list is refused | R4-c | tests/01-families.test.ts |
| R5-a: 1 member is accepted | R5-a | tests/01-families.test.ts |
| R5-b: 20 members are accepted | R5-b | tests/01-families.test.ts |
| R5-c: 0 members is refused | R5-c | tests/01-families.test.ts |
| R5-d: 21 members is refused | R5-d | tests/01-families.test.ts |
| R5-e: 2.5 members is refused | R5-e | tests/01-families.test.ts |
| R6-a: income 10,000 is accepted | R6-a | tests/01-families.test.ts |
| R6-b: income 9,999 is refused | R6-b | tests/01-families.test.ts |
| R6-c: income 0 is refused | R6-c | tests/01-families.test.ts |
| R6-d: a negative income is refused | R6-d | tests/01-families.test.ts |
| R6-e: income 12,000.50 is refused | R6-e | tests/01-families.test.ts |
| R7-a: the same CNIC twice is refused and the first stays | R7-a | tests/01-families.test.ts |
| R8-a: 8,000 per person gives eligible | R8-a | tests/01-families.test.ts |
| R8-b: 8,000.20 rounds to 8,000 and gives eligible | R8-b | tests/01-families.test.ts |
| R8-c: 8,000.80 rounds to 8,001 and gives review | R8-c | tests/01-families.test.ts |
| R8-d: exactly 12,000 per person gives review | R8-d | tests/01-families.test.ts |
| R8-e: 12,000.60 rounds to 12,001 and gives not eligible | R8-e | tests/01-families.test.ts |
| R8-f: 2 members with 16,000 gives eligible | R8-f | tests/01-families.test.ts |
| R8-g: a half (8,000.50) rounds up and gives review | R8-g | tests/01-families.test.ts |
| R9-a: maskCnic hides the middle | R9-a | tests/01-families.test.ts |
| R9-b: a saved family's CNIC shows masked | R9-b | tests/01-families.test.ts |
| R10-a: a refusal saves nothing and the list does not change | R10-a | tests/01-families.test.ts |

## 7. Risks
- Rounding at exactly a half (8,000.50): use `Math.round` and keep test R8-g.
- Strict formats: do not trim or lowercase the CNIC and phone; a loose check would wrongly accept " 42101-1234567-1".
- The status words must be exactly `eligible`, `review` and `not_eligible`; Feature 3 will read them.
- The duplicate check must compare the new CNIC with every saved family, and the first family must stay unchanged after a refusal.
- All checks must run before anything is saved, so a refusal never changes the list (R10).
- Reading localStorage too early gives a hydration error; read it inside `useEffect` on a `"use client"` page.

## Change 1: registration note

- Card: "Let the volunteer write a short note when registering a family, up to 80 characters." (client answer: optional, trimmed, 81 refused)

### Approach
The note rides along with the family that is already saved: `FamilyInput` gains an optional `notes` text, and `registerFamily` trims it and refuses a note longer than 80 characters before anything is saved, so R10 still holds. Nothing new is stored besides that field, and `createRationDesk(saved)` already keeps whole family objects, so saved data continues to work. The form gets a Notes box and the families table and the slip show the note when there is one.

### Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `notes?: string` on `FamilyInput`; the 80-character check in `registerFamily` |
| tests/01-families.test.ts | changed | R27-a to R27-d added |
| app/page.tsx | changed | Notes box and a Note column |
| app/distribution/page.tsx | changed | the slip shows the note when there is one |
| AGENTS.md | changed | section 10 lists the new input |

### Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input) | the same inputs plus optional `notes` | { ok: true, status } or { ok: false, error } | R27 |

### Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R27-a: an 80-character note is accepted and saved | R27-a | tests/01-families.test.ts |
| R27-b: an 81-character note is refused and nothing is saved | R27-b | tests/01-families.test.ts |
| R27-c: spaces at the ends are removed before counting | R27-c | tests/01-families.test.ts |
| R27-d: no note is fine | R27-d | tests/01-families.test.ts |

### Risks
- Count characters, not words: 80 exactly is fine, 81 is not.
- Trim before counting, or a note padded with spaces would be refused wrongly.
- The check must run before the family is pushed, so a long note never leaves a half-saved family.
- Older tests must stay unchanged: the field is optional, so their inputs still work.
