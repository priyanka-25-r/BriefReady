import { jsPDF } from "jspdf";
import { assess } from "./insights.js";
import { blocks } from "./export.js";
export function buildPdf(data, font) {
  const doc = new jsPDF({
    unit: "pt",
    format: "a4",
    compress: true,
    putOnlyUsedFonts: true,
  });
  doc.addFileToVFS("DejaVuSans.ttf", font);
  doc.addFont("DejaVuSans.ttf", "DejaVu", "normal");
  doc.setProperties({
    title: "BriefReady | Project brief",
    author: "BriefReady",
  });
  let y;
  function label(str, x, baseline, size, color) {
    doc
      .setFont("helvetica", "bold")
      .setFontSize(size)
      .setTextColor(color)
      .text(str, x, baseline);
  }
  function page() {
    if (y) doc.addPage();
    label("BriefReady", 40, 42, 17, "#6542d9");
    label("PROJECT BRIEF", 451, 42, 12, "#262640");
    doc.setDrawColor("#dedbea").line(40, 56, 555, 56);
    y = 73;
  }
  page();
  if (data.confirmed && data.missing && data.unclear) {
    const { score, settled, fields } = assess(data);
    doc.setFillColor("#f3f1ff").roundedRect(40, y, 515, 51, 7, 7, "F");
    label(score + "% readiness", 53, y + 22, 14, "#5831b8");
    label(
      settled + " of " + fields.length + " topics settled",
      53,
      y + 38,
      10,
      "#47445b",
    );
    label(
      data.questions.length +
        (data.questions.length === 1
          ? " question listed"
          : " questions listed"),
      410,
      y + 22,
      10,
      "#47445b",
    );
    label(
      (data.replies?.length || 0) +
        (data.replies?.length === 1 ? " client decision" : " client decisions"),
      410,
      y + 38,
      10,
      "#47445b",
    );
    y += 65;
  }
  for (const [name, values] of blocks(data)) {
    const [fg, bg] = {
      CONFIRMED: ["#086348", "#e6f7ef"],
      UNCLEAR: ["#8a4908", "#fff2da"],
      MISSING: ["#a22d49", "#ffeaf0"],
    }[name] || ["#5635bc", "#f0edff"];
    function heading(cont = false) {
      doc.setFillColor(bg).roundedRect(40, y, 515, 26, 5, 5, "F");
      label(name + (cont ? "  (CONTINUED)" : ""), 51, y + 17, 10.5, fg);
      y += 44;
    }
    if (y > 728) page();
    heading();
    for (const row of values.length ? values : ["None listed."]) {
      doc.setFont("DejaVu", "normal").setFontSize(11);
      const lines = doc.splitTextToSize(row.replace(/\t/g, "    "), 485);
      for (const line of lines) {
        if (y > 778) {
          page();
          heading(true);
        }
        doc
          .setFont("DejaVu", "normal")
          .setFontSize(11)
          .setTextColor("#24233b")
          .text(line, 52, y);
        y += 16;
      }
      y += 3;
    }
    y += 6;
  }
  const count = doc.getNumberOfPages();
  for (let n = 1; n <= count; n++) {
    doc.setPage(n);
    doc.setDrawColor("#dedbea").line(40, 795, 555, 795);
    label("BriefReady   /   Client review", 40, 814, 9, "#626278");
    label(n + " / " + count, 510, 814, 9, "#626278");
  }
  return doc;
}
export async function downloadPdf(data) {
  const response = await fetch("/report-font.ttf");
  if (!response.ok) throw Error();
  const font = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => resolve(r.result.split(",")[1]);
    response
      .blob()
      .then((b) => r.readAsDataURL(b))
      .catch(reject);
  });
  buildPdf(data, font).save("BriefReady.pdf");
}
