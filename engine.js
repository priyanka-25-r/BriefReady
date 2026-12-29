const vague =
  /\b(?:modern|quick(?:ly)?|soon(?:est)?|asap|urgent(?:ly)?|simple|fast|nice|good|cool|clean|cheap|affordable|user.friendly|minimal(?:ist)?|basic|beautiful|professional|easy|sleek|premium|attractive|intuitive|flexible|reasonable|maybe|possibly|probably|tbd|etc|some|similar|like|few|around|approximately|ideally|optional|potentially|scalable|better|stylish|high.quality|best|smooth|efficient|engaging|improve|enhance|not sure|if possible|or|might|could)\b/i;
const time =
  /\b(?:asap|urgently|quickly|soon|quickly|deadline|timeline|launch|deliver(?:y|ed)? by|due|next (?:week|month|year)|days?|weeks?|months?|monday|tuesday|wednesday|thursday|friday|saturday|sunday|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d+|\d+ (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|\d+[-/]\d+[-/]\d+)\b/i;
const scope =
  /\b(?:web\s?site|site|web|app(?:lication)?|portal|page|platform|system|store|dashboard|logo|brand(?:ing)?|redesign|tool|api|bot|video|campaign|blog|portfolio|shop|flyer|report|prototype|poster|interface|software|game|presentation|design|brochure|animation|newsletter|crm|integration|plugin|landing|service|management|tracker|chatbot|e-?commerce|extension|marketplace|product|template|database|booklet|illustration|identity|automation|script|model|deck|banner|booking|form|calculator|resume|mockup|shopify|wordpress)s?\b/i;
const feature =
  /\b(?:log.?in|sign.?in|sign.?up|search|cart|checkout|payments?|quizzes|enrollment|certificates|lessons|booking|reservations?|filter|export|upload|contact|features?|menu|notifications?|analytics|orders?|tracking|gallery|subscription|reports?|support|messaging|chat|admin|integrat\w*|registration|authentication|responsive|mobile.friendly|dark mode|email|stripe|paypal|inventory|user accounts?|download|multilingual|reviews?|map|scheduling|reminders?|sharing|password|profiles?|social media|calendar|wishlist|metrics|forms?|faq|home|about|pricing|catalog)\b/i;
const owner =
  /\b(?:supply|send|provide|supplies|provided|handle|responsible|owns?|share|prepare|write|give|furnish|have (?:the |our )?(?:copy|content|photos|images|assets))\b/i;
const money =
  /[₹$€£]|\b(?:budget|price|cost|inr|usd|rupees|eur|gbp|rs\.?|dollars)\b/i;
const style =
  /\b(?:simple|cool|design|theme|style|attractive|modern|clean|font|colour|color|blue|red|green|yellow|black|white|sleek|minimal|look|professional|beautiful|aesthetic|visual|premium|branding|brand guidelines)\b/i;
const done =
  /\b(?:approved?|approval|sign.off|acceptance|successful|success criteria|considered done|passes?|accept when|deemed complete|complete when)\b/i;
const neg =
  /\b(?:no|not|never|without|exclude|excluding|don't|don’t|do not|avoid|isn't|isn’t|except|cannot|can't|won't)\b/i;
const types = [
  ["Project scope", scope, "What should we deliver, and who will use it?"],
  [
    "Functionality",
    feature,
    "Which actions should users be able to complete at launch?",
  ],
  ["Deadline", time, "What exact date must the final version be ready?"],
  [
    "Content responsibility",
    owner,
    "Who will provide the content and assets, and when?",
  ],
  [
    "Acceptance criteria",
    done,
    "What must pass review for you to approve the work?",
  ],
  ["Budget", money, "What budget range should we work within?"],
  [
    "Visual direction",
    style,
    "Can you share a visual reference and explain what you like about it?",
  ],
];
const clean = (s) =>
  s
    .trim()
    .replace(/^[•*\-]\s+/, "")
    .trim();
function fragments(input) {
  const out = [];
  for (let line of input.split(
    /(?:[;\n]+|(?<=[.!?])\s+|\s+(?:but|however)\s+)/i,
  )) {
    line = clean(line).replace(
      /^(?:(?:hey|hi|hello)(?: (?:bro|team|there|sir|guys))?|actually)\b[ ,!.:-]*/i,
      "",
    );
    if (!line || /^(hi|thanks|hello|hey|thank you)[!. ]*$/i.test(line))
      continue;
    const unsure =
      /\b(may(?!\s+\d)|maybe|possibly|might|could|optional|considering|if possible|not sure|or)\b/i.test(
        line.replace(/\d+ May\b/gi, ""),
      ) ||
      line.endsWith("?") ||
      /\b(?:phase (?:two|2)|future release|after launch|nice to have|eventually|down the road|not at launch)\b/i.test(
        line,
      );
    const split = line.split(
      /(?:,\s*|\s+)(?=(?:and )?(?:maybe|possibly|optional|if possible|no (?:login|checkout|payments?|quizzes|enrollment|certificates|lessons)|we might)\b)/i,
    );
    if (split.length > 1) {
      split.forEach((part) =>
        out.push(...fragments(part.replace(/^and /i, ""))),
      );
      continue;
    }
    // Keep an undecided add-on separate from a committed deliverable.
    const later = line.split(
      /(?:,\s*|\s+and\s+|\s+with\s+)(?=(?:maybe |possibly |optional |eventually |(?:[\w-]+ ){1,4}(?:later|after launch|in phase (?:two|2))\b))/i,
    );
    if (later.length > 1 && !neg.test(line)) {
      for (const item of later) out.push(...fragments(item));
      continue;
    }
    if (unsure || neg.test(line) || owner.test(line)) {
      out.push([line, unsure]);
      continue;
    }
    for (let part of line.split(
      /,\s+(?=(?:we |i |please |with |make |and |budget|deadline|due |by |deliver|need |it |launch|must ))|\s+(?=(?:and )?(?:we (?:will|can|need)|by (?:\d|next|monday|friday|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|with (?:a |an )?|and (?:deliver|launch|make|it should)|as soon as possible|asap|quickly|urgently|within \d+|under [₹$]))/i,
    )) {
      part = clean(part).replace(/^and /i, "");
      if (part && !/^(with|and|a|an|the|please)$/i.test(part))
        out.push([part, false]);
    }
  }
  return out;
}
export function analyze(input, entities = []) {
  const confirmed = [],
    unclear = [],
    missing = [],
    questions = [],
    checklist = [];
  const parts = fragments(input),
    seen = new Set(),
    conflicts = new Set(),
    reasons = new Map();
  for (const re of [
    /\b(?:log[ -]?in|sign[ -]?in)\b/i,
    /\bcheckout\b/i,
    /\bpayments?\b/i,
    /\b(?:chatbot|live chat)\b/i,
    /\b(?:notifications?)\b/i,
    /\bbooking\b/i,
    /\bregistration\b/i,
    /\bcontact form\b/i,
    /\bblog\b/i,
    /\bcart\b/i,
    /\badmin\b/i,
    /\bsign.up\b/i,
  ]) {
    const found = parts.filter(([s]) => re.test(s));
    if (found.some(([s]) => neg.test(s)) && found.some(([s]) => !neg.test(s)))
      found.forEach(([s]) => {
        conflicts.add(s);
        reasons.set(
          s,
          "Should we include or exclude " +
            found[0][0].match(re)[0].toLowerCase() +
            " at launch?",
        );
      });
  }
  for (const re of [
    /\b(\d+)[ -]pages?\b/i,
    /(?:₹|\$|€|£|inr\b|usd\b|budget(?: is| of)?[: ]+)\s*(\d[\d,]*(?:\.\d+)?[kK]?)/i,
    /\b(?:by|due|deadline|launch|delivery)(?: is| on| for)?[:\s]+(\d+[-/]\d+[-/]\d+|\d+\s+[a-z]+(?:\s+\d{4})?|[a-z]+\s+\d+(?:,?\s+\d{4})?)/i,
  ]) {
    const found = parts.filter(
      ([s]) =>
        re.test(s) &&
        !(
          re.source.includes("₹") &&
          /\b(?:per month|monthly|per year|annually|per user|per hour)\b/i.test(
            s,
          )
        ),
    );
    if (
      new Set(
        found.map(([s]) =>
          s
            .match(re)[1]
            .toLowerCase()
            .replaceAll(",", "")
            .replace(/^(\d+)k$/, "$1000"),
        ),
      ).size > 1
    )
      found.forEach(([s]) => {
        conflicts.add(s);
        reasons.set(
          s,
          "Which " +
            (/pages/i.test(re.source)
              ? "page count"
              : re.source.includes("₹")
                ? "budget"
                : "deadline") +
            " should we use — " +
            [
              ...new Set(
                found.map(
                  ([t]) => t.match(re)[re.source.includes("deadline") ? 1 : 0],
                ),
              ),
            ].join(" or ") +
            "?",
        );
      });
  }
  const ask = (q, rank, finding) => {
    if (finding) finding.prompt = q;
    if (!questions.some((x) => x.text === q))
      questions.push({ text: q, rank, label: finding?.label });
  };
  const add = (arr, label, quote, detail) => {
    if (quote && !input.includes(quote)) return;
    let key = label + quote.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      arr.push({ label, quote, detail });
    }
  };
  for (let [s, unsure] of parts) {
    if (
      /^(?:(?:we|i) (?:want|need|require|would like) (?:it|this|that)|make it|deliver it|please deliver|launch it|it should be|it must be|delivery|due|deadline|launch|deliver|budget)[:. ]*$/i.test(
        s,
      )
    )
      continue;
    let match = s.match(vague),
      conflict = conflicts.has(s);
    const facts = entities.filter((x) => s.includes(x.value));
    let category = owner.test(s)
      ? 3
      : money.test(s) || facts.some((x) => x.type === "MONEY")
        ? 5
        : done.test(s)
          ? 4
          : (time.test(s) ||
                facts.some((x) =>
                  ["DATE", "DURATION", "TIME"].includes(x.type),
                )) &&
              !scope.test(s)
            ? 2
            : scope.test(s)
              ? 0
              : feature.test(s)
                ? 1
                : style.test(s)
                  ? 6
                  : -1;
    let label = types[category]?.[0] || "Additional detail";
    const known =
      category !== -1 ||
      /\b(?:must|need|require|include|build|create|should|want|add|use|using|only|allow|customers?|users?|staff|students?|for|ios|android|react|pdf|figma|english|supports?)\b/i.test(
        s,
      );
    let ambiguous =
      unsure ||
      match ||
      conflict ||
      !known ||
      /\b(?:soon as possible|next week|next month|later|tba|whenever|end of the month)\b/i.test(
        s,
      ) ||
      ((category === 5 || category === 2) && !/[0-9]/.test(s));
    if (ambiguous) {
      const term = match?.[0] || s.slice(0, 85);
      const visual =
        style.test(term) || /simple|nice|beautiful|cool/i.test(term);
      const previousCount = unclear.length;
      add(
        unclear,
        conflict
          ? "Conflicting details"
          : category === 5 || category === 2
            ? label
            : visual
              ? "Visual direction"
              : label,
        s,
        conflict
          ? "Another statement may contradict this one."
          : unsure
            ? "The client has not committed to this."
            : match
              ? "Clarify what “" + term + "” means."
              : "Needs a more specific decision.",
      );
      if (previousCount === unclear.length) continue;
      ask(
        conflict
          ? reasons.get(s)
          : category === 2 || category === 5
            ? types[category][2]
            : unsure
              ? "Should “" +
                s.slice(0, 95) +
                "” be included in the agreed scope?"
              : visual
                ? types[6][2]
                : time.test(s)
                  ? types[2][2]
                  : money.test(s) || facts.some((x) => x.type === "MONEY")
                    ? types[5][2]
                    : "Could you clarify what “" +
                      term +
                      "” means for this project?",
        conflict
          ? -1
          : category === 2 || category === 5
            ? 1.5
            : unsure
              ? 1.8
              : 2,
        unclear.at(-1),
      );
      if (
        unsure ||
        conflict ||
        neg.test(s) ||
        !match ||
        /some|maybe|probably|ideally|optional|possibly|or|might|similar|like|few|around|approximately|could|if possible|not sure/i.test(
          term,
        )
      )
        continue;
      if (/\b(?:later|after launch|phase two|phase 2)\b/i.test(s)) continue;
      let noun = s.match(
        /\b(?:(?:\d+)[ -]page )?(?:(?:bakery|business|mobile|web|e-?commerce|portfolio|restaurant|shopping|travel|fitness|food delivery|online|landing) )*(?:website|site|app(?:lication)?|store|portal|platform|dashboard|logo|page|video|brochure|poster|design|flyer|system|report|chatbot|blog|tool|form|shop|presentation|newsletter|campaign|game)\b/i,
      )?.[0];
      if (!noun) continue;
      let rest = s.slice(s.indexOf(noun)).replace(/[.!]+$/, "");
      if (!vague.test(rest) && !time.test(rest) && !money.test(rest))
        noun = rest;
      s = noun;
      label = "Project scope";
    }
    if (neg.test(s)) label = "Exclusion or constraint";
    add(confirmed, label, s, "");
    if (
      !neg.test(s) &&
      (["Project scope", "Functionality"].includes(label) ||
        (label === "Additional detail" &&
          /\b(?:must|add|include|build|create|support|allow|require|deliver|need|should)\b/i.test(
            s,
          ))) &&
      !checklist.includes(s) &&
      !/^\s*(?:hi|hello|thanks)\b/i.test(s)
    )
      checklist.push(s);
  }
  const digital =
    /\b(?:site|website|web|app|application|dashboard|platform|portal|online store|online shop|software|system|api|tool|chatbot)\b/i.test(
      input,
    );
  types.forEach(([label, re, q], i) => {
    if (
      i === 2 &&
      entities.some((x) => ["DATE", "DURATION", "TIME"].includes(x.type))
    )
      return;
    if (i === 5 && entities.some((x) => x.type === "MONEY")) return;
    if (
      i === 1 &&
      /logo|brand guidelines|flyer|poster/i.test(input) &&
      !/website|app\b/i.test(input)
    )
      return;
    if (
      unclear.some((x) => x.label === label) ||
      re.test(input) ||
      (i === 1 && !digital) ||
      (i === 6 &&
        !digital &&
        !/logo|poster|brochure|design|brand|flyer|video|deck/i.test(input))
    )
      return;
    add(missing, label, "", "To be confirmed");
    ask(q, [0, 1, 2, 4, 5, 2, 3][i], missing.at(-1));
  });
  if (
    /\b(?:website|site)\b/i.test(input) &&
    !/\b(?:pages?|sections?|home|menu|about|contact)\b/i.test(input)
  ) {
    add(missing, "Page list", "", "To be confirmed");
    ask(
      "Which pages or sections should the website include?",
      1,
      missing.at(-1),
    );
  }
  if (
    /\bcontact\b/i.test(input) &&
    !/form|details only|email link/i.test(input)
  ) {
    add(missing, "Contact method", "", "To be confirmed");
    ask(
      "Should visitors use a contact form or see contact details only?",
      1,
      missing.at(-1),
    );
  }
  if (
    confirmed.some(
      (x) => /payments?|checkout/i.test(x.quote) && !neg.test(x.quote),
    ) &&
    !/stripe|paypal|razorpay|paytm|upi/i.test(input)
  ) {
    add(missing, "Payment method", "", "To be confirmed");
    ask(
      "Which payment methods or gateway should we support?",
      1,
      missing.at(-1),
    );
  }
  if (
    confirmed.length === 0 &&
    !missing.some((x) => x.label === "Project scope") &&
    !unclear.some((x) => x.label === "Project scope")
  ) {
    add(missing, "Project scope", "", "To be confirmed");
    ask(types[0][2], 0, missing.at(-1));
  }
  function gap(label, question) {
    add(missing, label, "", "To be confirmed");
    ask(question, 1, missing.at(-1));
  }
  if (
    /\b(?:mobile app|app|application)\b/i.test(input) &&
    !/\b(?:ios|iphone|android|cross.platform|web app|desktop app)\b/i.test(
      input,
    )
  )
    gap(
      "Platforms",
      "Which platforms do you need at launch — iOS, Android or both?",
    );
  if (
    /\b(?:logo|brand identity)\b/i.test(input) &&
    !/\b(?:svg|png|eps|pdf|jpeg|jpg|vector)\b/i.test(input)
  )
    gap(
      "File formats",
      "Which logo file formats and sizes do you need for print and digital use?",
    );
  if (
    /\b(?:e-?commerce|online store|clothing store|online shop)\b/i.test(
      input,
    ) &&
    !/\b(?:shipping|pickup|delivery method|digital downloads?)\b/i.test(input)
  )
    gap(
      "Fulfilment",
      "How should customers receive orders — shipping, pickup or digital delivery?",
    );
  if (
    /\b(?:education platform|online courses?|learning platform)\b/i.test(
      input,
    ) &&
    !/\b(?:teacher|instructor|educator|course admin)\b/i.test(input)
  )
    gap(
      "Course management",
      "Who should be able to publish courses and update lessons?",
    );
  const describe = (value) =>
    /^website for (my|our) business[.!]?$/i.test(value)
      ? "Business website"
      : value;
  const prompts = questions.sort((a, b) => a.rank - b.rank);
  const qs = prompts.slice(0, 5).map((x) => x.text);
  return {
    confirmed,
    unclear,
    missing,
    checklist: checklist.map(describe),
    questions: qs,
    prompts,
    brief: formatBrief({ confirmed, unclear, missing }, describe),
  };
}
export function formatBrief(
  { confirmed, unclear, missing },
  describe = (x) =>
    /^website for (my|our) business[.!]?$/i.test(x) ? "Business website" : x,
) {
  const design = [
    ...new Set(
      unclear
        .filter((x) => x.label === "Visual direction")
        .map((x) => x.quote.match(vague)?.[0] || x.quote),
    ),
  ];
  const pending = unclear
    .filter((x) => x.label !== "Visual direction")
    .map((x) => x.label + " — " + x.quote);
  if (design.length)
    pending.unshift(
      "Visual direction — " +
        design.map((t) => "“" + t + "”").join(" and ") +
        (design.length === 1 ? " needs a reference." : " need a reference."),
    );
  const block = (title, lines) =>
    title +
    "\n" +
    (lines.length ? lines.map((s) => "• " + s).join("\n") : "None identified.");
  return [
    block(
      "CONFIRMED",
      confirmed.map(
        (x) => x.label + " — " + (x.answer ? x.detail : describe(x.quote)),
      ),
    ),
    block("UNCLEAR", pending),
    block(
      "MISSING",
      missing.map((x) => x.label),
    ),
  ].join("\n\n");
}
