import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Shell } from "@/components/sentinel/Shell";
import { auditStore, computeScore, type Audit } from "@/lib/audit-store";
import { getFramework } from "@/lib/frameworks";
import { generatePdfReport } from "@/lib/pdf-report";

export const Route = createFileRoute("/reports")({
  component: Reports,
  head: () => ({ meta: [{ title: "Reports — SentinelKit" }] }),
});

function Reports() {
  const [audits, setAudits] = useState<Audit[]>([]);
  useEffect(() => {
    setAudits(auditStore.list());
    return auditStore.subscribe(() => setAudits(auditStore.list()));
  }, []);

  return (
    <Shell>
      <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
      <p className="mt-1 text-sm text-muted-foreground">Export executive-ready PDF reports for any completed audit.</p>

      {audits.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-border bg-card/30 p-16 text-center text-sm text-muted-foreground">
          No audits to report on yet.
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-xl border border-border/60 bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-background/40">
              <tr className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="px-5 py-3 text-left">Audit</th>
                <th className="px-5 py-3 text-left">Framework</th>
                <th className="px-5 py-3 text-right">Score</th>
                <th className="px-5 py-3 text-right">Findings</th>
                <th className="px-5 py-3 text-right">Risk</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {audits.map((a) => {
                const s = computeScore(a);
                const fw = getFramework(a.frameworkId);
                return (
                  <tr key={a.id} className="border-b border-border/40 last:border-0 hover:bg-muted/20">
                    <td className="px-5 py-4">
                      <div className="font-semibold">{a.name}</div>
                      <div className="mono text-[11px] text-muted-foreground">{a.organization || "—"}</div>
                    </td>
                    <td className="px-5 py-4 mono text-xs text-muted-foreground">{fw?.shortName} v{fw?.version}</td>
                    <td className={`px-5 py-4 text-right font-bold ${s.score >= 80 ? "text-success" : s.score >= 50 ? "text-warning" : "text-critical"}`}>{s.score}%</td>
                    <td className="px-5 py-4 text-right font-bold text-critical">{s.fail}</td>
                    <td className="px-5 py-4 text-right font-bold text-warning">{s.riskScore}</td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => generatePdfReport(a)} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/40 px-3 py-1.5 text-xs font-semibold hover:border-primary/50 hover:text-primary">
                        <Download className="h-3.5 w-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  );
}
