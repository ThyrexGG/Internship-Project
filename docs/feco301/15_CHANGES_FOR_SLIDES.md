# What we changed, 6 December 2026 (for the slides)

**Status:** built and tested on a computer. **Not yet live** on homesweet.site, and the Cloud Functions are **not deployed**.
Numbers come from the test runs in this repository. No user test has used these changes yet.

## In one line each

**Trust and honesty**
1. Removed invented data and claims: fake ID-check values, "98.5% match", "free cancellation", "tenant guarantee", fake reviews, ratings, people, chats and dashboard totals. Sample content now appears only in demo mode and is labelled.
2. Listings show only what the landlord says: description, deposit, electricity, water and other fees. Missing costs say "Not provided by landlord", and the total counts only known costs.
3. New listings get a real map position (address search, current location or a pin), not a random one.
4. ID check: nothing is made up; a missing value is saved as empty. A face-check "pass" is recorded only when the head turns were detected. Older records are marked "not reliable".
5. Admin console shows real records (members, listings, payments, agreements) and "No image stored" instead of sample pictures.

**Fixes from the survey (22 responses)**
6. Privacy Policy "Back" now works. A "Show room list" button on the full-screen map. A map button on phones.
7. Face check uses a detector 7 times faster on our test computer, shows guidance, and sends the request to manual review after 45 seconds.
8. Removed the Apple and Facebook buttons that did nothing. The home tab bar no longer hides on computers.

**Things that were broken and now work**
9. Landlords can accept or decline real applications; students see the answer.
10. Search shows published listings when opened directly, and no longer hides cheap rooms.
11. The community feed: posting, personal likes and comments.
12. Chat: no invented greeting, photos are resized so they send, failed sends say so.
13. Email accounts carry their name, so applications no longer say "Resident Applicant".

**Privacy and security**
14. Email, phone, date of birth, gender and relationship status are in a private document, not on the public profile.
15. Tighter rules: uploads only in your own folder, applications can only be withdrawn (student) or decided (landlord), notifications must be signed by the sender, chats are two people.
16. ID details are erased 30 days after a decision: admin button and banner now; automatic daily job written (not deployed).
17. 15 automated rule tests (run on the emulator).

**New features**
18. Khmer and English on login, search, property and application pages. The Khmer is **computer-written and not yet checked**; a note says so and a review sheet lists every text.
19. Roommate matching by sleep, tidiness, smoking, noise and study time. Only students who join appear; only those five answers and a first name are stored; chat opens only after both agree. Gender, relationship status and nationality are never used. Removed both from the roommate application form.
20. 360° photos: a loading message, and a lighter copy for slow connections. On a throttled slow 4G test a 2 MB photo took 9.8 s before and 1.9 s after; fast 4G about 2.6 s.
21. Email and push alerts (Cloud Functions) and an Alerts page in Settings. Written and tested on the emulator; needs the Blaze plan, a budget alert and secrets before use.
22. Landlord panel from real records: own listings only, real dashboard, profile saving, working security page.

**Documents**
23. Anti-scam policy page (linked from the Terms and the footer), and short guides for tenants, landlords and admins.
24. Payment research: ABA PayWay sandbox recommended; Stripe ruled out; what accounts we would need. No payment code.
25. Updated project state, advice note and findings. The findings files were checked and contain no names or contact details.

## Numbers
- 31 commits on two branches, 88 files changed.
- Automated tests: 18 earlier, now **75** (51 unit, 15 security-rule, 6 + 3 for the Cloud Functions).
- About 150 browser checks of sign-up, publishing, applying, accepting, ID check, admin, chat, feed, friends, roommates, alerts, 360° and every page at phone and computer width, run on a local copy of Firebase (nothing touched the real database).

## Be careful when saying "done"
- **Not live:** needs a push to `main` and a rules deploy.
- **Not tested:** a real phone camera, Google sign-in, real emails and push, the live database, 360° on real storage, and any real user.
- **Not built:** real payments, Khmer on the other pages, tenant reviews.
