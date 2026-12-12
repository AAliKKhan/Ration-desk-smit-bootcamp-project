# Spec: Give ration on distribution day

- Feature: 03 Distribution day
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day a volunteer hands ration to a family and writes a slip. Today this is done on paper, so some families collect twice and stock and slips get mixed up. The desk must decide in one place who can get ration, give the right package, take the stock down, and print one slip number for every ration actually given.

## 2. User stories
- As a volunteer, I want to give ration by CNIC, so that a family gets its package in seconds.
- As a volunteer, I want to see a clear reason when a family cannot get ration, so that I can explain it kindly at the desk.
- As a volunteer, I want a slip with the family, date, package and slip number, so that the desk can prove what was given.
- As a supervisor, I want each family to get ration only once a month, so that nobody collects twice.

## 3. Rules
- R16: Only eligible families get ration. A review family is refused with a clear message (a supervisor checks it; no ration yet). A not-eligible family is refused with a clear message.
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family gets ration only once in the same calendar month as the ration date (client answer). 30 January, then 1 February is allowed; 30 January, then 31 January is refused. The date must be a real date written like 2026-12-14; anything else is refused.
- R19: The family gets the package for its size (R13): Small for 1 to 4 members, Large for 5 or more. If any item has less stock than the package needs, the ration is refused and nothing changes. Stock exactly equal to the package is enough.
- R20: Giving ration takes the package amounts out of the stock. The stock table and the low-stock warning show the new amounts at once.
- R21: Every ration that is actually given gets a slip number in the form SLIP-0001, SLIP-0002, and so on. A refused try uses no number. The numbers continue from the saved data.
- Check order (client answer): when more than one check fails, the first message is about the first failure in this order: not registered, then not eligible, then already received this month, then not enough stock.

## 4. Acceptance criteria
- R16-a: Given a registered eligible family of 4 with enough stock, when ration is given on 2026-12-12, then it is accepted and comes with a slip number.
- R16-b: Given a registered review family and enough stock, when ration is tried, then it is refused with a clear message, the stock does not change and no ration is saved.
- R16-c: Given a registered not-eligible family and zero stock, when ration is tried, then it is refused with a message about not being eligible (not about stock).
- R17-a: Given a CNIC that is not registered and zero stock, when ration is tried, then it is refused with a message about the CNIC not being registered (not about stock).
- R18-a: Given a 4-member family got ration on 2026-12-05, when it is tried again on 2026-12-20, then it is refused ("already got ration this month") and the stock does not change.
- R18-b: Given a 4-member family got ration on 2026-01-30, when it is tried on 2026-02-01, then it is accepted (a new calendar month).
- R18-c: Given a 4-member family got ration on 2026-12-31, when it is tried on 2027-01-01, then it is accepted (a new calendar month and a new year).
- R18-d: Given an eligible family that got ration this month and the stock is now 0, when it is tried again the same month, then the message is about already having received (not about stock) and nothing changes.
- R18-e: Given the date "14-12-2026" (not written like 2026-12-14), when ration is tried, then it is refused with a clear message and nothing changes.
- R19-a: Given a 4-member family and stock exactly equal to the Small package (10, 5, 2, 2, 2), when ration is given, then it is accepted.
- R19-b: Given a 4-member family and flour 9 (one short) with the other four items exactly enough, when ration is tried, then it is refused and every stock amount is unchanged.
- R19-c: Given a 4-member eligible family, when ration is given, then the package is flour 10, rice 5, sugar 2, oil 2, daal 2 (Small).
- R19-d: Given a 5-member eligible family, when ration is given, then the package is flour 20, rice 10, sugar 4, oil 4, daal 4 (Large).
- R20-a: Given flour 50, rice 30, sugar 20, oil 20 and daal 20, when a 4-member family gets ration, then the stock becomes flour 40, rice 25, sugar 18, oil 18, daal 18.
- R20-b: Given flour 50, rice 30, sugar 21, oil 21 and daal 21 (nothing low), when a 4-member family gets ration, then the low items become sugar, oil and daal (flour 40 and rice 25 are not low).
- R21-a: Given two different eligible families and enough stock, when both get ration in the same month, then the slips are SLIP-0001 and SLIP-0002.
- R21-b: Given a refused try (unregistered CNIC) and then a good ration, when the good ration is given, then its slip is SLIP-0001 (the refusal used no number).
- R21-c: Given a ration on 2026-01-30 with slip SLIP-0001, when another family gets ration on 2026-02-01, then its slip is SLIP-0002.
- R21-d: Given one ration is saved and given back to a new desk, when another family gets ration, then its slip is SLIP-0002 (the count continues from the saved data).

## 5. Edge cases
- A day is in a calendar month by its year and month, not by counting 30 days.
- Exactly enough stock is enough; only less than the package is refused.
- A refusal saves nothing: stock, rations and the next slip number stay as they were.
- An eligible family can get ration on the first day of the next month, even the day after the last ration.
- Review and not-eligible families are saved by Feature 1, so they are found but refused here.
- Old saved data from Feature 2 has no rations: the first ration is SLIP-0001.
- The date is checked before any stock is taken, so a bad date never changes stock.

## 6. Not included
- Printing the slip
- Cancelling or editing a ration after it is given
- Supervisor approval inside this feature
- SMS or WhatsApp messages

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean exactly? | Once per calendar month of the ration date. 30 January, then 1 February is allowed. |
| What does a slip number look like? | SLIP-0001, SLIP-0002, and so on. |
| Does a refused try use a slip number? | No. Only rations actually given take a number. |
| If several checks fail, which message comes first? | Not registered, then not eligible, then already received this month, then not enough stock. |
| What if the date is missing or not written like 2026-12-14? | Refuse with a clear message; nothing changes. |

## 8. Change log
- v1 (2026-12-12): first version
