# Architecture and implementation

## Request path

React form (app.jsx) → POST /api/analyze → model.js → engine.js → JSON → editable React review.

The browser sends a JSON object with a text field. The Vercel handler accepts POST only, checks declared size and rejects empty, punctuation-only or over-limit input. A valid response includes confirmed, unclear, missing, checklist, questions, brief, entities and mode. HTTP 400 indicates invalid input, 405 a wrong method, and 413 an oversized declared body.

    curl -X POST https://briefready-codex.vercel.app/api/analyze -H 'Content-Type: application/json' -d '{"text":"Build a modern site by March 10. Budget $800."}'

## Interpretation

1. The server initializes wink-nlp 2.4.0 and wink-eng-lite-web-model 1.8.1 on demand. It retains recognized date, time, duration, money and percentage strings present in the original. Date and money cues help classify clauses.
2. The rule engine splits common clause patterns and treats tentative language and some contradictory values as unresolved. It checks that each quote is an exact substring. Repeated matches highlight the first occurrence.
3. A field checklist detects gaps. Missing fields carry no invented quotation. The engine ranks and deduplicates client questions and returns up to five. Only a subset of confirmed scope and functionality items becomes checklist entries.
4. The reviewer edits three separate outputs while the evidence remains unchanged. Copying or downloading uses the current edits. Manual edits do not update the evidence panel or automatically rewrite other sections.

## Failure handling and data

The server falls back to the rules if the model fails. After an API error or eight-second timeout, the browser runs the shared rules itself. This fallback still needs the initial page assets. The interface identifies the analysis mode.

No request database, raw-text application logging or embedded credentials. History retains up to 12 reviews in browser session storage when available. The API returns Cache-Control: no-store. Hosting infrastructure may process request metadata. Redact personal and commercially sensitive data. Public access has no application-level rate limiter.

## Tooling

React and React DOM 18.3.1, lucide-react 0.468.0, Inter and Manrope via Fontsource, esbuild 0.28.2, Node.js and Vercel Functions. The lockfile records transitive versions. The Round 1 FastAPI/Pydantic proposal changed to JavaScript so the client fallback and server share one implementation. The packaged NLP model avoids per-request provider credentials. No Python runtime is needed.

## Export

export.js maps current edits, checklist states and the original request to report sections. pdf.js uses jsPDF and the DejaVu Sans font in the browser. The build distributes the font license at /font-license.txt. Text export needs no extra request.

## Review summary

insights.js groups findings by exact label. The numerator counts labels with confirmed evidence only. The denominator counts all distinct labels, including the generic conflict category when present. The rounded percentage describes this source review only. Multiple issues with one label count once, and the list of labels can change across requests. Client confirmations change the underlying findings and trigger recalculation. This heuristic does not estimate accuracy or delivery probability. The status bars count individual findings. Risk prompts use the open labels plus tentative wording. Editing the draft does not modify this evidence. The first-question shortcut follows the current editable list.

## Client clarification

The server ranks prompts and returns up to five active questions plus metadata for queued follow-ups. Each open finding refers to the original generated prompt. A reviewer can rephrase a question while retaining its topic. Use a new question to change topics. replies.js records the client decision locally, retires the linked findings, appends any approved checklist entry and promotes a queued prompt. The original text stays unchanged. PDF and TXT include the decision log. Replies are assertions from the reviewer. The placeholder filter does not verify their accuracy. Manual draft changes take precedence, so check edited lines for stale wording before sharing.

## Question exchange and optional suggestions

collaboration.js serializes selected questions in the URL fragment. The client page renders validated strings as text. Imported replies must match an open question exactly and remain unapproved until a reviewer confirms them. This exchange does not authenticate respondents. Initial brief and score snapshots support comparison. Deferred work and recurring charges receive separate handling in engine.js. If the browser exposes the Prompt API, a reviewer can request a second opinion from a ready local model. Only a question accompanied by a literal source substring is offered, and it requires manual acceptance. No hosted LLM calls or model downloads are initiated.
