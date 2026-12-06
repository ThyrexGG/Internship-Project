// Writes docs/feco301/14_KHMER_REVIEW.md: every Khmer text next to its English, for a Khmer speaker to check.
// Run: node scripts/khmer-review.js
const fs = require('fs')
const en = JSON.parse(fs.readFileSync('src/locales/en.json', 'utf8'))
const km = JSON.parse(fs.readFileSync('src/locales/km.json', 'utf8'))
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? flat(v, p + k + '.') : [[p + k, v]])
const kmMap = Object.fromEntries(flat(km))
const rows = flat(en).map(([key, text]) => `| \`${key}\` | ${String(text).replace(/\|/g, '\|')} | ${String(kmMap[key]).replace(/\|/g, '\|')} | [ ] |`)
const out = `# Khmer text to check

**Status:** the Khmer below was **written by a computer (Claude)**. A Khmer speaker has **not** checked it.
The website says this to anyone who switches to Khmer. Remove that note (\`common.khmerNote\`) only after this table is checked.

How to check: read each row. Tick the box when the Khmer is right. If it is wrong, write the better Khmer in the last column and tell the developer, who updates \`src/locales/km.json\`.
Words in { } (like {n} or {name}) are filled in by the website. They must stay.

**Checked by:** ______________  **Date:** ______________

**Not yet translated:** the Trust Score box, the filter slider and map pop-ups, chat, settings, the landlord and admin screens, and error messages from Firebase.

| Key | English | Khmer (computer-written) | Right? |
|---|---|---|---|
${rows.join('\n')}
`
fs.writeFileSync('docs/feco301/14_KHMER_REVIEW.md', out)
console.log(rows.length, 'rows written')
