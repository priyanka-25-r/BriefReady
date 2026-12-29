import { formatBrief } from "./engine.js";
export function confirmAnswer(data, index, reply, task = "") {
  const answer = reply.trim().replace(/\s+/g, " ");
  if (
    !answer ||
    /^(?:maybe|tbd|asap|unsure|unknown|not sure|later|idk|i don['’]t know)[.!? ]*$/i.test(
      answer,
    )
  )
    throw Error(
      "Enter a specific client decision or leave this question open.",
    );
  const question = data.questions[index]?.trim();
  if (!question) throw Error("Enter a question first.");
  const prompts = [...(data.prompts || [])];
  const meta = prompts.splice(index, 1)[0];
  const label = meta?.label || "Client decision";
  const matches = (x) => meta?.text && x.prompt === meta.text;
  const evidence = [...data.unclear, ...data.missing]
    .filter(matches)
    .map((x) => x.quote)
    .filter(Boolean);
  const row = {
    label,
    quote: "",
    answer,
    question,
    detail: question + " — " + answer,
  };
  const result = {
    ...data,
    pending: data.pending?.filter((r) => r.question !== question),
    prompts,
    questions: data.questions.filter((_, i) => i !== index),
    confirmed: [...data.confirmed, row],
    unclear: data.unclear.filter((x) => !matches(x)),
    missing: data.missing.filter((x) => !matches(x)),
    replies: [...(data.replies || []), { question, answer, evidence }],
  };
  if (prompts.length > result.questions.length && result.questions.length < 5)
    result.questions.push(prompts[result.questions.length].text);
  const item = task.trim().replace(/\s+/g, " ");
  if (item && !data.checklist.includes(item))
    result.checklist = [...data.checklist, item];
  // Only replace generated lines. Preserve unrelated changes and custom layouts.
  const before = formatBrief(data),
    after = formatBrief(result);
  if (data.brief === before) result.brief = after;
  else {
    const oldLines = before.split("\n"),
      nextLines = after.split("\n");
    const lines = data.brief.split("\n");
    for (const line of oldLines) {
      if (!line.startsWith("• ") || nextLines.includes(line)) continue;
      const at = lines.indexOf(line);
      if (at >= 0) lines.splice(at, 1);
    }
    const insert = nextLines.find(
      (x) => x.startsWith("• ") && !oldLines.includes(x),
    );
    const start = lines.indexOf("CONFIRMED");
    if (start >= 0 && insert) {
      if (lines[start + 1] === "None identified.") lines.splice(start + 1, 1);
      lines.splice(start + 1, 0, insert);
    } else lines.push("", "• Client confirmed — " + question + " " + answer);
    result.brief = lines.join("\n");
  }
  return result;
}
