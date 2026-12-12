# Spec: Keep stock and warn when it runs low

- Feature: 02 Stock
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Stock runs out without warning today, so some families leave empty-handed. Volunteers need one place to add the stock that arrives, see how much of each item is left, and get a clear warning before an item is finished. The stock also feeds the ration packages later.

## 2. User stories
- As a volunteer, I want to add the stock that arrives for each item, so that the desk knows how much we have.
- As a volunteer, I want to see the current amount and unit of every item, so that I can answer families at the desk.
- As a volunteer, I want a clear warning that names every item that is running low, so that we order more in time.
- As a volunteer, I want to see both package sizes and their amounts, so that I know what a family will receive.

## 3. Rules
- R11: The desk keeps exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). The stock of every item starts at 0.
- R12: When stock arrives, the volunteer picks one of the 5 items and adds a whole number of units above 0 (1, 2, 3, ...). The amount is added on top of the current stock. An item that is not one of the 5 is refused.
- R13: A family gets a package based on its size:
  - Small, for 1 to 4 members: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
  - Large, for 5 or more members (up to 20): flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
  The stock screen shows both packages with their amounts, so the volunteer can see them.
- R14: An item is "running low" when its stock is 20 units or less (client answer: exactly 20 counts as low). The screen warns in clear words and names every item that is running low, in the fixed order: flour, rice, sugar, oil, daal. When an item's stock goes above 20, it leaves the warning.
- R15: Stock can never go below 0. An action that would break a rule changes nothing: the stock stays exactly as it was.

## 4. Acceptance criteria
- R11-a: Given a new desk, when the stock is read, then every item is 0 (flour 0, rice 0, sugar 0, oil 0, daal 0).
- R11-b: Given a new desk, when rice 50 is added, then rice is 50 and the other four items are still 0.
- R12-a: Given a new desk, when rice 50 is added, then it is accepted and the stock shows rice 50.
- R12-b: Given a new desk, when rice 0 is added, then it is refused with a clear message and rice is still 0 (just below the smallest allowed amount).
- R12-c: Given a new desk, when rice -5 is added, then it is refused with a clear message and the stock is still all 0.
- R12-d: Given a new desk, when rice 2.5 is added, then it is refused with a clear message and rice is still 0 (not a whole number).
- R12-e: Given a new desk, when rice 1 is added, then it is accepted (the smallest allowed amount).
- R12-f: Given a new desk, when wheat 10 is added, then it is refused with a clear message and the stock is still all 0 (not one of the 5 items).
- R12-g: Given rice 10, when rice 5 is added, then rice is 15 (the new amount is added on top).
- R13-a: Given the stock screen, when it is opened, then the Small package is shown with flour 10, rice 5, sugar 2, oil 2 and daal 2, with their units.
- R13-b: Given the stock screen, when it is opened, then the Large package is shown with flour 20, rice 10, sugar 4, oil 4 and daal 4, with their units.
- R14-a: Given a new desk (every item 0), when the low items are read, then all 5 items are low, in the order flour, rice, sugar, oil, daal.
- R14-b: Given flour 20 and every other item 21, when the low items are read, then only flour is low (exactly at the level counts as low).
- R14-c: Given flour 19 and every other item 21, when the low items are read, then only flour is low (just below the level).
- R14-d: Given every item 21, when the low items are read, then none is low (just above the level).
- R14-e: Given flour 20 and every other item 21, when flour 1 is added, then flour is 21 and is no longer low (the warning hides).
- R14-f: Given flour 10, oil 0 and every other item 21, when the low items are read, then the low items are flour and oil, in that order (every low item is named).
- R15-a: Given flour 3, when flour -5 is refused, then flour is still 3 and the stock is never below 0.

R13-a and R13-b are checked by hand on the screen in this feature. The same package amounts are checked by machine in Feature 3, when a package is actually given out.

## 5. Edge cases
- On a new desk every item is 0, so the warning names all 5 items at the start. That is correct: we really have nothing.
- Exactly 20 is low; 21 is not; 19 is low.
- Adding 0, a minus amount or a decimal is refused and changes nothing.
- An item with a different spelling (wheat, Flour, RICE) is not in the list and is refused.
- Refused stock changes nothing, so a later correct add works normally.
- If saved data has no stock (data saved before this feature), every item starts at 0.
- There is no upper limit for adding stock; a very large whole number is accepted.

## 6. Not included
- Taking stock out by hand (stock only goes down when a ration is given, in a later feature)
- Editing or deleting stock
- A different low level for each item
- Expiry dates, batches or suppliers

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item "running low"? | When its stock is 20 or less. Exactly 20 shows the warning. The same level for all 5 items. |
| Which unit does each item use? | Flour, rice, sugar and daal in kg; oil in litres. |

## 8. Change log
- v1 (2026-12-12): first version
