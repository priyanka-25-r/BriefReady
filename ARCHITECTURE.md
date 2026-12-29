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

insights.js groups findings by exact label. The numerator counts labels with confirmed evidence only. The denominator counts all distinct labels, including the generic conflict category when present. The rounded percentage describes this source review only. Multiple issues with one label count once, and the list of labels can change across requests. This heuristic does not estimate accuracy or delivery probability. The status bars count individual findings. Risk prompts use the open labels plus tentative wording. Editing the draft does not modify this evidence. The first-question shortcut follows the current editable list.
