import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Download, CheckCircle2, XCircle, Circle, MinusCircle, ChevronDown } from "lucide-react";
import { Shell } from "@/components/sentinel/Shell";
import { auditStore, computeScore, type Audit, type AuditItemState } from "@/lib/audit-store";
import { getFramework, type Status, type ChecklistItem } from "@/lib/frameworks";
import { generatePdfReport } from "@/lib/pdf-report";

export const Route = createFileRoute("/audit/$id")({
  component: AuditDetail,
  head: ({ params }) => ({ meta: [{ title: `Audit ${params.id.slice(0, 6)} — Sentinel` }] }),
});

function AuditDetail() {
  const { id } = Route.useParams();
  const [audit, setAudit] = useState<Audit | undefined>();
  const [filter, setFilter] = useState<"all" | Status>("all");

  useEffect(() => {
    const refresh = () => setAudit(auditStore.get(id));
    refresh();
    return auditStore.subscribe(refresh);
  }, [id]);

  if (!audit) {
    return (
      <Shell>
        <div className="py-16 text-center">
          <p className="mono text-xs text-muted-foreground">Audit not found</p>
          <Link to="/" className="mt-4 inline-block text-sm text-primary hover:underline">← Back to console</Link>
        </div>
      </Shell>
    );
  }

  const fw = getFramework(audit.frameworkId)!;
  const score = computeScore(audit);
  const items = fw.items.filter((i) => filter === "all" ? true : (audit.items[i.id]?.status || "pending") === filter);

  // group by category
  const grouped = items.reduce<Record<string, ChecklistItem[]>>((acc, it) => {
    (acc[it.category] ||= []).push(it); return acc;
  }, {});

  return (
    <Shell>
      <Link to="/" className="mono inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" /> back
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="mono text-[10px] uppercase tracking-widest text-primary">{fw.shortName} // ENGAGEMENT</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{audit.name}</h1>
          <p className="mono mt-1 text-xs text-muted-foreground">
            org: {audit.organization || audit.target || "—"} • auditor: {audit.auditor || "—"}
          </p>
          {audit.scope && <p className="mt-1 max-w-2xl text-xs text-muted-foreground">{audit.scope}</p>}
        </div>
        <button
          onClick={() => generatePdfReport(audit)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow-primary hover:opacity-90"
        >
          <Download className="h-4 w-4" /> Export PDF
        </button>
      </header>

      {/* Scorecard */}
      <div className="mt-8 grid gap-3 md:grid-cols-4">
        <Score label="Compliance" value={`${score.score}%`} accent={score.score >= 80 ? "success" : score.score >= 50 ? "warning" : "critical"} big />
        <Score label="Risk index" value={`${score.riskScore}%`} accent="critical" />
        <Score label="Passed" value={`${score.pass} / ${score.total}`} accent="success" />
        <Score label="Failed" value={`${score.fail}`} accent="warning" />
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center gap-2 mono text-xs">
        {(["all", "pending", "pass", "fail", "na"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md border px-3 py-1.5 uppercase tracking-widest transition ${
              filter === f
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >{f}</button>
        ))}
      </div>

      {/* Checklist */}
      <div className="mt-6 space-y-8">
        {Object.entries(grouped).map(([cat, list]) => (
          <section key={cat}>
            <h3 className="mono mb-3 text-[10px] uppercase tracking-widest text-muted-foreground">// {cat}</h3>
            <div className="space-y-2">
              {list.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  state={audit.items[item.id]}
                  onChange={(patch) => auditStore.setItem(audit.id, item.id, patch)}
                />
              ))}
            </div>
          </section>
        ))}
        {items.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-8 text-center mono text-xs text-muted-foreground">
            No items match this filter.
          </div>
        )}
      </div>
    </Shell>
  );
}

function Score({ label, value, accent, big }: { label: string; value: string; accent: "success" | "warning" | "critical" | "primary"; big?: boolean }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card p-4">
      <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={`mt-2 font-bold ${big ? "text-3xl" : "text-2xl"}`} style={{ color: `var(--color-${accent})` }}>
        {value}
      </div>
    </div>
  );
}

const STATUS_META: Record<Status, { label: string; color: string; icon: typeof Circle }> = {
  pending: { label: "Pending", color: "var(--color-warning)", icon: Circle },
  pass: { label: "Pass", color: "var(--color-success)", icon: CheckCircle2 },
  fail: { label: "Fail", color: "var(--color-critical)", icon: XCircle },
  na: { label: "N/A", color: "var(--color-muted-foreground)", icon: MinusCircle },
};

const SEV_COLOR: Record<string, string> = {
  critical: "var(--color-critical)",
  high: "var(--color-warning)",
  medium: "var(--color-info)",
  low: "var(--color-muted-foreground)",
  info: "var(--color-muted-foreground)",
};

function ItemRow({ item, state, onChange }: { item: ChecklistItem; state?: AuditItemState; onChange: (patch: Partial<AuditItemState>) => void }) {
  const [open, setOpen] = useState(false);
  const status: Status = state?.status || "pending";
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <motion.div layout className="overflow-hidden rounded-lg border border-border/60 bg-card transition hover:border-border">
      <div className="flex items-start gap-3 p-4">
        <button
          onClick={() => {
            const order: Status[] = ["pending", "pass", "fail", "na"];
            const next = order[(order.indexOf(status) + 1) % order.length];
            onChange({ status: next });
          }}
          className="mt-0.5 flex-shrink-0"
          aria-label={`Toggle status, currently ${meta.label}`}
        >
          <Icon className="h-5 w-5" style={{ color: meta.color }} />
        </button>

        <div className="min-w-0 flex-1 cursor-pointer" onClick={() => setOpen(!open)}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">{item.id}</span>
            <span
              className="mono rounded px-1.5 py-0.5 text-[9px] uppercase tracking-widest"
              style={{ backgroundColor: `${SEV_COLOR[item.severity]}20`, color: SEV_COLOR[item.severity] }}
            >{item.severity}</span>
            <h4 className="text-sm font-semibold">{item.title}</h4>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
        </div>

        <button onClick={() => setOpen(!open)} className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="border-t border-border/60 bg-background/50 p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block mono text-[10px] uppercase tracking-widest text-muted-foreground">Notes</label>
              <textarea
                value={state?.notes || ""}
                onChange={(e) => onChange({ notes: e.target.value })}
                placeholder="Observations, remediation guidance…"
                rows={4}
                maxLength={2000}
                className="w-full rounded-md border border-border bg-input p-2 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1.5 block mono text-[10px] uppercase tracking-widest text-muted-foreground">Evidence</label>
              <textarea
                value={state?.evidence || ""}
                onChange={(e) => onChange({ evidence: e.target.value })}
                placeholder="Links, screenshots refs, commit hashes…"
                rows={4}
                maxLength={2000}
                className="w-full rounded-md border border-border bg-input p-2 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
