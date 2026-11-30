# HomeSweet: checking listings and landlords (design)

**Course:** FECO301 · **Date:** 30 November 2026 · **Status:** draft for team review

```mermaid
flowchart TD
  A[Landlord publishes a listing] --> B[Shown as Not checked yet]
  B --> C[Admin reviews the landlord's ID request]
  C --> D[Admin checks documents or visits the room]
  D --> E[Admin records the result in Listing checks]
  E --> F[Trust Score updates on the listing]
  F --> G[Students see what was confirmed]
  G --> H{Student reports a problem?}
  H -- Yes --> I[Report appears in Listing checks]
  I --> D
```

| Step | Who | Where in the app |
|---|---|---|
| Publish a listing | Landlord | Landlord panel, Create Listing |
| Review identity | Admin | Admin console, Verifications |
| Check documents or visit | Admin | Outside the app |
| Record the result | Admin | Admin console, Listing checks |
| Show the score | Automatic | Listing cards and listing page |
| Report a problem | Signed-in student | Listing page, Report this listing |

- Only an administrator can record a check. This is enforced once the new security rules are switched on.
- Points are explained in `07_TRUST_SCORE_SPEC.md`.
- Identity checks use test data only (`09_ID_CHECK_DESIGN.md`).
