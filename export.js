export function blocks(data) {
  const result = [];
  for (const line of data.brief.split(/\r?\n/)) {
    if (["CONFIRMED", "UNCLEAR", "MISSING"].includes(line.trim()))
      result.push([line.trim(), []]);
    else if (line.trim()) {
      if (!result.length) result.push(["PROJECT BRIEF", []]);
      result.at(-1)[1].push(line);
    }
  }
  result.push(
    [
      "DELIVERABLES",
      data.checklist.map(
        (s, i) => (data.checked.includes(i) ? "[x] " : "[ ] ") + s,
      ),
    ],
    ["CLIENT QUESTIONS", data.questions.map((s, i) => i + 1 + ". " + s)],
    ...(data.replies?.length
      ? [
          [
            "CLIENT DECISIONS",
            data.replies.map(
              (r, i) => i + 1 + ". " + r.question + " — " + r.answer,
            ),
          ],
        ]
      : []),
    ["ORIGINAL REQUEST", [data.text]],
  );
  return result;
}
export function plain(data) {
  return [
    "BRIEFREADY  /  PROJECT BRIEF",
    ...blocks(data).map(
      ([h, lines]) => h + "\n" + (lines.join("\n") || "None listed."),
    ),
  ].join("\n\n");
}
