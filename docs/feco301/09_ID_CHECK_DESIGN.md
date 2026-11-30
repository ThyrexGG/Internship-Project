# HomeSweet: safe ID checks (design)

**Course:** FECO301 · **Date:** 30 November 2026 · **Status:** draft for team review
**Scope:** design only. The course uses **made-up test data**. Real ("live") checks stay off.

## Today (test mode)

```mermaid
flowchart LR
  A[Consent screen] --> B[Choose demo ID photo]
  B --> C[Face check in the browser]
  C --> D[Verification request saved]
  D --> E[Admin approves or rejects]
```

- The ID photo stays on the user's device. It is not uploaded or saved.
- The ID number is the fixed demo number or empty.
- Weakness: the face and liveness checks run in the browser, so a skilled user can fake the result. An admin cannot see the ID photo.

## Proposed design for real use (not built)

```mermaid
flowchart TD
  A[User reads and accepts the consent text] --> B{18 or over?}
  B -- No --> X[Stop. Nothing saved]
  B -- Yes --> C[Upload ID to private storage]
  C --> D[Server checks the file and reads the number]
  D --> E[Reviewer compares ID and selfie]
  E -- Approve --> F[Account marked verified]
  E -- Reject --> G[User told why and may retry]
  F --> H[Delete ID images and number within 30 days]
  G --> H
```

## Rules
| Rule | Detail |
|---|---|
| Who can see ID data | The user and named reviewers. Never landlords or other tenants |
| Where files live | Private storage folder per user, never public |
| Who decides | A person, not the browser. A missing check result counts as "not passed" |
| How long | Deleted within 30 days of the decision |
| Record kept | Result, reviewer, date, consent version. No ID image |

## Consent wording
> I agree that HomeSweet uses my ID document and a selfie to confirm who I am. Only HomeSweet reviewers can see them. They are deleted within 30 days of the decision. I can say no and keep using HomeSweet, and I can withdraw this consent.

## What must exist before real checks
Server-side checks, private upload with a reviewer screen, automatic deletion, a lawyer's review and the client's written agreement. See blockers B4 to B9 in `../legal/01_DATA_PROTECTION_POLICY.md`. Server functions need a paid Firebase plan, so this is **likely out of scope for the course**.
