/**
 * Sample data switch.
 *
 * HomeSweet still contains made-up leases, notifications, conversations and past rentals that were
 * built for demos and usability tests. They must not appear to real accounts, because they look like
 * real records (see docs/legal/02_LEASE_AGREEMENT_REVIEW.md, section 2).
 *
 *   VUE_APP_DEMO_DATA=off (default) - real accounts see only real data and empty states.
 *   VUE_APP_DEMO_DATA=on            - show the sample data (local demos, usability test builds).
 *
 * Sample listings in src/store.js are a separate decision and are not controlled by this switch.
 */
export const DEMO_DATA = String(process.env.VUE_APP_DEMO_DATA || 'off').trim().toLowerCase() === 'on'
