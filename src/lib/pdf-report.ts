import jsPDF from "jspdf";
import { type Audit, computeScore } from "./audit-store";
import { getFramework } from "./frameworks";

export function generatePdfReport(audit: Audit) {
  const fw = getFramework(audit.frameworkId);
  if (!fw) return;
  const score = computeScore(audit);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = M;

  // Header band
  doc.setFillColor(20, 26, 40);
  doc.rect(0, 0, W, 120, "F");
  doc.setTextColor(120, 240, 220);
  doc.setFont("courier", "bold");
  doc.setFontSize(10);
  doc.text("SENTINEL // SECURITY AUDIT REPORT", M, 50);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(audit.name, M, 80);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(200, 210, 220);
  doc.text(`${fw.name}  •  ${new Date(audit.updatedAt).toLocaleString()}`, M, 100);

  y = 150;
  doc.setTextColor(20, 20, 20);

  // Meta
  doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("Engagement", M, y);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  y += 16; doc.text(`Organization: ${audit.organization || audit.target || "—"}`, M, y);
  y += 14; doc.text(`Auditor: ${audit.auditor || "—"}`, M, y);
  y += 14; doc.text(`Framework: ${fw.name} v${fw.version}`, M, y);
  if (audit.scope) {
    y += 14;
    const lines = doc.splitTextToSize(`Scope: ${audit.scope}`, W - M * 2);
    lines.forEach((l: string) => { doc.text(l, M, y); y += 12; });
  }
  y += 24;

  // Scorecard
  doc.setFillColor(244, 247, 250);
  doc.roundedRect(M, y, W - M * 2, 80, 6, 6, "F");
  const colW = (W - M * 2) / 4;
  const cells = [
    { label: "Compliance", value: `${score.score}%`, color: [40, 160, 120] as [number, number, number] },
    { label: "Risk Index", value: `${score.riskScore}%`, color: [200, 60, 50] as [number, number, number] },
    { label: "Passed", value: `${score.pass}/${score.total}`, color: [40, 100, 180] as [number, number, number] },
    { label: "Failed", value: `${score.fail}`, color: [200, 120, 30] as [number, number, number] },
  ];
  cells.forEach((c, i) => {
    const cx = M + i * colW + colW / 2;
    doc.setFont("helvetica", "bold"); doc.setFontSize(20);
    doc.setTextColor(...c.color);
    doc.text(c.value, cx, y + 38, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(9);
    doc.setTextColor(100, 110, 120);
    doc.text(c.label.toUpperCase(), cx, y + 58, { align: "center" });
  });
  y += 110;

  // Findings table
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold"); doc.setFontSize(13);
  doc.text("Findings", M, y);
  y += 18;

  const statusColor = (s: string): [number, number, number] => {
    if (s === "pass") return [40, 160, 120];
    if (s === "fail") return [200, 60, 50];
    if (s === "na") return [140, 140, 150];
    return [200, 160, 40];
  };

  for (const item of fw.items) {
    const st = audit.items[item.id] || { status: "pending", notes: "", evidence: "" };
    const titleLines = doc.splitTextToSize(item.title, W - M * 2 - 90);
    const descLines = doc.splitTextToSize(item.description, W - M * 2 - 12);
    const noteLines = st.notes ? doc.splitTextToSize(`Notes: ${st.notes}`, W - M * 2 - 12) : [];
    const blockH = 28 + titleLines.length * 12 + descLines.length * 11 + noteLines.length * 11 + 18;

    if (y + blockH > H - M) { doc.addPage(); y = M; }

    doc.setDrawColor(220, 225, 232);
    doc.line(M, y, W - M, y);
    y += 14;

    // status pill
    const [r, g, b] = statusColor(st.status);
    doc.setFillColor(r, g, b);
    doc.roundedRect(W - M - 70, y - 10, 70, 16, 3, 3, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8);
    doc.text(st.status.toUpperCase(), W - M - 35, y + 1, { align: "center" });

    doc.setTextColor(20, 20, 20); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(`${item.id.toUpperCase()}  ${titleLines[0]}`, M, y);
    for (let i = 1; i < titleLines.length; i++) { y += 12; doc.text(titleLines[i], M, y); }
    y += 14;

    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(80, 90, 100);
    doc.text(`Severity: ${item.severity.toUpperCase()}  •  Category: ${item.category}`, M, y);
    y += 14;

    doc.setTextColor(50, 55, 65); doc.setFontSize(10);
    descLines.forEach((line: string) => { doc.text(line, M, y); y += 11; });

    if (noteLines.length) {
      y += 4;
      doc.setTextColor(20, 80, 140);
      noteLines.forEach((line: string) => { doc.text(line, M, y); y += 11; });
    }
    y += 10;
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("courier", "normal"); doc.setFontSize(8); doc.setTextColor(140, 150, 160);
    doc.text(`SENTINEL • ${audit.name}`, M, H - 20);
    doc.text(`${i} / ${pageCount}`, W - M, H - 20, { align: "right" });
  }

  doc.save(`${audit.name.replace(/[^a-z0-9]+/gi, "_")}_report.pdf`);
}
