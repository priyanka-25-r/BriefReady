# Round 2 verification

Run npm test. The suite uses Node's test runner. Twenty synthetic inputs check quote containment, checklist provenance and the five-question limit. Four additional checks cover mixed certainty, exclusions and conflicts, API validation across the fixture set, and Vercel handler behavior including model extraction. Passing these tests does not establish general semantic accuracy.

| Check | Observed result |
|---|---|
| Bakery request | Page names retained. ASAP remains unresolved. No orphan “We need it” task. |
| Coffee shop logo | No software functionality question. |
| App with conflicting login instructions | App retained. Both login statements flagged for review. |
| Browser copy | Changing the draft changed the copied full export. |
| Narrow layout | Request form and checklist reviewed at 390 px in a browser frame. |
| Public endpoint | An unauthenticated request returned a March 10 date and $800 amount with mode wink. |

Browser observations refer to the initial interface. Model and API checks cover the updated release. No external user study was performed.

## Further checks

Test very long repeated quotes, multiple currencies, implicit deadlines, clipboard permission refusal and multiple unrelated projects. Ask reviewers to independently label expected decisions before measuring accuracy.

## Export checks

Two additional tests check grouped visual questions and budget prioritization, then edited text, checked items and multi-page generation.

## Current release

32 passing checks include the 24 above, two for grouped visual questions and export pagination, and six for informal wording, May dates, optional features, independent payment questions, duplicate conflict prompts and score precedence. Local Chromium runs at 1366, 390 (dark theme) and 320 CSS pixels covered Mixed signals, expanding risk details, jumping to Questions, editing the first question and draft, checking an item, checking the clipboard and downloading both formats.

## Clarification release

38 tests pass. Six additional checks cover updating the draft and score, retaining independent conflicts, preserving manual changes, rejecting placeholders, tailoring prompts and comparing shorthand amounts. In local Chromium at 1366, 390 and 320 px, the Mixed signals example changed from 44% to 56% after confirming the checkout decision. Clipboard and downloads were exercised after editing the result.

## Sharing and comparison release

43 passing checks. The five additions cover Unicode question links, malformed and unmatched replies, deferred scope, recurring charges and a simulated model with both genuine and fabricated quotes. No physical-device language model was evaluated. Chromium checks at 1366, 390 and 320 px used separate browser contexts for the reviewer and the client. Confirmed question selection, reply transfer, preview before confirmation, comparison, copying and downloads.
