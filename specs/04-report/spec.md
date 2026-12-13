# Spec: Monthly report and CSV

- Feature: 04 Monthly report
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month nobody knows how many families the desk helped or how much stock was used. The supervisor needs one screen that shows the month in numbers and by area, who was eligible but missed the ration, and a CSV file that opens in Excel with the same numbers for the lead.

## 2. User stories
- As a supervisor, I want to see how many families got ration in a month, so that I can report to the lead.
- As a supervisor, I want the numbers split by area, so that I can see where the need is.
- As a supervisor, I want to know how much of each item was used, so that I can order the right stock next month.
- As a supervisor, I want the list of eligible families who missed the month, so that the desk can follow up.
- As the lead, I want the report as a CSV file, so that I can open it in Excel.

## 3. Rules
- R22: The report shows how many families got ration in the chosen month. Only rations dated in that month count; other months never count.
- R23: The report shows how many families got ration in each area. Every one of the 5 areas is shown, even when its number is 0.
- R24: The report shows how much of each of the 5 items was used in that month (the sum of the packages given). Every item is shown, even 0.
- R25: The report lists the families that are eligible now and did not get ration in that month (client answer: every family that is eligible now, with no ration in the chosen month). The order is the order they were registered. The screen shows the name and the masked CNIC.
- R26: A Download CSV button makes a file for the same month with four sections, each with a header row: (1) month and families served, (2) area table with all 5 areas, (3) stock used with all 5 items, (4) eligible families not served with name and masked CNIC. The CSV shows the same numbers as the screen and a full CNIC never appears in it.
- R28: The report also shows how many families joined the desk in the chosen month. The desk saves the registration date itself when a family is registered; the volunteer never types it (client answer). A family saved before this change has no date, so it is never counted. The CSV shows the same number as a "Families registered" row next to "Families served".

## 4. Acceptance criteria
- R22-a: Given two rations in December 2026 for two different families, when the report for 2026-12 is read, then familiesServed is 2.
- R22-b: Given one ration in November 2026 and one in December 2026, when the report for 2026-12 is read, then familiesServed is 1 (the November ration does not count).
- R22-c: Given no rations at all, when the report for 2026-12 is read, then familiesServed is 0.
- R23-a: Given one ration in Orangi and one in Lyari in December 2026, when the report for 2026-12 is read, then the areas read Naya Nazimabad 0, Orangi 1, Korangi 0, Lyari 1, Malir 0.
- R23-b: Given no rations at all, when the report for 2026-12 is read, then all 5 areas are 0.
- R24-a: Given two Small rations in December 2026, when the report for 2026-12 is read, then stock used is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R24-b: Given one ration in November 2026 and one in December 2026, when the report for 2026-12 is read, then stock used counts only the December package: one Small, so flour 10, rice 5, sugar 2, oil 2, daal 2.
- R25-a: Given an eligible family with no December ration, an eligible family with a December ration, a review family and a not-eligible family, when the report for 2026-12 is read, then notServed holds only the first family's CNIC.
- R25-b: Given two eligible families with no rations, when the report for 2026-12 is read, then their CNICs are listed in the order they were registered.
- R25-c: Given two eligible families and no rations in the month, when the report for 2026-12 is read, then both CNICs are listed.
- R26-a: Given one Small ration in Orangi in December 2026 and one eligible family not served, when the CSV for 2026-12 is made, then it contains the month "2026-12", families served 1, "Orangi,1", "flour,10", and the not-served family with the masked CNIC "42101-*******-2".
- R26-b: Given the same data, when the CSV is made, then the full CNIC of the not-served family never appears in the file.
- R28-a: Given two families registered on 10 December 2026 and one registered on 20 November 2026, when the report for 2026-12 is read, then familiesRegistered is 2.
- R28-b: Given one family registered in December 2026, when the report for 2026-10 is read, then familiesRegistered is 0.
- R28-c: Given two families registered in December 2026 and one ration given, when the CSV for 2026-12 is made, then it contains "Families registered,2" and "Families served,1".
- R28-d: Given a saved family with no registration date, when the report for any month is read, then familiesRegistered stays 0 (an old family is never counted).

## 5. Edge cases
- Rations from last month or next month never count in the chosen month.
- A month with no rations at all still shows every area as 0, every item as 0, and lists every eligible family as not served.
- A family that is review or not eligible is never on the not-served list (only eligible families).
- A month not written like 2026-12 gives an empty report (0 families, all areas 0, all items 0, no names); the screen picker only offers real months.
- A family name with a comma in it is quoted in the CSV so Excel keeps it in one cell.
- A registration belongs to the month of the desk's date when the family was saved, never to the ration date.
- A family saved before this change has no date, so it is never counted as registered; it still appears in the other numbers.

## 6. Not included
- Reports for a range of months or a whole year
- Charts or printing
- Sending the CSV by email or WhatsApp

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What should the CSV contain? | Four sections in one file: month and families served, the area table, the stock-used table, and the not-served list with name and masked CNIC. Same numbers as the screen. |
| Which families count as "eligible but not served this month"? | Every family that is eligible now and has no ration in the chosen month, in registration order. |
| What if the month is not written like 2026-12? | An empty report (0 families, all areas 0, all items 0, no names). |
| How does the desk know when a family joined? | It saves the desk's date itself when the family is registered; the volunteer never types it. |
| What about families saved before this change? | They have no date, so they are never counted in "families registered". |

## 8. Change log
- v1 (2026-12-12): first version
- v2 (2026-12-13): Change 2, families registered
