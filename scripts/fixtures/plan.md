# Decide whether to expedite a delivery

**Stock Check** helps a store buyer spot a shortage before the next delivery.

## Purpose and scope

Each morning, the buyer decides whether to ask a supplier for an earlier delivery of one item. Today the buyer rounds days of stock on a paper list and can miss a small shortage. This check assumes steady sales and no other deliveries. It leaves order quantities and supplier contact to the buyer.

## Starting information

Enter units on hand from the morning count, expected sales in units per day from the buyer’s estimate and full selling days before delivery from the supplier’s schedule. Use whole numbers of zero or more. The app supplies no values.

## What happens

The buyer enters all three values. Show the units needed before delivery by multiplying daily sales by full selling days. Compare that number directly with stock on hand. If stock is lower, show “Expedite” and the number of units short. Otherwise show “Wait” and zero units short. With zero sales or delivery before the next selling day, nothing is needed.

Recalculate when an entry changes. If a value is missing, negative or fractional, clear the result and identify the entry to correct. Show the new result once all entries are valid.

## How to tell it works

Enter 40 units, 10 units per day and 6 days. The buyer needs 10 × 6 = 60 units. With 60 − 40 = 20 units short, the buyer should see “Expedite” and request an earlier delivery.

Change only stock to 60. Expect “Wait” and zero short. Reduce stock to 59. Expect “Expedite” and one unit short. A tool that rounds 5.9 days to six before comparing would incorrectly say “Wait.”

Change daily sales to zero. Expect zero needed, zero short and “Wait.” Clear sales, then try −1 and 1.5. Each time expect a correction request for sales and no decision. Restore 10 to see the one-unit shortage again. Set days to zero to see zero needed, zero short and “Wait.”

## Decisions and approval

On 2026-11-12 Alice chose to count the last full selling day because the truck arrives after the store closes. Even one unmet sale warrants a call. Approval covers only what the app does.

Approved by Alice on 2026-11-12
