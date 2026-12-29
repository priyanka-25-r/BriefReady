// One vote per distinct finding category. Open evidence always takes precedence.
export function assess({ confirmed, unclear, missing }) {
  const fields = new Map();
  for (const [state, rows] of [
    ["Confirmed", confirmed],
    ["Missing", missing],
    ["Unclear", unclear],
  ])
    for (const { label } of rows) fields.set(label, state);
  const settled = [...fields.values()].filter((x) => x === "Confirmed").length;
  const risks = [];
  const open = (label) =>
    fields.has(label) && fields.get(label) !== "Confirmed";
  if (open("Conflicting details"))
    risks.push([
      "Scope conflict",
      "Resolve competing instructions before quoting the work.",
      "unclear",
    ]);
  if (
    unclear.some((x) =>
      /\b(?:maybe|optional|possibly|might|if possible)\b/i.test(x.quote),
    )
  )
    risks.push([
      "Optional work",
      "Keep tentative features out of the launch estimate.",
      "unclear",
    ]);
  for (const [field, title, action] of [
    [
      "Project scope",
      "Scope undecided",
      "Agree on the main deliverable first.",
    ],
    [
      "Deadline",
      "Schedule risk",
      "Agree on a delivery date before committing to a timeline.",
    ],
    ["Budget", "Cost risk", "Set a spending range before estimating features."],
    [
      "Acceptance criteria",
      "Approval risk",
      "Define what the client will check before sign-off.",
    ],
    [
      "Content responsibility",
      "Content dependency",
      "Assign someone to supply the text and assets.",
    ],
  ])
    if (open(field))
      risks.push([title, action, fields.get(field).toLowerCase()]);
  return {
    fields: [...fields],
    settled,
    score: Math.round((100 * settled) / (fields.size || 1)),
    risks,
  };
}
