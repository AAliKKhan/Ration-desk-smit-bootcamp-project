# Spec: Real database

- Feature: 05 Real database (Level 2)
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Right now the desk keeps families, stock and rations in the browser, so a cleared browser or a second laptop shows a different desk. The data must live in one Postgres database so every device sees the same families, stock, rations and last slip number.

## 2. User stories
- As a volunteer, I want the families, stock and rations saved on the server, so that clearing the browser does not lose the desk's work.
- As a supervisor, I want two devices to show the same data, so that the desk can work on more than one laptop.
- As a volunteer, I want a clear message when the database cannot be reached, so that I do not think the data was saved.

## 3. Rules
- R29: Families, stock, rations and the last slip number are saved in database tables, each kind of data in its own table, not one big text field. The SQL that makes the tables is kept in the repo. All existing rules (R1 to R28) stay the same and still live in the rules file; the database code lives in its own server-only file, and the rules can be tested without a database.
- R30: A save happens completely or not at all. When the database refuses or cannot be reached, the screen shows a clear message and nothing is half-saved: no family, no stock change, no ration, no slip number change. Two volunteers giving ration to the same family in the same month can never make two rations.

## 4. Acceptance criteria
- R29-a: Given a family registered on one device, when the same live link is opened on a second device or after clearing the browser data, then that family is listed with the same name, CNIC, area, members, income, status and note.
- R29-b: Given stock added and a ration given, when the page is reloaded after clearing browser data, then stock numbers and the slip number are the same as before.
- R29-c: Given the app is built and all tests run with no database connection string at all, when the test suite runs, then every rule test still passes (the rules need no database).
- R29-d: Given the database is empty, when the report for a month is read, then it shows 0 families served, 0 families registered, every area 0, every item 0 and no names, and the first ration gets slip number 0001.
- R29-e: Given the schema SQL is run twice on the same database, when it finishes, then no table or data is lost and the app still works (the SQL is safe to repeat).
- R30-a: Given the database cannot be reached, when a volunteer tries to register a family, then the screen shows a clear database message and no family is saved.
- R30-b: Given the database cannot be reached, when a volunteer tries to give a ration, then the screen shows a clear database message, stock does not change and the slip number does not change.
- R30-c: Given a refused distribution (not registered, review, not eligible, already served this month, or not enough stock), when the save is finished, then nothing was written: stock numbers and the slip number are exactly as before.
- R30-d: Given two volunteers give ration to the same family in the same month at the same time, when both saves finish, then exactly one ration exists, the family got one slip, and stock went down by one package only.

## 5. Edge cases
- The free database sleeps after a few minutes; the first click after that is slower but must still work.
- The database is down in the middle of a save; the save must roll back completely.
- A family with the same CNIC saved twice: the second save is refused by the existing rule, and the database never holds two rows for one CNIC.
- An old browser that already has data in the browser store: the desk starts fresh from the database and never mixes the two (client answer: no migration).
- The last slip number is kept in the database, so two devices never give the same slip number.

## 6. Not included
- Moving old browser data into the database (client answer: start fresh).
- Backups, restore screens, user accounts or permissions (Level 3).
- Database branching or more than one environment.
- Real people's data anywhere.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What happens to data already saved in the browser? | Nothing is moved; the desk starts fresh from the database. |
| Does the desk need more than one database? | No, one free Neon project is enough. |
| Must the old rules change? | No; R1 to R28 stay exactly the same. |

## 8. Change log
- v1 (2026-12-13): first version
