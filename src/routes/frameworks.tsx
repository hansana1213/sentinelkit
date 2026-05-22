import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/sentinel/Shell";
import { FRAMEWORKS, type ChecklistItem } from "@/lib/frameworks";

export const Route = createFileRoute("/frameworks")({
  component: Frameworks,
  head: () => ({ meta: [{ title: "Frameworks — SentinelKit" }, { name: "description", content: "Built-in audit frameworks: OWASP Top 10, CIS Controls v8, ISO 27001:2022." }] }),
});

const SEV_COLOR: Record<string, string> = {
  critical: "var(--color-critical)",
  high: "var(--color-warning)",
  medium: "var(--color-info)",
  low: "var(--color-muted-foreground)",
  info: "var(--color-muted-foreground)",
};

function Frameworks() {
  return (
    <Shell>
      <h1 className="text-3xl font-bold tracking-tight">Frameworks</h1>
      <p className="mt-1 text-sm text-muted-foreground">Curated control catalogues you can audit against.</p>

      <div className="mt-8 space-y-6">
        {FRAMEWORKS.map((fw) => {
          const byCategory = fw.items.reduce<Record<string, ChecklistItem[]>>((acc, it) => {
            (acc[it.category] ||= []).push(it); return acc;
          }, {});
          return (
            <article key={fw.id} className="rounded-xl border border-border/60 bg-card overflow-hidden">
              <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 bg-background/30 px-6 py-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-xl font-bold">{fw.name}</h2>
                    <span className="mono text-xs text-primary">v{fw.version}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{fw.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{fw.items.length}</div>
                  <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">controls</div>
                </div>
              </header>
              <div className="divide-y divide-border/40">
                {Object.entries(byCategory).map(([cat, list]) => (
                  <section key={cat} className="px-6 py-5">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{cat}</h3>
                    <ul className="grid gap-2 md:grid-cols-2">
                      {list.map((it) => (
                        <li key={it.id} className="flex items-start gap-3 rounded-md border border-border/40 bg-background/40 p-3">
                          <span
                            className="mono mt-0.5 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest"
                            style={{ backgroundColor: `${SEV_COLOR[it.severity]}20`, color: SEV_COLOR[it.severity] }}
                          >{it.severity}</span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold">{it.title}</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">{it.description}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}
