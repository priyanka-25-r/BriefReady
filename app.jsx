import { plain } from "./export.js";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  History,
  Moon,
  Sun,
  CircleHelp,
  Clipboard,
  Sparkles,
  Globe,
  Smartphone,
  PenTool,
  LockKeyhole,
  FileText,
  X,
  Trash2,
  Copy,
  Plus,
  Check,
  CircleCheck,
  TriangleAlert,
  CircleDashed,
  Download,
  RefreshCw,
  ChevronLeft,
  LoaderCircle,
  ClipboardCheck,
  BookOpen,
  PanelTop,
  Palette,
  ShoppingBag,
} from "lucide-react";
import { analyze } from "./engine.js";
import "./style.css";
const examples = [
  [
    TriangleAlert,
    "Mixed signals",
    "Build a storefront website with checkout. No checkout at launch. Maybe add reviews. We will supply product photos. Launch by 20 May. Budget ₹50,000.",
  ],
  [
    Globe,
    "Website",
    "We need a modern 3-page website for our bakery: Home, Menu and Contact. We will send the menu and photos. It should be mobile-friendly. We need it ASAP.",
  ],
  [
    Smartphone,
    "Mobile app",
    "Build a fitness app for iOS and Android with workout tracking and reminders. Users must be able to log in. Maybe add social sharing. Our budget is ₹80,000. We want to launch in 6 weeks.",
  ],
  [
    Palette,
    "Brand design",
    "We need a new logo and brand guidelines for our coffee shop. Deliver the logo in SVG and PNG. Make it feel premium. We will provide the brand story. Our deadline is 15 February.",
  ],
];
const statuses = [
  ["confirmed", "Confirmed", CircleCheck],
  ["unclear", "Unclear", TriangleAlert],
  ["missing", "Missing", CircleDashed],
];
import { assess } from "./insights.js";
import { confirmAnswer } from "./replies.js";

function SourceText({ text, unclear, quote }) {
  const spans = [];
  for (const q of [quote, ...unclear.map((x) => x.quote)]) {
    if (!q) continue;
    const start = text.indexOf(q),
      end = start + q.length;
    if (start < 0 || spans.some((s) => s.start < end && s.end > start))
      continue;
    spans.push({ start, end, active: q === quote });
  }
  let offset = 0;
  const nodes = [];
  for (const { start, end, active } of spans.sort(
    (a, b) => a.start - b.start,
  )) {
    nodes.push(
      text.slice(offset, start),
      <mark key={start} className={active ? "selectedQuote" : "riskQuote"}>
        {text.slice(start, end)}
      </mark>,
    );
    offset = end;
  }
  return (
    <>
      {nodes}
      {text.slice(offset)}
    </>
  );
}

import {
  questionLink,
  parseQuestions,
  readAnswers,
  suggestQuestion,
} from "./collaboration.js";
function ClientPage() {
  const questions = parseQuestions(location.hash);
  const [answers, set] = useState({}),
    [output, write] = useState(""),
    [sent, status] = useState(false);
  return (
    <main className="clientPage">
      <h1>BriefReady</h1>
      <section>
        <h2>
          {questions.length
            ? "A few project decisions"
            : "Invalid question link"}
        </h2>
        {questions.length > 0 && (
          <>
            <p>
              Answer what you know. Skip undecided items. Avoid sensitive
              details. Your replies stay here until you send them back.
            </p>
            {questions.map((q, i) => (
              <label key={i}>
                {i + 1}. {q}
                <textarea
                  aria-label={"Reply " + (i + 1)}
                  maxLength={600}
                  rows={2}
                  onChange={(e) => {
                    write("");
                    status(false);
                    set({ ...answers, [i]: e.target.value });
                  }}
                />
              </label>
            ))}
            <button
              className="primary"
              disabled={!Object.values(answers).some((v) => v.trim())}
              onClick={async () => {
                const text = JSON.stringify({
                  answers: questions
                    .map((question, i) => ({
                      question,
                      answer: answers[i]?.trim(),
                    }))
                    .filter((x) => x.answer),
                });
                write(text);
                try {
                  await navigator.clipboard.writeText(text);
                  status(true);
                } catch {
                  status(false);
                }
              }}
            >
              Copy replies
            </button>
            {output && (
              <>
                <p role="status">
                  {sent
                    ? "Copied. Send the copied text back to the person who sent this link."
                    : "Copy this text and send it back to the requester."}
                </p>
                <textarea readOnly value={output} aria-label="Reply text" />
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
function Exchange({ data, copy, change, toast }) {
  const [omit, toggle] = useState([]),
    [packet, set] = useState(""),
    [message, say] = useState(""),
    [suggestion, offer] = useState(null),
    [busy, load] = useState(false);
  return (
    <div className="exchange">
      <details>
        <summary>Share questions &amp; import replies</summary>
        <p>
          Anyone with the link can read the selected questions, including any
          quotes. Remove sensitive details first. Links cannot be revoked.
        </p>
        {data.questions.map((q, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={!omit.includes(q)}
              onChange={() =>
                toggle(
                  omit.includes(q) ? omit.filter((x) => x !== q) : [...omit, q],
                )
              }
            />
            {q}
          </label>
        ))}
        <button
          className="outline"
          onClick={() => {
            try {
              copy(
                questionLink(
                  location.origin,
                  data.questions.filter((q) => !omit.includes(q)),
                ),
              );
            } catch (e) {
              say(e.message);
            }
          }}
        >
          Copy client link
        </button>
        <textarea
          aria-label="Import replies"
          placeholder="Paste the client’s copied replies here…"
          value={packet}
          onChange={(e) => set(e.target.value)}
          maxLength={20000}
        />
        <button
          className="outline"
          disabled={!packet.trim()}
          onClick={() => {
            try {
              const rows = readAnswers(packet, data.questions);
              change({ pending: rows });
              set("");
              say(
                rows.length +
                  " matched. Open each “Review client reply” below to review and confirm.",
              );
            } catch (e) {
              say(e.message);
            }
          }}
        >
          Review replies
        </button>
        <small role="status">{message}</small>
      </details>
      {globalThis.LanguageModel && (
        <details>
          <summary>On-device AI second opinion</summary>
          <p>
            Uses an installed model to suggest one extra question. Check its
            source before adding.
          </p>
          <button
            className="outline"
            disabled={busy}
            onClick={async () => {
              load(true);
              try {
                offer(await suggestQuestion(data));
              } catch {
                toast("No verified suggestion available on this device.");
              } finally {
                load(false);
              }
            }}
          >
            {busy ? "Checking…" : "Suggest a question"}
          </button>
          {suggestion && (
            <>
              <p>“{suggestion.quote}”</p>
              <b>{suggestion.question}</b>
              <button
                className="outline"
                onClick={() => {
                  const prompts = [...(data.prompts || [])];
                  prompts.splice(data.questions.length, 0, {
                    text: "",
                    label: "Client decision",
                    id: Date.now(),
                  });
                  change({
                    prompts,
                    questions: [...data.questions, suggestion.question],
                  });
                  offer(null);
                }}
              >
                Add question
              </button>
            </>
          )}
        </details>
      )}
    </div>
  );
}
function Comparison({ data }) {
  const before = data.baseline;
  if (!before || !data.replies?.length) return null;
  const now = assess(data);
  return (
    <details className="comparison">
      <summary>
        Compare changes · {before.score}% → {now.score}%
      </summary>
      <div className="pair">
        {[before, { ...now, brief: data.brief }].map((item, i) => (
          <div key={i}>
            <strong>
              {i ? "Current brief" : "Initial draft"} · {item.score}%
            </strong>
            <p>
              {item.settled} of {item.fields.length} topics settled
            </p>
            <pre>{item.brief}</pre>
          </div>
        ))}
      </div>
    </details>
  );
}

function Reply({ data, index, apply }) {
  const pending = data.pending?.find(
    (r) => r.question === data.questions[index],
  );

  const [answer, setAnswer] = useState(pending?.answer || ""),
    [error, setError] = useState(""),
    [task, setTask] = useState(null);
  const meta = data.prompts?.[index];
  const choices =
    meta?.label === "Conflicting details"
      ? data.unclear.filter((x) => x.prompt === meta.text).map((x) => x.quote)
      : [];
  const proposed =
    [
      "Functionality",
      "Page list",
      "Platforms",
      "File formats",
      "Project scope",
      "Contact method",
      "Payment method",
      "Fulfilment",
      "Course management",
    ].includes(meta?.label) &&
    !/^(no|none|exclude|without|do not|don't|skip)\b/i.test(answer.trim())
      ? answer
      : "";
  let preview;
  if (choices.length && answer.trim()) {
    try {
      preview = assess(
        confirmAnswer(data, index, answer, task ?? proposed),
      ).score;
    } catch {}
  }
  return (
    <details className="reply">
      <summary>
        {pending
          ? "Review client reply"
          : choices.length
            ? "Resolve conflict · record answer"
            : "Record client answer"}
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            apply(confirmAnswer(data, index, answer, task ?? proposed));
          } catch (err) {
            setError(err.message);
          }
        }}
      >
        {choices.length > 0 && (
          <div className="choices">
            <strong>Which instruction did the client approve?</strong>
            <p>
              Choose a source quote or enter the agreed wording. Nothing changes
              until you confirm.
            </p>
            {choices.map((q) => (
              <button
                type="button"
                key={q}
                aria-pressed={answer === q}
                onClick={() => {
                  setAnswer(q);
                  setTask("");
                  setError("");
                }}
              >
                “{q}”
              </button>
            ))}
          </div>
        )}
        <label>
          Client decision · {meta?.label || "Custom question"}
          <textarea
            aria-label={"Client answer " + (index + 1)}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setError("");
            }}
            rows={2}
            maxLength={600}
            placeholder="Enter the agreed decision…"
            required
          />
        </label>
        <label>
          New checklist item <small>Leave blank to skip</small>
          <input
            aria-label={"New checklist item " + (index + 1)}
            value={task ?? proposed}
            maxLength={600}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Optional deliverable"
          />
        </label>
        {preview !== undefined && (
          <b>
            Readiness if confirmed · {assess(data).score}% → {preview}%
          </b>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={!answer.trim()}>
          <Check /> Confirm &amp; update brief
        </button>
      </form>
    </details>
  );
}

function Snapshot({ data, showQuestions }) {
  const { fields, settled, score, risks } = assess(data);
  function jump(key) {
    const el = document.getElementById(key);
    el.focus({ preventScroll: true });
    el.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="snapshot" aria-label="Request readiness">
      <div className="summaryGrid">
        <div className="reading">
          <div className="dial">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="43" />
              <circle
                cx="50"
                cy="50"
                r="43"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - score}
              />
            </svg>
            <strong aria-live="polite">{score}%</strong>
          </div>
          <div>
            <h3>Request readiness</h3>
            <small>
              {settled} of {fields.length} topics settled
            </small>
          </div>
        </div>
        <div className="meter">
          {statuses.map(([k, name, Icon]) => (
            <button key={k} onClick={() => jump(k)}>
              <span>
                <Icon />
                {name}
              </span>
              <b>{data[k].length}</b>
              <i>
                <u
                  style={{
                    width:
                      (100 * data[k].length) /
                        Math.max(
                          1,
                          data.confirmed.length +
                            data.missing.length +
                            data.unclear.length,
                        ) +
                      "%",
                  }}
                />
              </i>
            </button>
          ))}
        </div>
      </div>
      <details>
        <summary>Score breakdown &amp; risks ({risks.length})</summary>
        <p>
          Each topic counts once. Unclear or missing findings keep it open.
          Confirm a client answer in Questions to recalculate readiness. Draft
          edits alone do not change the score.
        </p>
        <div className="breakdown">
          <div>
            {fields.map(([name, state]) => (
              <button key={name} onClick={() => jump(state.toLowerCase())}>
                {name}
                <b>{state}</b>
              </button>
            ))}
          </div>
          <div>
            {risks.length === 0 && (
              <p>No preset risks flagged. Verify the source before sharing.</p>
            )}
            {risks.map(([title, action, k]) => (
              <button key={title} onClick={() => jump(k)}>
                <strong>{title}</strong>
                {action}
              </button>
            ))}
          </div>
        </div>
      </details>
      <Comparison data={data} />
      {data.questions[0] && (
        <button className="firstAsk" onClick={showQuestions}>
          <span>Ask first</span>
          {data.questions[0]}
          <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
function Waves() {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current,
      ctx = el.getContext("2d"),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let id,
      last = -1;
    function draw(t) {
      const w = el.clientWidth,
        h = el.clientHeight,
        d = Math.min(2, devicePixelRatio);
      if (!w || !h) return;
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (let side of [0, 1]) {
        ctx.save();
        if (side) {
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
        }
        const k = Math.min(w * 0.46, 750),
          y = h * (side ? 0.37 : 0.28),
          a = Math.sin(t * 0.00055 + side * 3);
        for (let i = 0; i <= 75; i++) {
          const f = i / 75;
          ctx.beginPath();
          ctx.moveTo(-8, y + h * (f * 0.32 - 0.12) + a * 11);
          ctx.bezierCurveTo(
            k * 0.22,
            y + h * (0.21 - f * 0.55),
            k * 0.36,
            y + h * (0.23 + f * 0.24) + a * 37,
            k * 0.59,
            y + h * 0.22,
          );
          ctx.bezierCurveTo(
            k * 0.73,
            y + h * (0.23 - f * 0.2),
            k * 0.91,
            y + h * 0.12,
            k * 1.2,
            y + h * 0.28,
          );
          ctx.lineWidth = 0.9;
          ctx.strokeStyle =
            "hsla(" +
            (side ? 252 + f * 37 : 270 - f * 46) +
            ",95%,69%," +
            (0.14 + 0.33 * f) +
            ")";
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    function tick(t) {
      if (t - last > 48 || last < 0) {
        draw(t);
        last = t;
      }
      if (!motion.matches) id = requestAnimationFrame(tick);
    }
    const resize = () => draw(performance.now());
    tick(0);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
const read = (key, fallback) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
function App() {
  const [dark, theme] = useState(false),
    [text, set] = useState(""),
    [data, update] = useState(null),
    [busy, loading] = useState(false),
    [modal, open] = useState(""),
    [msg, say] = useState(""),
    [history, save] = useState(read("briefs", [])),
    [quote, highlight] = useState(""),
    [tab, select] = useState("brief");
  const box = useRef(),
    timer = useRef(),
    dialog = useRef(),
    source = useRef();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    try {
      sessionStorage.setItem("briefs", JSON.stringify(history));
    } catch {}
  }, [history]);
  useEffect(() => {
    if (data)
      save((h) => [data, ...h.filter((i) => i.id !== data.id)].slice(0, 12));
  }, [data]);
  function toast(s) {
    say(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 2700);
  }
  async function run() {
    if (busy) return;
    if (!/[\p{L}\p{N}]/u.test(text)) {
      toast("Enter a project request to analyze.");
      box.current.focus();
      return;
    }
    loading(true);
    let result;
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw Error();
      result = await res.json();
      if (!result.confirmed) throw Error();
    } catch {
      result = analyze(text);
      toast("Server unavailable. Reviewed locally.");
    }
    update({
      ...result,
      baseline: { ...assess(result), brief: result.brief },
      text,
      id: Date.now(),
      checked: [],
    });
    select("brief");
    highlight("");
    loading(false);
    window.scrollTo(0, 0);
  }
  async function paste() {
    try {
      const s = await navigator.clipboard.readText();
      if (!s) throw Error();
      set(s.slice(0, 5000));
      if (s.length > 5000) toast("Pasted the first 5,000 characters.");
    } catch {
      toast("Use Ctrl+V or long-press to paste.");
    }
    box.current.focus();
  }
  async function copy(s) {
    try {
      await navigator.clipboard.writeText(s);
      toast("Copied to clipboard");
    } catch {
      const a = document.createElement("textarea");
      a.value = s;
      document.body.append(a);
      a.select();
      try {
        if (!document.execCommand("copy")) throw Error();
        toast("Copied to clipboard");
      } catch {
        toast("Select the text and copy manually.");
      }
      a.remove();
    }
  }
  const reset = (s = "") => {
    update(null);
    set(s);
    highlight("");
    window.scrollTo(0, 0);
    setTimeout(() => box.current?.focus(), 50);
  };
  const change = (v) => update((old) => ({ ...old, ...v }));
  const section = (k) =>
    k === "brief"
      ? data.brief
      : data[k]
          .map(
            (s, i) =>
              (k === "questions"
                ? i + 1 + ". "
                : data.checked.includes(i)
                  ? "[x] "
                  : "[ ] ") + s,
          )
          .join("\n");
  const full = () => plain(data);
  const [printing, setPrinting] = useState(false);
  async function pdf() {
    setPrinting(true);
    try {
      const { downloadPdf } = await import("/report.js");
      await downloadPdf(data);
    } catch {
      toast("PDF unavailable. Please retry or download TXT.");
    } finally {
      setPrinting(false);
    }
  }
  const download = () => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([full()], { type: "text/plain" }));
    a.download = "BriefReady.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  useEffect(() => {
    source.current?.querySelector("mark")?.scrollIntoView({ block: "nearest" });
  }, [quote]);

  return (
    <>
      <header>
        <div className="bar">
          <button className="brand" onClick={() => reset()}>
            <span className="logo">
              <Layers size={25} />
            </span>
            BriefReady
          </button>
          <nav>
            <button onClick={() => open("History")} aria-label="History">
              <History />
              <span>History</span>
            </button>
            <button
              onClick={() => open("How it works")}
              aria-label="How it works"
            >
              <CircleHelp />
              <span>How it works</span>
            </button>
            <button
              className="theme"
              aria-label="Toggle theme"
              onClick={() => theme(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </nav>
        </div>
      </header>
      {!data ? (
        <main className="home">
          <Waves />
          <div className="intro">
            <h1>
              From rough notes to{" "}
              <em>
                clear briefs.
                <svg
                  viewBox="0 0 300 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12 Q115 -3 296 9 M47 13 Q172 3 257 13"
                    pathLength="1"
                  />
                </svg>
              </em>
            </h1>
            <p className="subtitle">
              See what’s agreed, flag risks and decide what to ask your client
              first.
            </p>
            <section className="composer" aria-busy={busy}>
              <div className="row">
                <label htmlFor="request">
                  <FileText />
                  Project request
                </label>
                <button
                  disabled={busy}
                  className="sub"
                  onClick={
                    text
                      ? () => {
                          set("");
                          box.current.focus();
                        }
                      : paste
                  }
                >
                  {text ? (
                    <>
                      <X />
                      Clear
                    </>
                  ) : (
                    <>
                      <Clipboard />
                      Paste
                    </>
                  )}
                </button>
              </div>
              <textarea
                id="request"
                ref={box}
                value={text}
                disabled={busy}
                onChange={(e) => set(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run();
                }}
                maxLength={5000}
                placeholder="Paste a client email, chat message, or project idea here…"
              />
              <div className="row actions">
                <small>{text.length.toLocaleString("en-US")} / 5,000</small>
                <button className="primary" onClick={run} disabled={busy}>
                  {busy ? (
                    <>
                      <LoaderCircle className="spin" />
                      Analyzing…
                    </>
                  ) : (
                    <>
                      <Sparkles />
                      Analyze request
                    </>
                  )}
                </button>
              </div>
            </section>
            <div className="examples">
              <span>Try an example</span>
              {examples.map(([Icon, name, value]) => (
                <button
                  disabled={busy}
                  key={name}
                  onClick={() => {
                    set(value);
                    box.current.focus();
                  }}
                >
                  <Icon />
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="privacy">
            <LockKeyhole />
            History stays in this tab. No account needed.
          </div>
        </main>
      ) : (
        <main className="review">
          <div className="row top">
            <button onClick={() => reset(text)}>
              <ChevronLeft />
              Edit request
            </button>
            <button onClick={() => reset()}>
              <Plus />
              New request
            </button>
          </div>
          <div className="row title">
            <h1>Brief review</h1>
            <div className="row">
              <button
                className="outline"
                onClick={pdf}
                disabled={printing}
                aria-label="Download PDF"
              >
                {printing ? <LoaderCircle className="spin" /> : <Download />}PDF
              </button>
              <button
                className="outline"
                onClick={download}
                aria-label="Download text file"
              >
                TXT
              </button>
              <button className="primary" onClick={() => copy(full())}>
                <Copy />
                Copy all
              </button>
            </div>
          </div>
          <Snapshot
            key={data.id}
            data={data}
            showQuestions={() => {
              select("questions");
              requestAnimationFrame(() =>
                document.querySelector(".editor textarea")?.focus(),
              );
            }}
          />
          <div className="layout">
            <div className="left">
              <section ref={source}>
                <h3>
                  <FileText />
                  Original request
                </h3>
                <p className="original">
                  <SourceText
                    text={text}
                    unclear={data.unclear}
                    quote={quote}
                  />
                </p>
                {data.unclear.length > 0 && (
                  <small className="riskKey">
                    Amber highlights show wording to clarify.
                  </small>
                )}
                {data.entities?.length > 0 && (
                  <div className="facts">
                    {data.entities.map(({ type, value }, i) => (
                      <button key={i} onClick={() => highlight(value)}>
                        {type.toLowerCase()} · {value}
                      </button>
                    ))}
                  </div>
                )}
                <small className="mode">
                  {data.mode === "wink"
                    ? "winkNLP + language rules"
                    : "Language rules only"}
                </small>
              </section>
              {statuses.map(([k, name, Icon]) => (
                <section key={k} id={k} tabIndex={-1} className={k}>
                  <h3>
                    <Icon />
                    {name} <span>{data[k].length}</span>
                  </h3>
                  {data[k].length === 0 && (
                    <p>No {name.toLowerCase()} items detected.</p>
                  )}
                  {data[k].map(({ label, quote: q, detail }, i) => (
                    <div className="finding" key={i}>
                      <b>{label}</b>
                      {q && (
                        <button
                          className="evidence"
                          title="Show in original request"
                          onClick={() => {
                            highlight(q);
                            source.current.scrollIntoView({
                              block: "nearest",
                              behavior: matchMedia(
                                "(prefers-reduced-motion:reduce)",
                              ).matches
                                ? "instant"
                                : "smooth",
                            });
                          }}
                        >
                          “{q}”
                        </button>
                      )}
                      {detail && <p>{detail}</p>}
                    </div>
                  ))}
                </section>
              ))}
            </div>
            <section className="editor">
              <div className="tabs">
                {[
                  ["brief", "Draft brief"],
                  ["checklist", "Checklist"],
                  ["questions", "Questions"],
                ].map(([k, n]) => (
                  <button
                    key={k}
                    aria-pressed={k === tab}
                    onClick={() => select(k)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="row">
                <h3>
                  {
                    {
                      brief: "Project brief",
                      checklist: "Deliverables",
                      questions: "Client questions",
                    }[tab]
                  }
                </h3>
                <button
                  className="sub"
                  onClick={() => copy(section(tab))}
                  disabled={!section(tab)}
                >
                  <Copy />
                  Copy
                </button>
              </div>
              {tab === "brief" ? (
                <textarea
                  className="draft"
                  key="draft"
                  aria-label="Edit project brief"
                  value={data.brief}
                  onChange={(e) => change({ brief: e.target.value })}
                />
              ) : (
                <>
                  {tab === "questions" && (
                    <div className="guide">
                      Confirm an answer to update your brief and score. Review
                      the proposed checklist item before saving.
                    </div>
                  )}
                  {tab === "questions" && (
                    <Exchange
                      key={data.id}
                      data={data}
                      change={change}
                      copy={copy}
                      toast={toast}
                    />
                  )}
                  {!data[tab].length && (
                    <p>
                      {tab === "questions"
                        ? "No open questions detected."
                        : "No explicit deliverables detected."}
                    </p>
                  )}
                  {data[tab].map((s, i) => (
                    <div
                      key={
                        tab +
                        data.id +
                        (data.prompts?.[i]?.id || data.prompts?.[i]?.text || i)
                      }
                    >
                      <div className="item">
                        {tab === "questions" ? (
                          <b>{i + 1}.</b>
                        ) : (
                          <input
                            type="checkbox"
                            aria-label={"Complete item " + (i + 1)}
                            checked={data.checked.includes(i)}
                            onChange={(e) =>
                              change({
                                checked: e.target.checked
                                  ? [...data.checked, i]
                                  : data.checked.filter((x) => x !== i),
                              })
                            }
                          />
                        )}
                        <textarea
                          aria-label={"Edit item " + (i + 1)}
                          rows="2"
                          value={s}
                          onChange={(e) =>
                            change({
                              [tab]: data[tab].map((x, j) =>
                                j === i ? e.target.value : x,
                              ),
                            })
                          }
                        />
                        <button
                          aria-label="Remove item"
                          onClick={() =>
                            change({
                              ...(tab === "questions"
                                ? {
                                    prompts: (data.prompts || []).filter(
                                      (_, j) => i !== j,
                                    ),
                                  }
                                : {}),
                              [tab]: data[tab].filter((_, j) => i !== j),
                              checked:
                                tab === "questions"
                                  ? data.checked
                                  : data.checked
                                      .filter((x) => x !== i)
                                      .map((x) => (x > i ? x - 1 : x)),
                            })
                          }
                        >
                          <X />
                        </button>
                      </div>
                      {tab === "questions" && (
                        <Reply
                          key={
                            data.pending?.find((r) => r.question === s)
                              ?.answer || "empty"
                          }
                          data={data}
                          index={i}
                          apply={(next) => {
                            update(next);
                            highlight("");
                            toast(
                              "Brief updated · " +
                                assess(next).score +
                                "% ready",
                            );
                          }}
                        />
                      )}
                    </div>
                  ))}
                  <button
                    className="sub add"
                    onClick={() => {
                      const extra = {};
                      if (tab === "questions") {
                        const prompts = [...(data.prompts || [])];
                        prompts.splice(data.questions.length, 0, {
                          text: "",
                          label: "Client decision",
                          id: Date.now(),
                        });
                        extra.prompts = prompts;
                      }
                      change({ ...extra, [tab]: [...data[tab], ""] });
                    }}
                  >
                    <Plus />
                    Add {tab === "questions" ? "question" : "deliverable"}
                  </button>
                  {tab === "questions" && !!data.replies?.length && (
                    <div className="decisions">
                      <h3>Client decisions</h3>
                      {data.replies.map((r, i) => (
                        <div key={i}>
                          <b>{r.question}</b>
                          <p>{r.answer}</p>
                          {r.evidence?.map((q) => (
                            <small key={q}>Originally “{q}”</small>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              <small>
                Edits are saved in this tab. Check the original wording before
                sharing.
              </small>
            </section>
          </div>
        </main>
      )}
      <dialog
        ref={dialog}
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.target === dialog.current) open("");
        }}
      >
        <article>
          <div className="row">
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => open("")}>
              <X />
            </button>
          </div>
          {modal === "History" ? (
            <>
              {!history.length ? (
                <p>
                  Your reviewed requests will appear here until you close this
                  tab.
                </p>
              ) : (
                <>
                  <button
                    className="sub"
                    onClick={() => {
                      save([]);
                      reset();
                      open("");
                      toast("History cleared");
                    }}
                  >
                    <Trash2 />
                    Clear history
                  </button>
                  {history.map((d) => (
                    <button
                      className="saved"
                      key={d.id}
                      onClick={() => {
                        set(d.text);
                        update(d);
                        highlight("");
                        select("brief");
                        open("");
                        window.scrollTo(0, 0);
                      }}
                    >
                      {d.text.slice(0, 90)}
                      <small>{new Date(d.id).toLocaleString()}</small>
                    </button>
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              <h3>1. Paste a request</h3>
              <p>
                Use one client message in English, up to 5,000 characters.
                Remove sensitive details first.
              </p>
              <h3>2. Check the evidence</h3>
              <p>
                An English NLP model identifies dates and amounts. Language
                rules flag explicit details, vague terms and missing decisions.
                Click a quote to highlight its source. The rules can miss
                context, so verify each finding.
              </p>
              <h3>3. Edit and share</h3>
              <p>
                In Questions, record a client answer and review any proposed
                task. Confirm it to update the draft and score. Copy a section
                or download the complete review as PDF or TXT. Review history is
                kept in this tab only.
              </p>
            </>
          )}
        </article>
      </dialog>
      <div role="status" className={"toast " + (msg ? "show" : "")}>
        {msg}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  location.hash.startsWith("#ask=") ? <ClientPage /> : <App />,
);
