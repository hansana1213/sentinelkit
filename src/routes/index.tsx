import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ShieldAlert, ShieldCheck, Activity, FileText, Sparkles, BookOpen } from "lucide-react";
import { Shell } from "@/components/sentinel/Shell";
import { auditStore, computeScore, type Audit } from "@/lib/audit-store";
import { FRAMEWORKS, getFramework } from "@/lib/frameworks";

export const Route = createFileRoute("/")({
  component: Dashboard,
  head: () => ({ meta: [{ title: "Dashboard — SentinelKit" }] }),
});

function Dashboard() {
  const [audits, setAudits] = useState<Audit[]>([]);
  useEffect(() => {
    setAudits(auditStore.list());
    return auditStore.subscribe(() => setAudits(auditStore.list()));
  }, []);

  const totals = audits.reduce(
    (acc, a) => {
      const s = computeScore(a);
      acc.active++;
      acc.passed += s.pass;
      acc.findings += s.fail;
      acc.scoreSum += s.score;
      return acc;
    },
    { active: 0, passed: 0, findings: 0, scoreSum: 0 }
  );
  const avg = audits.length ? Math.round(totals.scoreSum / audits.length) : 0;

  return (
    <Shell>
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card/90 to-card/40 p-8 md:p-12"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 mono text-[10px] uppercase tracking-widest text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> v1 · Single-user · Data stored locally
          </span>
          <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight md:text-5xl">
            Run rigorous security audits<br />
            <span className="text-gradient">with confidence.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground md:text-base">
            Walk through curated OWASP, CIS, and ISO checklists. Track findings, score compliance, and export executive-ready PDF reports — all from one console.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/audits/new" className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground glow-primary hover:opacity-90">
              Start an audit <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/frameworks" className="inline-flex items-center gap-2 rounded-md border border-border bg-background/40 px-5 py-2.5 text-sm font-semibold hover:border-primary/50">
              Browse frameworks
            </Link>
            {audits.length === 0 && (
              <button
                onClick={() => auditStore.loadDemo()}
                className="inline-flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-5 py-2.5 text-sm font-semibold text-accent hover:bg-accent/20"
              >
                <Sparkles className="h-4 w-4" /> Load demo data
              </button>
            )}
          </div>
        </div>
      </motion.section>

      {/* KPIs */}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi icon={<ClipboardIcon />} label="Active audits" value={totals.active} />
        <Kpi icon={<ShieldCheck className="h-4 w-4" />} label="Controls passed" value={totals.passed} accent="success" />
        <Kpi icon={<ShieldAlert className="h-4 w-4" />} label="Open findings" value={totals.findings} accent="critical" />
        <Kpi icon={<Activity className="h-4 w-4" />} label="Avg compliance" value={`${avg}%`} accent="primary" />
      </div>

      {/* Recent + Frameworks rail */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-border/60 bg-card/60 p-5 lg:col-span-2">
          <header className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent audits</h2>
            <Link to="/audits" className="mono text-[11px] uppercase tracking-widest text-primary hover:underline">View all</Link>
          </header>
          {audits.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-border/60 bg-background/30 p-10 text-center">
              <p className="text-sm text-muted-foreground">No audits yet — load demo data or start your first audit.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border/60">
              {audits.slice(0, 5).map((a) => {
                const s = computeScore(a);
                const fw = getFramework(a.frameworkId);
                return (
                  <li key={a.id}>
                    <Link to="/audit/$id" params={{ id: a.id }} className="flex items-center gap-4 py-3 transition hover:bg-muted/30">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{a.name}</div>
                        <div className="mono text-[11px] text-muted-foreground">{a.organization || "—"} · {fw?.shortName} {fw?.version}</div>
                      </div>
                      <Metric label="Score" value={`${s.score}%`} color={s.score >= 80 ? "success" : s.score >= 50 ? "warning" : "critical"} />
                      <Metric label="Fails" value={s.fail} color={s.fail > 0 ? "critical" : "muted"} />
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="rounded-xl border border-border/60 bg-card/60 p-5">
          <header className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Available frameworks</h2>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </header>
          <ul className="mt-4 space-y-3">
            {FRAMEWORKS.map((f) => (
              <li key={f.id}>
                <Link to="/frameworks" className="block rounded-lg border border-border/40 bg-background/40 p-3 transition hover:border-primary/50">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">{f.shortName} {f.version}</div>
                    <span className="mono text-[10px] text-muted-foreground">{f.items.length}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{f.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Shell>
  );
}

function ClipboardIcon() {
  return <FileText className="h-4 w-4" />;
}

function Kpi({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: React.ReactNode; accent?: "primary" | "critical" | "success" }) {
  const color = accent === "primary" ? "text-primary" : accent === "critical" ? "text-critical" : accent === "success" ? "text-success" : "text-foreground";
  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm">
      <div className="flex items-center gap-2 mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <span className={color}>{icon}</span>{label}
      </div>
      <div className={`mt-3 text-3xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: React.ReactNode; color: "success" | "critical" | "warning" | "muted" }) {
  const cls = color === "success" ? "text-success" : color === "critical" ? "text-critical" : color === "warning" ? "text-warning" : "text-muted-foreground";
  return (
    <div className="hidden text-right sm:block">
      <div className={`text-sm font-bold ${cls}`}>{value}</div>
      <div className="mono text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}
