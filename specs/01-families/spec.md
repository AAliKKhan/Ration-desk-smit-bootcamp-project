# Spec: Register a family and decide its status

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk keeps families on paper and WhatsApp, so the same CNIC can be registered twice and nobody can say who is eligible. Volunteers need one place to register a family and get a clear decision: eligible, review, or not eligible. A supervisor later checks the review cases.

## 2. User stories
- As a volunteer, I want to register a family with its details, so that the desk has one record for it.
- As a volunteer, I want to see the family's status at once, so that I know if it can get ration.
- As a supervisor, I want review families marked clearly, so that I can check them before ration is given.

## 3. Rules
- R1: Every family needs the name of the head of the family. Spaces at the ends are ignored; an empty name or one with only spaces is not accepted.
- R2: The CNIC must be exactly 5 digits, dash, 7 digits, dash, 1 digit, like 42101-1234567-1. Spaces or any other layout are not accepted.
- R3: The phone must be exactly 11 digits and start with 03, like 03001234567. Only digits are accepted: no spaces, no dashes, no letters.
- R4: The area must be exactly one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. The volunteer picks it from a list; no other spelling and no other area is accepted.
- R5: Family members must be a whole number from 1 to 20.
- R6: The monthly income of the whole family must be a whole number of rupees, at least Rs 10,000 (client answer). Below 10,000 is not accepted.
- R7: The same CNIC cannot be registered twice. The first registration stays exactly as it is, and the second is refused.
- R8: The desk decides by income per person: the income divided by the members, rounded to the nearest rupee (a half rounds up). Up to Rs 8,000 per person: eligible. More than Rs 8,000 and up to Rs 12,000: review. More than Rs 12,000: not eligible.
- R9: The full CNIC is never shown on the screen. It is shown like 42101-*******-1.
- R10: If anything is wrong, nothing is saved and a clear message in the simplest English says what to fix.
- R27: The volunteer can add a short note about the family when registering. It is not required, spaces at the ends are ignored, and it can be at most 80 characters after trimming. A longer note is refused with a clear message and the family is not saved.

## 4. Acceptance criteria
- R1-a: Given the name "Rashid Ali", when the family is registered, then it is saved and the name is "Rashid Ali".
- R1-b: Given the name "   Rashid Ali  ", when it is registered, then it is saved as "Rashid Ali" (spaces at the ends removed).
- R1-c: Given the name "   " (only spaces), when it is registered, then it is refused with a clear message and nothing is saved.
- R2-a: Given CNIC "42101-1234567-1", when it is registered, then it is accepted.
- R2-b: Given CNIC "4210-1234567-1" (4 digits first), when it is registered, then it is refused and nothing is saved.
- R2-c: Given CNIC "42101-123456-1" (6 digits middle), when it is registered, then it is refused and nothing is saved.
- R2-d: Given CNIC "42101-12345678-1" (8 digits middle), when it is registered, then it is refused and nothing is saved.
- R2-e: Given CNIC "42101 1234567 1" (spaces), when it is registered, then it is refused and nothing is saved.
- R2-f: Given CNIC "4210112345671" (no dashes), when it is registered, then it is refused and nothing is saved.
- R3-a: Given phone "03001234567", when it is registered, then it is accepted.
- R3-b: Given phone "0300123456" (10 digits), when it is registered, then it is refused and nothing is saved.
- R3-c: Given phone "030012345678" (12 digits), when it is registered, then it is refused and nothing is saved.
- R3-d: Given phone "04001234567" (does not start with 03), when it is registered, then it is refused and nothing is saved.
- R3-e: Given phone "0300-1234567" (a dash), when it is registered, then it is refused and nothing is saved.
- R4-a: Given area "Orangi", when it is registered, then it is accepted.
- R4-b: Given area "orangi" (wrong spelling), when it is registered, then it is refused and nothing is saved.
- R4-c: Given area "Gulshan" (not in the list), when it is registered, then it is refused and nothing is saved.
- R5-a: Given 1 member, when it is registered, then it is accepted.
- R5-b: Given 20 members, when it is registered, then it is accepted.
- R5-c: Given 0 members, when it is registered, then it is refused and nothing is saved.
- R5-d: Given 21 members, when it is registered, then it is refused and nothing is saved.
- R5-e: Given 2.5 members, when it is registered, then it is refused and nothing is saved.
- R6-a: Given income Rs 10,000, when it is registered, then it is accepted.
- R6-b: Given income Rs 9,999, when it is registered, then it is refused and nothing is saved.
- R6-c: Given income Rs 0, when it is registered, then it is refused and nothing is saved.
- R6-d: Given income Rs -5, when it is registered, then it is refused and nothing is saved.
- R6-e: Given income Rs 12,000.50, when it is registered, then it is refused and nothing is saved (not a whole number).
- R7-a: Given a family with CNIC "42101-1234567-1" is registered, when the same CNIC is registered again, then it is refused with a clear message, the first family is unchanged, and there is still one family with that CNIC.
- R8-a: Given 5 members and income Rs 40,000 (Rs 8,000 per person), when it is registered, then its status is "eligible".
- R8-b: Given 5 members and income Rs 40,001 (Rs 8,000.20 per person), when it is registered, then it rounds to Rs 8,000 and the status is "eligible".
- R8-c: Given 5 members and income Rs 40,004 (Rs 8,000.80 per person), when it is registered, then it rounds to Rs 8,001 and the status is "review".
- R8-d: Given 5 members and income Rs 60,000 (exactly Rs 12,000 per person), when it is registered, then its status is "review".
- R8-e: Given 5 members and income Rs 60,003 (Rs 12,000.60 per person), when it is registered, then it rounds to Rs 12,001 and the status is "not eligible".
- R8-f: Given 2 members and income Rs 16,000 (Rs 8,000 per person), when it is registered, then its status is "eligible".
- R8-g: Given 2 members and income Rs 16,001 (Rs 8,000.50 per person), when it is registered, then the half rounds up to Rs 8,001 and the status is "review".
- R9-a: Given CNIC "42101-1234567-1", when it is shown, then it appears as "42101-*******-1".
- R9-b: Given a registered family, when the family list is shown, then its CNIC appears masked and the full CNIC never appears.
- R10-a: Given a phone "0300123456" (10 digits) and an area "Gulshan", when the family is registered, then it is refused with one clear message in simple English, nothing is saved, and the family list does not change.
- R27-a: Given a note of exactly 80 characters, when the family is registered, then it is accepted and the saved note has 80 characters.
- R27-b: Given a note of 81 characters, when the family is registered, then it is refused with a clear message about the 80-character limit and nothing is saved.
- R27-c: Given a note of 79 characters with spaces at the ends, when the family is registered, then it is accepted and the saved note is the 79 characters without the spaces.
- R27-d: Given no note at all, when the family is registered, then it is accepted and the saved note stays empty.

## 5. Edge cases
- Income Rs 9,999 is refused, Rs 10,000 is accepted, Rs 10,001 is accepted.
- Rounding exactly at a half: 16,001 divided by 2 is 8,000.50, which rounds up to 8,001 and gives "review".
- A CNIC written with spaces or without dashes is refused; the format is strict.
- A phone written with a dash, a space or a letter is refused; only 11 digits starting with 03.
- A name with spaces at the ends is trimmed before saving; a name of only spaces is refused.
- A failed registration saves nothing, so a later correct registration with the same CNIC works normally.
- Wrong answers do not overwrite a family that is already registered.
- A note is counted after trimming: 80 characters are accepted, 81 are refused.
- An empty or missing note is fine; a refused note refuses the whole registration, so the family is not saved either.

## 6. Not included
- Editing or deleting a family
- A supervisor approving a review family (later feature)
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How is income per person compared when it has decimals? | Round to the nearest whole rupee; a half rounds up. |
| Is there a minimum income? | Yes, Rs 10,000 per month. Below that is refused. |
| Should a name of only spaces be accepted? | No. Remove spaces at the ends and refuse an empty name. |
| Can the CNIC or phone be written with spaces or dashes? | No. The CNIC is strict 5-7-1 with dashes; the phone is digits only. |
| Which areas are allowed? | Only the 5 from the brief, exact spelling, picked from a list. |
| What if the same CNIC comes twice? | Refuse the second one and keep the first record unchanged. |
| Are review and not-eligible families saved? | Yes, all three statuses are saved and listed. |
| How should error messages read? | The simplest possible English. |
| Are 2.5 members or Rs 12,000.50 accepted? | No, whole numbers only. |

## 8. Change log
- v1 (2026-12-12): first version
- v2 (2026-12-13): Change 1, registration note
