import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "./engine.js";
import worker from "./worker.js";
const samples = [
  "Build a modern website quickly.",
  "We need a modern 3-page website for our bakery: Home, Menu and Contact. We will send the menu and photos. It should be mobile-friendly. We need it ASAP.",
  "Build an app with login. No login.",
  "A logo for a coffee shop.",
  "Maybe add a blog.",
  "No payments.",
  "A landing page by 15 March.",
  "Budget ₹5,000.",
  "Build a mobile app with reminders.",
  "Make it premium.",
  "We will provide photos.",
  "Add a contact form.",
  "Build a 3-page website. We need 5 pages.",
  "Build a dashboard.",
  "Need a checkout.",
  "A simple website.",
  "A portfolio with a gallery.",
  "A flyer in PDF.",
  "I need it ASAP.",
  "Build a site with payments.",
];
for (const text of samples)
  test(text, () => {
    const r = analyze(text);
    assert.ok(
      [...r.confirmed, ...r.unclear].every(
        (x) => x.quote && text.includes(x.quote),
      ),
    );
    assert.ok(r.checklist.every((x) => r.confirmed.some((y) => x === y.quote)));
    assert.ok(r.questions.length <= 5);
  });
test("mixed vague/explicit wording", () => {
  const r = analyze(samples[1]);
  assert.ok(r.checklist.some((s) => s.includes("Home, Menu and Contact")));
  assert.ok(!r.checklist.includes("We need it"));
  assert.ok(r.unclear.some((x) => x.quote.includes("ASAP")));
  assert.ok(r.questions.some((x) => x.includes("visual")));
  assert.ok(
    !analyze(samples[3]).missing.some((x) => x.label === "Functionality"),
  );
});
test("avoid unconfirmed items", () => {
  assert.deepEqual(analyze(samples[2]).checklist, ["Build an app"]);
  assert.equal(analyze(samples[2]).unclear.length, 2);
  for (const i of [4, 5, 12, 18])
    assert.equal(analyze(samples[i]).checklist.length, 0);
});
test("API validation and response", async () => {
  for (const text of ["", null, "a".repeat(5001), ...samples]) {
    const res = await worker.fetch(
      new Request("https://example.org/api/analyze", {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
    );
    if (!text || text.length > 5000) assert.equal(res.status, 400);
    else {
      const body = await res.json();
      assert.equal(body.mode, "wink");
      assert.deepEqual(body.confirmed, analyze(text, body.entities).confirmed);
    }
  }
});
import handler from "./api/analyze.js";
test("Vercel API extracts evidence with English model", () => {
  const res = {
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    json(data) {
      this.data = data;
    },
    end() {},
  };
  const call = (text, method = "POST") =>
    handler({ method, headers: {}, body: { text } }, res);
  call("Build an app by March 10. Our budget is $800.");
  assert.equal(res.code, 200);
  assert.ok(res.data.entities.some((x) => x.type === "MONEY"));
  assert.ok(res.data.entities.some((x) => x.type === "DATE"));
  call("");
  assert.equal(res.code, 400);
  call("x", "GET");
  assert.equal(res.code, 405);
});
import { plain } from "./export.js";
import { buildPdf } from "./pdf.js";
import fs from "node:fs";
test("business brief groups design and asks about budget", () => {
  const d = analyze(
    "I need a modern website for my business. Make it attractive and deliver it ASAP.",
  );
  assert.deepEqual(d.checklist, ["Business website"]);
  assert.equal(
    d.questions.filter((q) => /visual|attractive|modern/i.test(q)).length,
    1,
  );
  assert.ok(d.questions.some((q) => q.includes("budget")));
  for (const h of ["CONFIRMED", "UNCLEAR", "MISSING"])
    assert.ok(d.brief.includes(h));
});
test("exports use edits and paginate long input", () => {
  const data = {
    brief: "CONFIRMED\nEdited scope ₹500",
    checked: [0],
    questions: ["Edited question?"],
    checklist: ["Edited deliverable"],
    text: "A long request ".repeat(320),
  };
  const out = plain(data);
  for (const s of [
    "Edited scope ₹500",
    "[x] Edited deliverable",
    "Edited question?",
  ])
    assert.ok(out.includes(s));
  const doc = buildPdf(data, fs.readFileSync("web/report-font.ttf", "base64"));
  assert.ok(doc.getNumberOfPages() > 1);
  assert.ok(doc.output("arraybuffer").byteLength > 1000);
});
