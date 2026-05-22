import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/sentinel/Shell";
import { auditStore } from "@/lib/audit-store";
import { FRAMEWORKS } from "@/lib/frameworks";

export const Route = createFileRoute("/audits/new")({
  component: NewAudit,
  head: () => ({ meta: [{ title: "New audit — SentinelKit" }] }),
});

function NewAudit() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [auditor, setAuditor] = useState("");
  const [scope, setScope] = useState("");
  const [frameworkId, setFrameworkId] = useState(FRAMEWORKS[0].id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const a = auditStore.create({ name: name.trim(), organization: organization.trim(), scope: scope.trim(), auditor: auditor.trim(), frameworkId });
    navigate({ to: "/audit/$id", params: { id: a.id } });
  };

  return (
    <Shell>
      <h1 className="text-3xl font-bold tracking-tight">New audit</h1>
      <p className="mt-1 text-sm text-muted-foreground">Set up the engagement and pick a framework to audit against.</p>

      <form onSubmit={submit} className="mt-8 max-w-2xl rounded-xl border border-border/60 bg-card p-6 space-y-5">
        <Field label="Audit name" required>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Q3 Web Platform Audit" className="input" maxLength={120} required />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Organization">
            <input value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Acme Corp" className="input" maxLength={120} />
          </Field>
          <Field label="Auditor">
            <input value={auditor} onChange={(e) => setAuditor(e.target.value)} placeholder="Internal Security Team" className="input" maxLength={120} />
          </Field>
        </div>
        <Field label="Scope">
          <textarea value={scope} onChange={(e) => setScope(e.target.value)} placeholder="Customer-facing web application and public API." rows={3} className="input resize-none" maxLength={400} />
        </Field>

        <div>
          <span className="mb-2 block mono text-[10px] uppercase tracking-widest text-muted-foreground">Framework</span>
          <div className="space-y-2">
            {FRAMEWORKS.map((f) => (
              <label key={f.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${frameworkId === f.id ? "border-primary bg-primary/10" : "border-border/60 bg-background/40 hover:border-border"}`}>
                <input type="radio" name="fw" checked={frameworkId === f.id} onChange={() => setFrameworkId(f.id)} className="mt-1 accent-[var(--color-primary)]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold">{f.name}</span>
                    <span className="mono text-[10px] text-muted-foreground">v{f.version}</span>
                    <span className="ml-auto mono text-[10px] text-muted-foreground">{f.items.length} controls</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{f.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link to="/audits" className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-muted">Cancel</Link>
          <button type="submit" className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground glow-primary hover:opacity-90">Create audit</button>
        </div>

        <style>{`.input{width:100%;border-radius:6px;border:1px solid var(--color-border);background:var(--color-input);padding:.55rem .75rem;font-size:.875rem;color:var(--color-foreground);outline:none}.input:focus{border-color:var(--color-primary)}`}</style>
      </form>
    </Shell>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}{required && <span className="text-primary"> *</span>}
      </span>
      {children}
    </label>
  );
}
