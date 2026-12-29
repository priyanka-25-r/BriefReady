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
import { assess } from "./insights.js";
test("chat greeting and tentative date do not create work", () => {
  const r = analyze(
    "Hey bro, need a simple website for my clothing brand. Something cool like Myntra. Can you finish it quickly? Price should be reasonable.",
  );
  assert.deepEqual(r.checklist, ["website for my clothing brand"]);
  for (const key of ["date", "visual", "budget"])
    assert.equal(r.questions.filter((q) => q.includes(key)).length, 1);
});
test("May as a date", () =>
  assert.equal(analyze("Launch by 20 May.").confirmed[0].label, "Deadline"));
test("inline optional work stays separate", () => {
  const r = analyze("Build an app and maybe add reviews.");
  assert.deepEqual(r.checklist, ["Build an app"]);
  assert.ok(assess(r).risks.some(([name]) => name === "Optional work"));
});
test("unrelated exclusions do not suppress payment follow-up", () => {
  assert.ok(
    analyze("Build a website with checkout. No login.").questions.some((q) =>
      q.includes("gateway"),
    ),
  );
  assert.ok(
    !analyze("Maybe add checkout.").questions.some((q) =>
      q.includes("gateway"),
    ),
  );
});
test("conflicts take priority once", () => {
  const r = analyze("Build an app with login. No login. Maybe add reviews.");
  assert.equal(r.questions[0], "Should we include or exclude login at launch?");
  assert.equal(r.questions.filter((q) => q.includes("login")).length, 1);
  assert.equal(assess(r).risks[0][0], "Scope conflict");
});
test("score counts distinct topics and open issues override confirmed ones", () => {
  const d = { label: "Deadline" },
    f = { label: "Functionality" };
  const r = assess({ confirmed: [d, f, f], missing: [], unclear: [d] });
  assert.equal(r.score, 50);
  assert.equal(r.settled, 1);
});
import { confirmAnswer } from "./replies.js";
const fixture = (text) => ({ text, ...analyze(text), checked: [] });
test("answer updates the brief, score and optional checklist while preserving the request", () => {
  const d = fixture("Build a website with Home and Contact.");
  const next = confirmAnswer(
    d,
    d.questions.findIndex((x) => x.includes("contact form")),
    "Use a contact form.",
    "Build contact form",
  );
  assert.equal(next.text, d.text);
  assert.ok(assess(next).score > assess(d).score);
  assert.ok(!next.missing.some((x) => x.label === "Contact method"));
  assert.ok(next.brief.includes("Use a contact form."));
  assert.ok(next.checklist.includes("Build contact form"));
  assert.ok(plain(next).includes("CLIENT DECISIONS"));
});
test("independent conflicts stay open and missing prompts refill", () => {
  const d = fixture(
    "Build a website. Budget ₹20,000. Budget ₹40,000. Deliver by 15 February 2027. The final deadline is 28 February 2027.",
  );
  assert.equal(
    d.unclear.filter((x) => x.label === "Conflicting details").length,
    4,
  );
  const next = confirmAnswer(d, 0, "₹40,000", "");
  assert.equal(
    next.unclear.filter((x) => x.label === "Conflicting details").length,
    2,
  );
  assert.equal(next.questions.length, 5);
  assert.match(next.questions[0], /deadline/);
});
test("manual edits and checks survive confirmation", () => {
  const d = fixture("Build a website.");
  d.brief = "Keep my custom draft";
  d.checked = [0];
  d.questions[1] = "Which screens?";
  const next = confirmAnswer(d, 0, "Search", "Search");
  assert.match(next.brief, /Keep my custom draft/);
  assert.equal(next.questions[0], "Which screens?");
  assert.deepEqual(next.checked, [0]);
});
test("vague placeholders keep questions open", () => {
  const d = fixture("Build an app.");
  for (const reply of ["", "TBD", "maybe", "not sure"])
    assert.throws(() => confirmAnswer(d, 0, reply, ""));
});
test("project-specific questions", () => {
  for (const [text, re] of [
    ["Build a mobile app.", /iOS/],
    ["Design a logo.", /file formats/],
    ["Create an online store.", /shipping/],
    ["Build an education platform.", /courses/],
  ])
    assert.ok(analyze(text).questions.some((q) => re.test(q)));
});
test("equivalent shorthand amounts do not produce false budget conflicts", () => {
  assert.ok(
    !analyze("Budget ₹50k. Budget ₹50,000.").unclear.some(
      (x) => x.label === "Conflicting details",
    ),
  );
});
import {
  questionLink,
  parseQuestions,
  readAnswers,
  suggestQuestion,
} from "./collaboration.js";
test("links include selected questions and support Unicode", () => {
  const q = ["Budget ₹12,000?", "A & B #1?"];
  const url = new URL(questionLink("https://example.org", q));
  assert.deepEqual(parseQuestions(url.hash), q);
  assert.equal(url.search, "");
  assert.deepEqual(parseQuestions("#ask=%zz"), []);
  assert.throws(() => questionLink("https://example.org", []));
});
test("reply import filters unknown questions and rejects invalid data", () => {
  const good = { question: "Deadline?", answer: "12 June" };
  assert.deepEqual(
    readAnswers(
      JSON.stringify({ answers: [good, { question: "other", answer: "bad" }] }),
      ["Deadline?"],
    ),
    [good],
  );
  assert.throws(() => readAnswers("{}", ["Deadline?"]));
});
test("deferred features stay out of the launch checklist", () => {
  const d = analyze("Build a website with booking and payments later.");
  assert.ok(d.checklist.includes("booking"));
  assert.ok(!d.checklist.some((x) => x.includes("payments")));
  assert.ok(d.unclear.some((x) => x.quote.includes("payments")));
});
test("monthly costs do not conflict with the build budget", () => {
  const d = analyze("Budget ₹50,000. Hosting ₹500 per month.");
  assert.ok(!d.unclear.some((x) => x.label === "Conflicting details"));
});
test("optional model suggestion requires exact source evidence", async () => {
  const model = (quote) => ({
    availability: async () => "available",
    create: async () => ({
      prompt: async () =>
        JSON.stringify({ quote, question: "Who approves the logo?" }),
      destroy() {},
    }),
  });
  const d = fixture("Make a logo.");
  assert.equal((await suggestQuestion(d, model("logo"))).quote, "logo");
  await assert.rejects(suggestQuestion(d, model("invented")));
  await assert.rejects(suggestQuestion(d, null));
});
