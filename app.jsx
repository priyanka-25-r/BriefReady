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
  const [dark, theme] = useState(read("theme", false)),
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
    try {
      sessionStorage.setItem("theme", JSON.stringify(dark));
    } catch {}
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
    update({ ...result, text, id: Date.now(), checked: [] });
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
  const idx = quote ? text.indexOf(quote) : -1;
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
              Turn a request into a <em>clear brief.</em>
            </h1>
            <p className="subtitle">
              Find confirmed requirements, spot missing details, and get
              questions to ask your client.
            </p>
            <section className="composer">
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
          <div className="layout">
            <div className="left">
              <section ref={source}>
                <h3>
                  <FileText />
                  Original request
                </h3>
                <p className="original">
                  {idx < 0 ? (
                    text
                  ) : (
                    <>
                      {text.slice(0, idx)}
                      <mark>{quote}</mark>
                      {text.slice(idx + quote.length)}
                    </>
                  )}
                </p>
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
                <section key={k} className={k}>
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
                  aria-label="Edit project brief"
                  value={data.brief}
                  onChange={(e) => change({ brief: e.target.value })}
                />
              ) : (
                <>
                  {!data[tab].length && (
                    <p>
                      {tab === "questions"
                        ? "No open questions detected."
                        : "No explicit deliverables detected."}
                    </p>
                  )}
                  {data[tab].map((s, i) => (
                    <div className="item" key={i}>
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
                  ))}
                  <button
                    className="sub add"
                    onClick={() => change({ [tab]: [...data[tab], ""] })}
                  >
                    <Plus />
                    Add {tab === "questions" ? "question" : "deliverable"}
                  </button>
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
                Refine the draft, checklist and questions separately. Copy a
                section or download the complete review as PDF or TXT. Review
                history is kept in this tab only.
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
createRoot(document.getElementById("root")).render(<App />);
