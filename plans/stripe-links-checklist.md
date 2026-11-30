# Stripe Payment Links checklist (pricing tiers + balance links)

Written 2026-11-30. Launch buy links (£74 / £112 / £187) already exist and stay as they are.

## Part A: add prices to your EXISTING products (3 products)

You already have a product for each plan (the one each launch link uses). Don't make new products for these.

For each one: Stripe → Product catalogue → click the product → Pricing → **+ Add another price** → type the amount → **One-off** → Save.

| Existing product | Price already there | Add these 2 prices |
|---|---|---|
| Starter | £74 | £99 and £199 |
| Growth | £112 | £149.50 and £299.50 |
| Full System | £187 | £249.50 and £499.50 |

## Part B: make 2 NEW products for the balance

Stripe → Product catalogue → **+ Add product**. One-off prices.

| New product name | Prices (add all 3) |
|---|---|
| Growth website – balance | £112, £149.50, £299.50 |
| Full System website – balance | £187, £249.50, £499.50 |

## Part C: 6 buy links

Stripe → Payment Links → **+ New**. Pick the product and the price from the table.

| Link name | Product · price | Limit | After payment, redirect to |
|---|---|---|---|
| Starter · clients 6–10 | Starter · £99 | 5 | `https://aafiyahdigital.com/start?plan=starter&price=99` |
| Growth deposit · clients 6–10 | Growth · £149.50 | 5 | `https://aafiyahdigital.com/start?plan=growth&price=299` |
| Full System deposit · clients 6–10 | Full System · £249.50 | 5 | `https://aafiyahdigital.com/start?plan=full-system&price=499` |
| Starter · full price | Starter · £199 | none | `https://aafiyahdigital.com/start?plan=starter&price=199` |
| Growth deposit · full price | Growth · £299.50 | none | `https://aafiyahdigital.com/start?plan=growth&price=599` |
| Full System deposit · full price | Full System · £499.50 | none | `https://aafiyahdigital.com/start?plan=full-system&price=999` |

Settings on every buy link:
- [ ] Limit the number of payments: 5 (clients 6–10 links only)
- [ ] After the limit is reached, message (6–10 links only): `These places have gone. Refresh aafiyahdigital.com to see the next price.`
- [ ] After payment: Don't show confirmation page → redirect from the table
- [ ] Collect customer name, business name (optional), phone number
- [ ] Require customers to accept your terms of service: on
- [ ] Button text: Pay (Starter), Book (Growth, Full System)
- [ ] Custom text, Starter: `After paying you'll go straight to a short questionnaire about your practice. Your build starts when we receive it.`
- [ ] Custom text, Growth and Full System: `This is a 50% deposit. You pay the other 50% when you approve your finished website. After paying you'll go straight to a short questionnaire. Your build starts when we receive it.`
- [ ] Promotion codes: off (unless you use discount codes)

## Part D: 6 balance links

| Link name | Product · price |
|---|---|
| Growth balance · launch | Growth website – balance · £112 |
| Full System balance · launch | Full System website – balance · £187 |
| Growth balance · clients 6–10 | Growth website – balance · £149.50 |
| Full System balance · clients 6–10 | Full System website – balance · £249.50 |
| Growth balance · full price | Growth website – balance · £299.50 |
| Full System balance · full price | Full System website – balance · £499.50 |

Settings on every balance link:
- [ ] No limit
- [ ] After payment: Don't show confirmation page → `https://aafiyahdigital.com/approve?paid=1`
- [ ] Collect customer name only (email is filled in for them)
- [ ] Require customers to accept your terms of service: on
- [ ] Button text: Pay
- [ ] Custom text: `Final 50% for your approved website. We'll put your site live within 2 working days.`
- Never put balance links on the website or send them to anyone. Clients reach them only from their approval page.

## Part E (optional): your 3 launch buy links

- [ ] After the limit is reached, use the same message as the 6–10 links.

## Part F: send to Claude

Paste the 12 links (they're public, safe to paste; never paste anything starting `sk_`, `rk_` or `whsec_`):

```
Starter 6-10:
Growth deposit 6-10:
Full System deposit 6-10:
Starter full:
Growth deposit full:
Full System deposit full:
Growth balance launch:
Full System balance launch:
Growth balance 6-10:
Full System balance 6-10:
Growth balance full:
Full System balance full:
```

Plus: how many launch sales each plan has had so far (Starter / Growth / Full System).

Claude then builds the auto-switch (launch → 6–10 → full price) and sets the balance links so admin picks the right one.
