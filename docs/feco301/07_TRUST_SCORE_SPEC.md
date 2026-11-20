# HomeSweet — Trust Score (one page)
**Course:** FECO301 · **Status:** draft v1, built in code · **Date:** 20 November 2026
**Code:** `src/services/trustScore.js` · **Tests:** `npm test` · **Admin tool:** Admin console → *Listing checks*

## What it is
One number from 0 to 100 on every listing. It answers one question: **"How much has HomeSweet been able to confirm about this listing and its landlord?"**

It is **not** a review of the room and **not** a guarantee. One score only (the charter says one score, not two). The old "match %" and the fixed "4.9 stars" were removed because nothing behind them was real.

## How the 100 points are made
| Points | Signal | Who decides |
|---|---|---|
| 35 | Landlord identity confirmed by HomeSweet | **Admin only** (after reviewing the ID in Verifications) |
| 35 | Listing checked by HomeSweet (documents and/or a visit) | **Admin only** |
| 10 | 3 or more real photos uploaded by the landlord (1–2 photos = 5). Stock pictures do not count | Automatic |
| 10 | Description of at least 100 characters | Automatic |
| 5 | Rent, location and size given | Automatic |
| 5 | Landlord name plus a phone or social contact | Automatic |

**Why it can't be gamed:** 70 of 100 points come from a `verification` record that only an administrator can write (enforced in `firestore.rules`). A landlord who fills in everything perfectly reaches **30** and is shown as "Not checked yet". The score is calculated each time it is shown and is never stored, so it cannot be edited.

## What people see
| Score | Label | Look |
|---|---|---|
| 80–100 | High trust | Green, tick-shield icon |
| 50–79 | Partly checked | Amber, dash-shield icon |
| 0–49 | Not checked yet | Grey, warning-shield icon |
| Sample listings | Sample listing | Blue, labelled as made-up |

Icons differ by level so the meaning does not rely on colour. Listing cards show a small chip; the listing page shows the full breakdown and the warning *"not a guarantee, always view in person"*.

## How a listing earns a high score (the process)
1. Landlord signs up, verifies their identity (existing flow). Admin reviews it.
2. Landlord publishes a listing with real photos, description, rent, contact.
3. Admin opens **Listing checks**, reviews the evidence (title or authority to let, and/or a visit), and records *landlord confirmed* and *listing checked* with the method and a private note.
4. The score and label update everywhere straight away.

## What changed on the listing pages (false claims removed)
Every listing used to show a fixed "HomeSweet Verified" badge, "4.9 (128 reviews)", "Outstanding Living Experience, based on 128 verified tenant evaluations", made-up "Recent Tenants" and reviews, "Verified Landlord · 100% response rate", and one shared hotline and Telegram handle. Now these appear **only on labelled sample listings**. Real listings show the landlord's own contact details and "Identity not yet verified by HomeSweet" until an admin confirms it.

## Limits and open decisions (team to decide)
- **Admin workload:** every high score needs an admin check. With few landlords this is fine; it does not scale.
- **No reviews yet:** there is no real tenant-review system, so reviews carry no points. If one is built, take points from the 35 + 35 rather than adding a second score.
- **Weights are a first guess.** Test them with the landlord interviews (does "checked" make students trust a listing?). Change `TRUST_WEIGHTS` in one place.
- **Location is not verified.** Listings created in the app get approximate map coordinates, so the score does not claim the pin is exact.
- **Photos are not checked for being the real room.** A visit or document check by an admin covers this.
- **Needs the new rules deployed** before admins can save checks, and before landlords are stopped from writing `verification` themselves.

## Tested
`tests/trustScore.test.js` checks: weights sum to 100; a perfect-but-unchecked listing scores exactly 30; fake `verified`/`trustScore` fields written by a landlord change nothing; an admin-checked listing scores 100; stock photos earn nothing; sample listings are labelled; empty input does not break.
