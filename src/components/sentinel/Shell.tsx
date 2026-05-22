import { Link } from "@tanstack/react-router";
import { LayoutDashboard, ClipboardCheck, BookOpen, FileText } from "lucide-react";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
      <header className="relative border-b border-border/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-primary to-accent text-primary-foreground glow-primary">
              <span className="absolute inset-1 rounded-sm border border-primary-foreground/30" />
              <div className="relative h-2 w-2 rounded-full bg-primary-foreground" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight">SentinelKit</div>
              <div className="mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Security Audit Toolkit</div>
            </div>
          </Link>
          <nav className="flex items-center gap-1 text-xs font-medium">
            <NavLink to="/" icon={<LayoutDashboard className="h-3.5 w-3.5" />} label="Dashboard" />
            <NavLink to="/audits" icon={<ClipboardCheck className="h-3.5 w-3.5" />} label="Audits" />
            <NavLink to="/frameworks" icon={<BookOpen className="h-3.5 w-3.5" />} label="Frameworks" />
            <NavLink to="/reports" icon={<FileText className="h-3.5 w-3.5" />} label="Reports" />
          </nav>
        </div>
      </header>
      <main className="relative mx-auto max-w-7xl px-6 py-10">{children}</main>
      <footer className="relative border-t border-border/60 py-6 text-center mono text-[11px] text-muted-foreground">
        SentinelKit · Local audit data · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function NavLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-muted-foreground transition hover:text-foreground"
      activeOptions={{ exact: to === "/" }}
      activeProps={{ className: "border-primary/40 bg-primary/10 text-primary" }}
    >
      {icon}
      {label}
    </Link>
  );
}
