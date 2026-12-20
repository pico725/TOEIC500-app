TOEIC 1,000 Words — Updated vocabulary edition

Included files:
- index.html
- sw.js
- manifest.webmanifest
- icon-192.png
- icon-512.png

Vocabulary dataset:
- 1,000 words from the quality-test workbook, in the workbook's No.1–1000 order.
- Meaning, learner katakana, American-English IPA, original English example, Japanese translation, and level.
- Levels: 基礎400 / 頻出300 / 必須200 / 発展100.

App functions retained:
- Home and learning progress
- Searchable vocabulary list and level filters
- Four-choice quizzes (English-to-Japanese / Japanese-to-English)
- 10/20/50-question settings
- Known-word tracking, wrong-answer history, and review
- Local browser storage

Progress migration:
- The existing localStorage key toeic1000_rebuilt is retained.
- On first launch after update, old index-based known/wrong entries are matched by English headword to the new list.
- Only matching words can be carried over; words absent from the new list cannot be mapped. Score and answered totals are retained.
- Progress remains local to the same browser/device and is not cloud-synced.

Deploy:
1. Extract this ZIP.
2. Replace the five app files in the existing GitHub Pages repository root.
3. Commit/push to the main branch with /(root) as the Pages source.
4. Open the same Pages URL in Safari and refresh. If an older cached screen remains, close the app/browser tab and reopen the URL after the service-worker update.
5. Do not clear Safari website data if you want to preserve local learning progress.

Notes:
- This is a PWA, not a native App Store app.
- Katakana is an approximate learning aid; IPA is shown as a pronunciation reference.
- The list is an independently selected study list, not an official ETS list or frequency ranking.
- Quality-test workbook fixes are reflected in the app. This does not mean every pronunciation or katakana entry has undergone native-speaker audio review.
