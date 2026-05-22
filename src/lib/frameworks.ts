export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type Status = "pending" | "pass" | "fail" | "na";

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: string;
}

export interface Framework {
  id: string;
  name: string;
  shortName: string;
  version: string;
  description: string;
  items: ChecklistItem[];
}

const owasp: Framework = {
  id: "owasp-top-10",
  name: "OWASP Top 10",
  shortName: "OWASP",
  version: "2021",
  description: "The ten most critical web application security risks.",
  items: [
    { id: "ac-01", title: "Broken Access Control", description: "Verify that access control enforces ownership and least privilege on every request.", severity: "critical", category: "Access Control" },
    { id: "ac-02", title: "Direct Object References (IDOR)", description: "Confirm that object IDs cannot be manipulated to access other users' resources.", severity: "high", category: "Access Control" },
    { id: "cr-01", title: "Cryptographic Failures", description: "Sensitive data is encrypted in transit and at rest using modern algorithms.", severity: "critical", category: "Cryptography" },
    { id: "cr-02", title: "Password Storage", description: "Passwords stored using a strong adaptive hash (bcrypt, argon2, scrypt).", severity: "critical", category: "Cryptography" },
    { id: "in-01", title: "SQL Injection Prevention", description: "All database queries use parameterization or a safe ORM.", severity: "critical", category: "Injection" },
    { id: "in-02", title: "Cross-Site Scripting (XSS)", description: "Output encoding and CSP are in place; no use of dangerouslySetInnerHTML with user data.", severity: "high", category: "Injection" },
    { id: "sd-01", title: "Threat Modeling Performed", description: "Architecture has documented threat model covering trust boundaries.", severity: "medium", category: "Secure Design" },
    { id: "mc-01", title: "Security Headers Configured", description: "HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy set.", severity: "high", category: "Misconfiguration" },
    { id: "mc-02", title: "Default Credentials Removed", description: "No default or sample credentials remain in production.", severity: "critical", category: "Misconfiguration" },
    { id: "vc-01", title: "Dependency Scanning Active", description: "Automated SCA tool runs on every build (npm audit, Snyk, Dependabot).", severity: "high", category: "Vulnerable Components" },
    { id: "au-01", title: "Multi-Factor Authentication", description: "MFA enforced for privileged users and available to all users.", severity: "high", category: "Authentication" },
    { id: "au-02", title: "Session Management", description: "Secure session cookies (HttpOnly, Secure, SameSite); idle and absolute timeouts enforced.", severity: "high", category: "Authentication" },
    { id: "di-01", title: "Software & Data Integrity", description: "CI/CD pipelines verify signed artifacts; no untrusted deserialization.", severity: "medium", category: "Integrity" },
    { id: "lg-01", title: "Security Logging & Monitoring", description: "Auth, access control, and validation events are logged with alerts on anomalies.", severity: "medium", category: "Logging" },
    { id: "nw-01", title: "Server-Side Request Forgery (SSRF)", description: "Outbound destinations allow-listed; private IP ranges denied; URLs validated.", severity: "high", category: "Network" },
  ],
};

const cis: Framework = {
  id: "cis-controls",
  name: "CIS Controls",
  shortName: "CIS",
  version: "8.0",
  description: "Center for Internet Security prioritized controls.",
  items: [
    { id: "cis-01", title: "Inventory of Enterprise Assets", description: "Active and passive discovery of all devices on the network.", severity: "high", category: "Asset Management" },
    { id: "cis-02", title: "Inventory of Software Assets", description: "Authorized software list maintained; unauthorized software detected and removed.", severity: "high", category: "Asset Management" },
    { id: "cis-03", title: "Data Protection", description: "Data classification, encryption at rest and in transit, retention policy enforced.", severity: "critical", category: "Data" },
    { id: "cis-04", title: "Secure Configuration", description: "Hardened baselines for OS, browsers, mobile devices, and network gear.", severity: "high", category: "Configuration" },
    { id: "cis-05", title: "Account Management", description: "Account inventory, dormant disablement, unique IDs for all users.", severity: "high", category: "Identity" },
    { id: "cis-06", title: "Access Control Management", description: "Least privilege enforced; MFA on externally exposed and admin accounts.", severity: "critical", category: "Identity" },
    { id: "cis-07", title: "Continuous Vulnerability Management", description: "Automated scanning with prioritized remediation SLAs.", severity: "high", category: "Vulnerability" },
    { id: "cis-08", title: "Audit Log Management", description: "Centralized logs, retention, time sync, regular review.", severity: "medium", category: "Logging" },
    { id: "cis-09", title: "Email & Browser Protections", description: "DMARC/SPF/DKIM, URL filtering, attachment sandboxing in place.", severity: "medium", category: "Endpoint" },
    { id: "cis-10", title: "Malware Defenses", description: "EDR deployed, auto-update enabled, anti-exploit features active.", severity: "high", category: "Endpoint" },
    { id: "cis-11", title: "Data Recovery", description: "Tested backups, offline copies, documented RPO/RTO.", severity: "high", category: "Resilience" },
    { id: "cis-12", title: "Network Infrastructure Management", description: "Segmentation, secure protocols, change control on network devices.", severity: "medium", category: "Network" },
    { id: "cis-13", title: "Network Monitoring & Defense", description: "Traffic flow logs collected; IDS/IPS in monitoring or blocking mode.", severity: "medium", category: "Network" },
    { id: "cis-14", title: "Security Awareness & Training", description: "Role-based security training delivered at least annually.", severity: "low", category: "People" },
    { id: "cis-15", title: "Service Provider Management", description: "Inventory of third-party providers with documented security expectations.", severity: "medium", category: "Vendor" },
    { id: "cis-16", title: "Application Software Security", description: "SDLC includes secure design review, code analysis, and penetration testing.", severity: "high", category: "AppSec" },
    { id: "cis-17", title: "Incident Response Management", description: "IR plan documented, tested, with defined roles and escalation paths.", severity: "high", category: "Incident" },
    { id: "cis-18", title: "Penetration Testing", description: "External pentest performed annually with remediation tracked to closure.", severity: "medium", category: "Testing" },
  ],
};

const iso: Framework = {
  id: "iso-27001",
  name: "ISO/IEC 27001",
  shortName: "ISO",
  version: "2022",
  description: "Information security management system controls.",
  items: [
    { id: "a5-1", title: "Information Security Policies", description: "Policies defined, approved by management, published, communicated, and reviewed.", severity: "high", category: "Organizational" },
    { id: "a5-7", title: "Threat Intelligence", description: "Information about threats is collected, analyzed, and used to inform security.", severity: "medium", category: "Organizational" },
    { id: "a5-15", title: "Access Control", description: "Rules to control physical and logical access established and enforced.", severity: "critical", category: "Organizational" },
    { id: "a5-23", title: "Cloud Services Security", description: "Acquisition, use, management, and exit from cloud services follow defined policy.", severity: "high", category: "Organizational" },
    { id: "a6-3", title: "Awareness, Education & Training", description: "Personnel receive appropriate awareness education and training updates.", severity: "medium", category: "People" },
    { id: "a6-7", title: "Remote Working", description: "Security measures applied when personnel work remotely.", severity: "medium", category: "People" },
    { id: "a7-2", title: "Physical Entry Controls", description: "Secure areas protected by appropriate entry controls and access points.", severity: "medium", category: "Physical" },
    { id: "a7-4", title: "Physical Security Monitoring", description: "Premises continuously monitored for unauthorized physical access.", severity: "medium", category: "Physical" },
    { id: "a8-1", title: "User Endpoint Devices", description: "Information on user endpoint devices protected.", severity: "high", category: "Technological" },
    { id: "a8-5", title: "Secure Authentication", description: "Secure authentication technologies implemented based on access restrictions.", severity: "critical", category: "Technological" },
    { id: "a8-9", title: "Configuration Management", description: "Configurations of hardware, software, services, and networks established and maintained.", severity: "high", category: "Technological" },
    { id: "a8-12", title: "Data Leakage Prevention", description: "DLP measures applied to systems, networks, and devices processing sensitive data.", severity: "high", category: "Technological" },
    { id: "a8-16", title: "Monitoring Activities", description: "Networks, systems, and applications monitored for anomalous behavior.", severity: "high", category: "Technological" },
    { id: "a8-23", title: "Web Filtering", description: "Access to external websites managed to reduce exposure to malicious content.", severity: "medium", category: "Technological" },
    { id: "a8-24", title: "Use of Cryptography", description: "Rules for effective use of cryptography, including key management, defined.", severity: "critical", category: "Technological" },
    { id: "a8-28", title: "Secure Coding", description: "Secure coding principles applied to software development.", severity: "high", category: "Technological" },
  ],
};

export const FRAMEWORKS: Framework[] = [owasp, cis, iso];
export const getFramework = (id: string) => FRAMEWORKS.find((f) => f.id === id);

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 5, high: 4, medium: 3, low: 2, info: 1,
};
