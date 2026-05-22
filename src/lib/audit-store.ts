import { FRAMEWORKS, SEVERITY_WEIGHT, type Status, type Severity } from "./frameworks";

export interface AuditItemState {
  status: Status;
  notes: string;
  evidence: string;
}

export interface Audit {
  id: string;
  name: string;
  organization: string;
  scope: string;
  auditor: string;
  target?: string; // legacy compat
  frameworkId: string;
  createdAt: number;
  updatedAt: number;
  items: Record<string, AuditItemState>;
}

const KEY = "sentinel.audits.v1";

function read(): Audit[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
function write(audits: Audit[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(audits));
  window.dispatchEvent(new Event("sentinel:audits"));
}

export const auditStore = {
  list(): Audit[] {
    return read().sort((a, b) => b.updatedAt - a.updatedAt);
  },
  get(id: string): Audit | undefined {
    return read().find((a) => a.id === id);
  },
  create(input: { name: string; organization?: string; scope?: string; auditor: string; frameworkId: string }): Audit {
    const audit: Audit = {
      id: crypto.randomUUID(),
      name: input.name,
      organization: input.organization || "",
      scope: input.scope || "",
      auditor: input.auditor,
      frameworkId: input.frameworkId,
      target: input.scope || "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      items: {},
    };
    const all = read();
    all.push(audit);
    write(all);
    return audit;
  },
  update(id: string, patch: Partial<Audit>) {
    const all = read();
    const i = all.findIndex((a) => a.id === id);
    if (i === -1) return;
    all[i] = { ...all[i], ...patch, updatedAt: Date.now() };
    write(all);
  },
  setItem(id: string, itemId: string, state: Partial<AuditItemState>) {
    const all = read();
    const i = all.findIndex((a) => a.id === id);
    if (i === -1) return;
    const current = all[i].items[itemId] || { status: "pending" as Status, notes: "", evidence: "" };
    all[i].items[itemId] = { ...current, ...state };
    all[i].updatedAt = Date.now();
    write(all);
  },
  remove(id: string) {
    write(read().filter((a) => a.id !== id));
  },
  loadDemo() {
    const fw = FRAMEWORKS.find((f) => f.id === "owasp-top-10")!;
    const demo: Audit = {
      id: crypto.randomUUID(),
      name: "Q2 Web Platform Audit",
      organization: "Acme Corp",
      scope: "Customer-facing web application and public API.",
      auditor: "Internal Security Team",
      target: "Customer-facing web application and public API.",
      frameworkId: fw.id,
      createdAt: Date.now() - 86400000 * 3,
      updatedAt: Date.now() - 3600000,
      items: {},
    };
    const pattern: Status[] = ["pass", "pass", "pass", "fail", "pass", "pass", "pending", "pass", "fail", "pass", "pass", "pending", "na", "pass", "fail"];
    fw.items.forEach((it, i) => {
      demo.items[it.id] = { status: pattern[i] || "pending", notes: pattern[i] === "fail" ? "Remediation required; ticket opened with engineering." : "", evidence: pattern[i] === "pass" ? "Verified via runtime check + code review." : "" };
    });
    const all = read();
    all.push(demo);
    write(all);
  },
  subscribe(cb: () => void) {
    const handler = () => cb();
    window.addEventListener("sentinel:audits", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("sentinel:audits", handler);
      window.removeEventListener("storage", handler);
    };
  },
};

export function computeScore(audit: Audit) {
  const fw = FRAMEWORKS.find((f) => f.id === audit.frameworkId);
  if (!fw) return { pass: 0, fail: 0, pending: 0, na: 0, total: 0, score: 0, riskScore: 0 };
  let pass = 0, fail = 0, pending = 0, na = 0;
  let weightedTotal = 0, weightedPass = 0, risk = 0;
  for (const item of fw.items) {
    const s = audit.items[item.id]?.status || "pending";
    const w = SEVERITY_WEIGHT[item.severity as Severity];
    if (s !== "na") {
      weightedTotal += w;
      if (s === "pass") weightedPass += w;
      if (s === "fail") risk += w;
    }
    if (s === "pass") pass++;
    else if (s === "fail") fail++;
    else if (s === "na") na++;
    else pending++;
  }
  const score = weightedTotal === 0 ? 0 : Math.round((weightedPass / weightedTotal) * 100);
  const maxRisk = fw.items.reduce((sum, it) => sum + SEVERITY_WEIGHT[it.severity], 0);
  const riskScore = Math.round((risk / maxRisk) * 100);
  return { pass, fail, pending, na, total: fw.items.length, score, riskScore };
}
