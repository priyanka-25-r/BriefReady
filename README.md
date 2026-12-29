# BriefReady

[Open the app](https://briefready-codex.vercel.app/) · [Round 2 report](./Codex_BriefReady_Round2.pdf) · [Architecture](./ARCHITECTURE.md) · [Tests](./TESTING.md)

Team Codex • HackTheFuture • Round 2

BriefReady reviews an English client request before a freelancer estimates the work. The draft keeps unresolved decisions visible. Click any quoted finding to locate the corresponding text in the request.

## Try it in a minute

1. Choose **Mixed signals**, **Website**, **Mobile app** or **Brand design**, or paste up to 5,000 characters. Remove confidential details first.
2. Select **Analyze request**. Compare Confirmed, Unclear and Missing with the original.
3. Edit the draft, checklist and questions independently. Verify assumptions with the client.
4. Use **Copy** for one section, **Copy all** for the whole brief, or download a color-coded PDF or TXT file. The full export includes the original request.
5. Use **History** to reopen a review. Clear history or close the tab to remove session copies.

## Run locally

Use Node.js 22 or 24 and npm. From the project root run:

```sh
npm ci
npm test
npm start
```

Open http://localhost:3000. Set PORT to change the port. Restart after source edits. The prestart and pretest scripts compile the frontend automatically. No API keys or database are required.

## Deployment

Vercel builds the repository root with npm run build, serves web/ and runs api/analyze.js as a Node function. The local HTTP adapter uses the same review logic. The production release was uploaded directly to Vercel. Future pushes require a connected Git integration or a new deployment.

## Scope and disclosure

ChatGPT/Codex assisted with the design, code, tests, deployment and documentation. The installed wink English model recognizes entities. Handwritten rules assign review categories and rank questions. No hosted generative AI service processes requests. No custom training data, private client records or user interviews were used. The app can miss implied requirements and misread a date or negation. A human should approve every brief.

## Team responsibilities

| Member | Assigned work |
|---|---|
| Priyanka R | Team lead, frontend, interaction design and integration |
| Varsha S | Research, QA, testing and documentation |
| Sutantu M | NLP and requirement analysis |
| Subhashree K | Backend and architecture |

These are assigned areas of responsibility. The report distinguishes project-level checks from personal authorship.

## Export formats

The PDF module and DejaVu Sans font load on demand. jsPDF generates the report in the browser. Keep CONFIRMED, UNCLEAR and MISSING on separate lines to retain color-coded headings. Both formats include the original client message. Review it before sharing. For older reviews, reanalyze the original to get the new layout. Save any manual edits first.

## Demo for judges

Choose **Mixed signals** and analyze. Open **Score breakdown & risks**. Four of nine distinct topics are settled (44%). Select **Unclear**, then either checkout quote to see the conflicting instruction in context. The checklist excludes checkout and tentative reviews. **Ask first** opens the editable question about checkout. Choose **Resolve conflict**, enter “No checkout at launch”, then confirm. Readiness rises to 56%. Review suggested deliverables before saving. The PDF includes decisions, remaining questions and the original request.

For reviews created before the client-answer update, save your edits and reanalyze the original first. Older history entries lack question-to-finding links.

## Client review

Under Questions, expand **Share questions & import replies**. Select non-sensitive questions. Open the copied link in another browser, answer one question and choose Copy replies. Return the copied text to the reviewer via an agreed channel. Paste it in the original review and choose Review replies. Verify who sent the reply before confirming it. Compare changes shows the initial and current briefs after confirmation.

Links are readable by anyone who has them and cannot expire or be revoked. They contain the questions, which can include quoted text. No server inbox is involved. Optional on-device suggestions require a browser exposing LanguageModel with a compatible English model already installed. The core workflow runs without it.
