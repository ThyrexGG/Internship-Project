# HomeSweet: real payments, what we would need

**Course:** FECO301 · **Written:** 6 December 2026 · **Status:** research only. No payment code is written.
**Not Stripe.** Stripe's list of supported countries does not include Cambodia, so it cannot pay out to a Cambodian business.
The payment page stays a **demonstration** ("no money is taken") until the team decides otherwise.

Facts below come from public pages found on 6 December 2026. Anything marked **(check)** is not confirmed by an official source and must be asked of the bank.

## The two realistic routes

| | ABA PayWay (KHQR) | NBC Bakong Open API |
|---|---|---|
| What it is | ABA Bank's payment gateway. Its "ABA QR API" makes KHQR codes any Cambodian bank app can pay | The National Bank of Cambodia's own API for checking Bakong / KHQR payments |
| Test access | **Sandbox merchant ID and API key**, sent by email after a form on the PayWay developer site | A developer account on the NBC Bakong API site. A test server (`sit-api-bakong…`) exists (from a third-party package, check) |
| Real money | Needs an **ABA merchant account**. Contact ABA's merchant team (`paywaysales@ababank.com`). ABA must also whitelist our server address (check) | Needs a Bakong merchant / bank account. Tokens may expire and need renewing about every 90 days (third-party report, check) |
| Fees | Not published. Ask ABA | Ask the bank behind the account |
| Fit for us | Best for a course demo: self-service sandbox, ready-made QR API | Good for checking that a payment arrived; usually used with a bank |

**Recommendation:** use the **ABA PayWay sandbox**. It is the only route where we can try a full test payment without a company or bank approval.

## What we would need before writing code

1. **Accounts and credentials**
   - A PayWay *sandbox* account: merchant ID and API key (free, by email).
   - For real money later: a registered business in Cambodia and an ABA business account (check), plus ABA's approval and a settings change by their team.
2. **A place for secrets.** The API key must never be in the website code (every `VUE_APP_*` value is public). It would live in Firebase Cloud Functions secrets. That needs the **Blaze (pay-as-you-go) plan**; ask the team before switching it on, and set budget alerts.
3. **A server step.** The browser asks our function for a payment. The function signs the request with the key, gets the QR code from ABA, and later confirms the result. The website only shows the QR and waits.
4. **A rule for what the money is.** Rent and deposits are the landlord's money. If HomeSweet holds a deposit, that may count as an escrow or payment service that needs a licence **(check, unconfirmed: Prakas on payment services / escrow)**. Until that is answered, the safe plan is: the QR pays the landlord directly, and HomeSweet never holds money.

## Questions to send ABA (or ask a lecturer)

- Can a student project use a sandbox only, with no company? (Expected: yes.)
- To go live, do we need a registered company, a business bank account, and a contract?
- Which fees apply, and when is money paid out?
- Can the money go straight to each landlord, or only to one HomeSweet account?
- Does holding a deposit for a landlord need a licence from the National Bank of Cambodia?

## Plan if the team says yes (not started)

1. Sandbox only. Secrets in Functions. A test payment end to end, with the QR code and a "paid" check.
2. Keep the banner "Demonstration only" until the team removes it on purpose.
3. A test list (wrong amount, payment twice, expired QR) before anything else.

## Sources

- ABA PayWay developer site: https://developer.payway.com.kh/ ("ABA QR API", "KHQR Guideline", sandbox registration)
- NBC Bakong Open API (public documentation and registration): https://api-bakong.nbc.gov.kh/document
- ABA merchant sales contact (from ABA's developer documentation): paywaysales@ababank.com
- Merchant requirements for live use are **not** published by ABA; the points marked (check) come from forum posts and third-party packages.
