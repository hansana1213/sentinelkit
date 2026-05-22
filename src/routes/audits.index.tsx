import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Trash2, ArrowRight } from "lucide-react";
import { Shell } from "@/components/sentinel/Shell";
import { auditStore, computeScore, type Audit } from "@/lib/audit-store";
import { getFramework } from "@/lib/frameworks";

export const Route = createFileRoute("/audits/")({
  component: AuditsList,
  head: () => ({ meta: [{ title: "Audits — SentinelKit" }] }),
});

function AuditsList() {
  const [audits, setAudits] = useState<Audit[]>([]);
  useEffect(() => {
    setAudits(auditStore.list());
    return auditStore.subscribe(() => setAudits(auditStore.list()));
  }, []);
  const navigate = useNavigate();

  return (
    <Shell>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audits</h1>
          <p className="mt-1 text-sm text-muted-foreground">All security audits in your workspace.</p>
        </div>
        <Link to="/audits/new" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow-primary hover:opacity-90">
          <Plus className="h-4 w-4" /> New audit
        </Link>
      </header>

      {audits.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-border bg-card/30 p-16 text-center">
          <p className="text-sm text-muted-foreground">No audits yet.</p>
          <Link to="/audits/new" className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Create your first audit</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {audits.map((a) => {
            const s = computeScore(a);
            const fw = getFramework(a.frameworkId);
            return (
              <div key={a.id} className="group rounded-xl border border-border/60 bg-card p-5 transition hover:border-primary/50">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 cursor-pointer" onClick={() => navigate({ to: "/audit/$id", params: { id: a.id } })}>
                    <h3 className="truncate text-base font-semibold">{a.name}</h3>
                    <p className="mono mt-0.5 truncate text-xs text-muted-foreground">{a.organization || "—"}</p>
                    <div className="mono mt-2 text-[10px] uppercase tracking-widest text-primary">{fw?.shortName} {fw?.version}</div>
                  </div>
                  <button
                    onClick={() => { if (confirm(`Delete "${a.name}"?`)) auditStore.remove(a.id); }}
                    className="rounded p-1.5 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  <Stat label="Score" value={`${s.score}%`} color={s.score >= 80 ? "success" : s.score >= 50 ? "warning" : "critical"} />
                  <Stat label="Pass" value={s.pass} color="success" />
                  <Stat label="Fail" value={s.fail} color="critical" />
                  <Stat label="Risk" value={s.riskScore} color="critical" />
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${s.score}%` }} />
                </div>
                <Link to="/audit/$id" params={{ id: a.id }} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  Open audit <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

function Stat({ label, value, color }: { label: string; value: React.ReactNode; color: "success" | "critical" | "warning" }) {
  const cls = color === "success" ? "text-success" : color === "critical" ? "text-critical" : "text-warning";
  return (
    <div className="rounded-md border border-border/40 bg-background/40 p-2 text-center">
      <div className={`text-base font-bold ${cls}`}>{value}</div>
      <div className="mono text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}
