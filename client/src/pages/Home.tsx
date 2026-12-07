import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Bot,
  BrainCircuit,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  ClipboardList,
  Cloud,
  Code2,
  Download,
  FileBarChart,
  FileSearch,
  Fingerprint,
  Globe2,
  HelpCircle,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  Moon,
  Network,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Sun,
  TerminalSquare,
  Upload,
  X,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";

type View = "overview" | "recon" | "threats" | "phishing" | "evidence" | "story" | "reports" | "mentor";
type Severity = "Critical" | "High" | "Medium" | "Low";

type Scan = {
  id: string;
  target: string;
  type: string;
  status: "Completed" | "In progress" | "Queued";
  findings: number;
  time: string;
};

const navItems: { id: View; label: string; caption: string; icon: typeof LayoutDashboard; pro?: boolean }[] = [
  { id: "overview", label: "Command center", caption: "Overview", icon: LayoutDashboard },
  { id: "recon", label: "Smart Recon", caption: "Authorized discovery", icon: Radar },
  { id: "threats", label: "Threat Detective", caption: "Findings & context", icon: Fingerprint, pro: true },
  { id: "phishing", label: "Phishing Hunter", caption: "Signal analysis", icon: ShieldAlert, pro: true },
  { id: "evidence", label: "Evidence Analyzer", caption: "Logs & timelines", icon: FileSearch, pro: true },
  { id: "story", label: "Attack Story", caption: "MITRE mapping", icon: Network, pro: true },
  { id: "reports", label: "Report studio", caption: "Export & share", icon: FileBarChart, pro: true },
  { id: "mentor", label: "Cyber Mentor", caption: "Analyst copilot", icon: Bot, pro: true },
];

const findingData = [
  { name: "Critical", value: 3, color: "#fb7185" },
  { name: "High", value: 12, color: "#fb923c" },
  { name: "Medium", value: 28, color: "#facc15" },
  { name: "Low", value: 41, color: "#22d3ee" },
];

const activityData = [
  { day: "Mon", findings: 14, scans: 5 },
  { day: "Tue", findings: 21, scans: 7 },
  { day: "Wed", findings: 18, scans: 8 },
  { day: "Thu", findings: 31, scans: 9 },
  { day: "Fri", findings: 24, scans: 6 },
  { day: "Sat", findings: 36, scans: 12 },
  { day: "Sun", findings: 29, scans: 10 },
];

const initialScans: Scan[] = [
  { id: "SCN-0842", target: "acme-labs.io", type: "Surface discovery", status: "Completed", findings: 18, time: "12 min ago" },
  { id: "SCN-0841", target: "172.16.4.0/24", type: "Port & service", status: "Completed", findings: 9, time: "Yesterday" },
  { id: "SCN-0840", target: "portal.acme-labs.io", type: "Technology map", status: "Completed", findings: 4, time: "Yesterday" },
  { id: "SCN-0839", target: "staging.acme-labs.io", type: "Surface discovery", status: "In progress", findings: 0, time: "2 days ago" },
];

const findings = [
  { id: "VULN-218", title: "Exposed admin console", asset: "admin.acme-labs.io", severity: "Critical" as Severity, cve: "CWE-284", score: "9.8", status: "Needs triage" },
  { id: "VULN-217", title: "Outdated OpenSSL version", asset: "api.acme-labs.io:443", severity: "High" as Severity, cve: "CVE-2024-5535", score: "8.1", status: "Open" },
  { id: "VULN-216", title: "Missing SPF enforcement", asset: "acme-labs.io", severity: "Medium" as Severity, cve: "DNS-HARDENING", score: "5.4", status: "Open" },
  { id: "VULN-215", title: "Verbose server headers", asset: "cdn.acme-labs.io", severity: "Low" as Severity, cve: "CWE-200", score: "2.7", status: "Accepted" },
];

const storyNodes = [
  { label: "External signal", text: "Spearphishing attachment", tactic: "Initial Access", color: "rose", position: "left" },
  { label: "Execution", text: "User execution", tactic: "Execution", color: "orange", position: "mid" },
  { label: "Discovery", text: "Network service scanning", tactic: "Discovery", color: "yellow", position: "mid" },
  { label: "Lateral move", text: "Remote services", tactic: "Lateral Movement", color: "cyan", position: "right" },
];

function severityClass(severity: Severity) {
  return {
    Critical: "severity-critical",
    High: "severity-high",
    Medium: "severity-medium",
    Low: "severity-low",
  }[severity];
}

function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "cyan" | "violet" | "green" | "amber" | "red" }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function StatCard({ label, value, meta, icon: Icon, accent, trend }: { label: string; value: string; meta: string; icon: typeof Activity; accent: string; trend?: string }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${accent}`}><Icon size={18} /></div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{meta}</small></div>
      {trend && <div className="stat-trend"><ArrowRight size={14} /> {trend}</div>}
    </div>
  );
}

function EmptyState({ icon: Icon, title, body, action }: { icon: typeof Activity; title: string; body: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={21} /></div><h3>{title}</h3><p>{body}</p>{action}</div>;
}

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = useState<View>("overview");
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [plan] = useState<"free" | "pro">("free");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [scanOpen, setScanOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [activeInvestigation, setActiveInvestigation] = useState("Acme Labs / External Surface");
  const [search, setSearch] = useState("");
  const [scans, setScans] = useState(initialScans);
  const [scanTarget, setScanTarget] = useState("");
  const [scopeConfirmed, setScopeConfirmed] = useState(false);
  const [scanRunning, setScanRunning] = useState(false);
  const [phishingInput, setPhishingInput] = useState("");
  const [phishingAnalyzed, setPhishingAnalyzed] = useState(false);
  const [evidenceText, setEvidenceText] = useState("");
  const [evidenceAnalyzed, setEvidenceAnalyzed] = useState(false);
  const [mentorInput, setMentorInput] = useState("");
  const [mentorMessages, setMentorMessages] = useState<{ from: "user" | "ai"; text: string }[]>([
    { from: "ai", text: "Investigation context loaded. Ask me to explain a finding, walk through evidence, or draft a remediation step." },
  ]);

  const filteredScans = useMemo(() => scans.filter(scan => `${scan.target} ${scan.type} ${scan.id}`.toLowerCase().includes(search.toLowerCase())), [scans, search]);

  const submitScan = () => {
    if (!scanTarget.trim()) return toast.error("Add an authorized domain or IP range first.");
    if (!scopeConfirmed) return toast.error("Confirm that you own or are authorized to assess this scope.");
    setScanRunning(true);
    setTimeout(() => {
      setScans(current => [{ id: `SCN-${845 + current.length}`, target: scanTarget.trim(), type: "Surface discovery", status: "In progress", findings: 0, time: "Just now" }, ...current]);
      setScanRunning(false);
      setScanOpen(false);
      setScanTarget("");
      setScopeConfirmed(false);
      setView("recon");
      toast.success("Scan queued", { description: "Live scanner is not configured; this item is clearly marked in the queue." });
    }, 650);
  };

  const downloadReport = () => {
    const report = `PHANTOM X SECURITY ASSESSMENT\n\nInvestigation: ${activeInvestigation}\nGenerated: ${new Date().toISOString()}\nData status: Demo fixture — validate against live evidence before distribution.\n\nExecutive summary\nThe workspace currently tracks 84 findings across the selected investigation. Three critical items require immediate triage.\n\nTop findings\n${findings.map(item => `- ${item.severity}: ${item.title} (${item.asset})`).join("\n")}\n\nRemediation\nValidate exposure, preserve evidence, confirm scope, and route verified remediation owners.\n`;
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "phantom-x-assessment.txt";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Report draft exported");
  };

  const analyzePhishing = () => {
    if (!phishingInput.trim()) return toast.error("Paste a URL or message sample to analyze.");
    setPhishingAnalyzed(true);
    toast.success("Signal analysis complete", { description: "Assessment is heuristic and should be corroborated with headers and reputation sources." });
  };

  const analyzeEvidence = () => {
    if (!evidenceText.trim()) return toast.error("Paste log evidence to begin.");
    setEvidenceAnalyzed(true);
    toast.success("Evidence timeline generated");
  };

  const sendMentor = () => {
    if (!mentorInput.trim()) return;
    const message = mentorInput.trim();
    setMentorMessages(current => [...current, { from: "user", text: message }, { from: "ai", text: `For “${message}”, start with the evidence chain: identify the observable, validate its source and timestamp, then map it to a technique only when the signal supports that confidence level. In this workspace, that conclusion is advisory until corroborated.` }]);
    setMentorInput("");
  };

  const selectView = (item: (typeof navItems)[number]) => {
    if (item.pro && plan !== "pro") {
      setUpgradeOpen(true);
      return;
    }
    setView(item.id);
  };

  const renderOverview = () => (
    <>
      <SectionHeading eyebrow="Operational overview / 07 Dec 2026" title="Command center" description="A fast read on your active investigation surface." action={<button className="button button-primary" onClick={() => setScanOpen(true)}><Zap size={16} /> Quick scan</button>} />
      <div className="status-banner"><div className="live-dot" /><div><strong>Workspace nominal</strong><span>Demo data is active · live connectors require configuration</span></div><Pill tone="violet">SAFE MODE</Pill><button className="text-button" onClick={() => setView("recon")}>Configure integrations <ChevronRight size={14} /></button></div>
      <div className="stats-grid">
        <StatCard label="Security scans" value="128" meta="+18% this month" icon={Radar} accent="stat-cyan" trend="View history" />
        <StatCard label="Discovered assets" value="342" meta="Across 6 scopes" icon={Globe2} accent="stat-violet" trend="Asset inventory" />
        <StatCard label="Open findings" value="84" meta="3 critical · 12 high" icon={ShieldAlert} accent="stat-rose" trend="Triage now" />
        <StatCard label="Risk score" value="68/100" meta="Moderate exposure" icon={Activity} accent="stat-amber" trend="-6 vs last week" />
      </div>
      <div className="dashboard-grid">
        <div className="panel chart-panel large-panel"><div className="panel-head"><div><span className="panel-kicker">Activity signal</span><h2>Findings over time</h2></div><Pill tone="cyan">Last 7 days</Pill></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activityData}><defs><linearGradient id="findingsGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.42} /><stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#283040" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="day" stroke="#697387" tickLine={false} axisLine={false} /><YAxis stroke="#697387" tickLine={false} axisLine={false} width={28} /><Tooltip contentStyle={{ background: "#121722", border: "1px solid #2f3a4d", borderRadius: 10, color: "#e8edf5" }} /><Area type="monotone" dataKey="findings" stroke="#a78bfa" strokeWidth={2.5} fill="url(#findingsGradient)" /><Area type="monotone" dataKey="scans" stroke="#22d3ee" strokeWidth={2} fill="transparent" /></AreaChart></ResponsiveContainer></div><div className="legend-row"><span><i className="legend-dot violet" /> Findings</span><span><i className="legend-dot cyan" /> Scans completed</span><span className="legend-note">Total findings: 84</span></div></div>
        <div className="panel risk-panel"><div className="panel-head"><div><span className="panel-kicker">Exposure profile</span><h2>Risk distribution</h2></div><button className="icon-button"><RefreshCw size={15} /></button></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={findingData} dataKey="value" innerRadius={72} outerRadius={98} paddingAngle={4} stroke="none">{findingData.map(entry => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={{ background: "#121722", border: "1px solid #2f3a4d", borderRadius: 10, color: "#e8edf5" }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>84</strong><span>findings</span></div></div><div className="severity-list">{findingData.map(item => <div key={item.name}><span><i className="severity-dot" style={{ background: item.color }} />{item.name}</span><strong>{item.value}</strong></div>)}</div></div>
        <div className="panel table-panel"><div className="panel-head"><div><span className="panel-kicker">Latest operations</span><h2>Scan history</h2></div><button className="text-button" onClick={() => setView("recon")}>Open history <ArrowRight size={14} /></button></div><div className="table-wrap"><table><thead><tr><th>Scan ID</th><th>Target</th><th>Type</th><th>Status</th><th>Findings</th><th>When</th></tr></thead><tbody>{filteredScans.slice(0, 4).map(scan => <tr key={scan.id}><td className="mono">{scan.id}</td><td className="target-cell"><span className="target-mark"><Globe2 size={13} /></span>{scan.target}</td><td>{scan.type}</td><td><span className={`status ${scan.status.toLowerCase().replace(" ", "-")}`}><i />{scan.status}</span></td><td className="finding-count">{scan.findings || "—"}</td><td className="muted">{scan.time}</td></tr>)}</tbody></table></div></div>
        <div className="panel activity-panel"><div className="panel-head"><div><span className="panel-kicker">Investigation stream</span><h2>Recent activity</h2></div><Pill tone="green">Live</Pill></div><div className="activity-list"><div><span className="activity-icon cyan"><Check size={14} /></span><p><strong>Recon completed</strong><small>acme-labs.io returned 42 assets</small></p><time>12m</time></div><div><span className="activity-icon rose"><AlertTriangle size={14} /></span><p><strong>Critical finding opened</strong><small>Exposed admin console · VULN-218</small></p><time>28m</time></div><div><span className="activity-icon violet"><BrainCircuit size={14} /></span><p><strong>AI evidence summary ready</strong><small>12 observations grouped into 3 signals</small></p><time>1h</time></div><div><span className="activity-icon amber"><ClipboardList size={14} /></span><p><strong>Report draft updated</strong><small>Executive summary is ready for review</small></p><time>3h</time></div></div></div>
      </div>
    </>
  );

  const renderRecon = () => (
    <><SectionHeading eyebrow="Authorized discovery" title="Smart Recon" description="Build an evidence-backed asset inventory without leaving your approved scope." action={<button className="button button-primary" onClick={() => setScanOpen(true)}><Plus size={16} /> New scan</button>} /><div className="recon-grid"><div className="panel recon-hero"><div className="hero-grid" /><div className="hero-content"><Pill tone="cyan">SCOPE CONTROL ENABLED</Pill><h2>Know the surface<br /><span>before it knows you.</span></h2><p>Connect Nmap, DNS, and technology fingerprinting through the backend. Until then, PHANTOM X keeps scan requests in a clearly labeled demo queue.</p><button className="button button-primary" onClick={() => setScanOpen(true)}><Radar size={16} /> Start authorized scan</button></div><div className="scope-stat"><span>Current scope</span><strong>acme-labs.io</strong><small>Last validated 12 min ago</small></div></div><div className="panel integrations-panel"><div className="panel-head"><div><span className="panel-kicker">Backend readiness</span><h2>Integrations</h2></div><Settings2 size={16} className="muted" /></div><div className="integration-row"><span className="integration-icon"><TerminalSquare size={16} /></span><div><strong>Nmap / service discovery</strong><small>Server connector not configured</small></div><Pill tone="amber">Setup needed</Pill></div><div className="integration-row"><span className="integration-icon"><Cloud size={16} /></span><div><strong>NVD vulnerability API</strong><small>Backend secret required</small></div><Pill tone="amber">Setup needed</Pill></div><div className="integration-row"><span className="integration-icon"><Network size={16} /></span><div><strong>MITRE ATT&CK</strong><small>Local technique taxonomy</small></div><Pill tone="green">Available</Pill></div><button className="button button-secondary full" onClick={() => toast.info("Integration settings are prepared for the next backend pass.")}>Open integration settings <ArrowRight size={14} /></button></div></div><div className="panel table-panel"><div className="panel-head"><div><span className="panel-kicker">Evidence index</span><h2>Asset inventory</h2></div><div className="panel-actions"><div className="search-box"><Search size={15} /><input placeholder="Filter scans" value={search} onChange={event => setSearch(event.target.value)} /></div><button className="icon-button" onClick={() => toast.success("CSV export queued")}><Download size={15} /></button></div></div><div className="table-wrap"><table><thead><tr><th>Scan ID</th><th>Scope</th><th>Scan type</th><th>Status</th><th>Findings</th><th>Created</th></tr></thead><tbody>{filteredScans.map(scan => <tr key={scan.id}><td className="mono">{scan.id}</td><td className="target-cell"><span className="target-mark"><Globe2 size={13} /></span>{scan.target}</td><td>{scan.type}</td><td><span className={`status ${scan.status.toLowerCase().replace(" ", "-")}`}><i />{scan.status}</span></td><td className="finding-count">{scan.findings || "—"}</td><td className="muted">{scan.time}</td></tr>)}</tbody></table></div></div></>
  );

  const renderThreats = () => (
    <><SectionHeading eyebrow="Evidence & context" title="AI Threat Detective" description="Turn technical findings into a decision-ready narrative. Conclusions remain advisory until corroborated." action={<Pill tone="violet"><Sparkles size={13} /> AI analysis · demo</Pill>} /><div className="threats-grid"><div className="panel table-panel"><div className="panel-head"><div><span className="panel-kicker">Priority queue</span><h2>Open findings</h2></div><div className="search-box"><Search size={15} /><input placeholder="Search findings" /></div></div><div className="finding-cards">{findings.map(item => <button className="finding-card" key={item.id} onClick={() => toast.info(`${item.id} selected`, { description: "Evidence panel ready for analyst review." })}><div className={`severity-badge ${severityClass(item.severity)}`}>{item.severity}</div><div className="finding-main"><div><strong>{item.title}</strong><span>{item.asset}</span></div><div className="finding-meta"><Pill tone="neutral">{item.cve}</Pill><span className="cvss">CVSS {item.score}</span><ChevronRight size={16} /></div></div><span className="finding-status">{item.status}</span></button>)}</div></div><div className="panel explanation-panel"><div className="panel-head"><div><span className="panel-kicker">Selected finding</span><h2>Exposed admin console</h2></div><Pill tone="red">Critical · 9.8</Pill></div><div className="evidence-box"><div className="evidence-label"><CircleDot size={13} /> Technical evidence</div><code>GET /admin → 200 OK<br />Server: nginx/1.18.0<br />Auth: not detected<br />Source: SCN-0842 · 12 min ago</code></div><h3>What this could mean</h3><p>An internet-reachable administrative surface appears to respond without an observed authentication challenge. This is a high-confidence exposure signal, not proof of compromise.</p><h3>Recommended next steps</h3><ol><li>Validate the endpoint owner and intended exposure.</li><li>Preserve the scan request and response as evidence.</li><li>Restrict access or require strong authentication.</li></ol><button className="button button-secondary full" onClick={() => setView("reports")}>Add to report <ArrowRight size={14} /></button></div></div></>
  );

  const renderPhishing = () => (
    <><SectionHeading eyebrow="Signal analysis" title="Phishing Hunter" description="Analyze suspicious URLs and message text without executing attachments or files." action={<Pill tone="green"><LockKeyhole size={13} /> No file execution</Pill>} /><div className="tool-grid"><div className="panel form-panel"><div className="panel-head"><div><span className="panel-kicker">Safe intake</span><h2>Submit a suspicious sample</h2></div><ShieldCheck size={18} className="accent-cyan" /></div><label>URL or email text<textarea value={phishingInput} onChange={event => { setPhishingInput(event.target.value); setPhishingAnalyzed(false); }} placeholder="Paste a URL, email body, or headers…" rows={8} /></label><div className="helper-row"><LockKeyhole size={13} /> Files are not executed. Reputation lookups require a configured backend connector.</div><button className="button button-primary" onClick={analyzePhishing}><ShieldAlert size={16} /> Analyze signal</button></div><div className="panel analysis-panel">{!phishingAnalyzed ? <EmptyState icon={ShieldAlert} title="Awaiting sample" body="Submit a URL or message to see heuristic indicators, impersonation signals, and recommended verification steps." /> : <><div className="analysis-score"><div><span className="panel-kicker">Heuristic risk</span><strong>Elevated</strong><p>Confidence: moderate · corroborate before action</p></div><div className="risk-meter"><span style={{ width: "68%" }} /></div></div><div className="signal-list"><div><span className="signal-pass"><Check size={13} /></span><p><strong>Pattern scan complete</strong><small>Input normalized without executing content.</small></p><Pill tone="green">Clear</Pill></div><div><span className="signal-warn"><AlertTriangle size={13} /></span><p><strong>Impersonation signal</strong><small>Brand-like language or lookalike domain detected.</small></p><Pill tone="amber">Review</Pill></div><div><span className="signal-warn"><AlertTriangle size={13} /></span><p><strong>Reputation lookup</strong><small>Configure a reputation provider for live corroboration.</small></p><Pill tone="amber">Unconfigured</Pill></div></div><div className="callout violet-callout"><Sparkles size={16} /><p><strong>Analyst guidance</strong><br />Do not click, reply, or upload credentials. Verify the sender through a known-good channel and preserve headers for investigation.</p></div></>}</div></div></>
  );

  const renderEvidence = () => (
    <><SectionHeading eyebrow="Logs & timelines" title="Digital Evidence Analyzer" description="Find suspicious authentication patterns and build a defensible investigation timeline." action={<button className="button button-secondary" onClick={() => toast.info("Upload pipeline is ready for validated log files.")}><Upload size={16} /> Upload log</button>} /><div className="tool-grid evidence-grid"><div className="panel form-panel"><div className="panel-head"><div><span className="panel-kicker">Read-only intake</span><h2>Paste system log evidence</h2></div><FileSearch size={18} className="accent-violet" /></div><label>Log lines<textarea value={evidenceText} onChange={event => { setEvidenceText(event.target.value); setEvidenceAnalyzed(false); }} placeholder={'2026-12-07T20:42:11Z sshd[441]: Failed password for root from 185.73.22.10\n2026-12-07T20:42:19Z sshd[441]: Failed password for root from 185.73.22.10\n2026-12-07T20:48:03Z sshd[441]: Accepted publickey for analyst from 10.0.4.12'} rows={10} /></label><div className="helper-row"><LockKeyhole size={13} /> Uploaded files are validated and analyzed as text; binaries are not executed.</div><button className="button button-primary" onClick={analyzeEvidence}><FileSearch size={16} /> Build timeline</button></div><div className="panel timeline-panel">{!evidenceAnalyzed ? <EmptyState icon={Activity} title="No evidence loaded" body="Paste log lines or upload a validated text log to identify repeated failures, unusual IPs, and suspicious login timing." /> : <><div className="timeline-summary"><div><span className="panel-kicker">Investigation timeline</span><h2>3 signals extracted</h2></div><Pill tone="amber">Review required</Pill></div><div className="timeline"><div className="timeline-item"><span className="timeline-dot rose" /><div><time>20:42:11 UTC</time><strong>Repeated failed authentication</strong><p>Root login attempt observed from <code>185.73.22.10</code>.</p></div></div><div className="timeline-item"><span className="timeline-dot amber" /><div><time>20:42:19 UTC</time><strong>Same source repeated</strong><p>Second failed attempt inside an 8 second window.</p></div></div><div className="timeline-item"><span className="timeline-dot cyan" /><div><time>20:48:03 UTC</time><strong>Successful analyst login</strong><p>Accepted public key from internal address <code>10.0.4.12</code>.</p></div></div></div><div className="callout amber-callout"><AlertTriangle size={16} /><p><strong>Confidence note</strong><br />The pattern is suspicious, not confirmation of intrusion. Correlate with identity provider, firewall, and endpoint evidence.</p></div></>}</div></div></>
  );

  const renderStory = () => (
    <><SectionHeading eyebrow="Evidence graph" title="Attack Story Mapper" description="Map supported observations to ATT&CK tactics without overstating what the evidence proves." action={<Pill tone="cyan"><Network size={13} /> ATT&CK taxonomy · local</Pill>} /><div className="panel story-panel"><div className="story-toolbar"><div><span className="panel-kicker">Investigation / {activeInvestigation}</span><h2>Possible attack flow</h2></div><div className="panel-actions"><Pill tone="amber">Confidence: moderate</Pill><button className="button button-secondary" onClick={() => toast.success("Story snapshot saved to investigation")}>Save snapshot</button></div></div><div className="story-canvas"><div className="canvas-grid" />{storyNodes.map((node, index) => <div className={`story-node node-${index}`} key={node.label}><div className={`node-ring ${node.color}`}><CircleDot size={16} /></div><div className="node-copy"><span>{node.tactic}</span><strong>{node.text}</strong><small>{node.label} · evidence linked</small></div>{index < storyNodes.length - 1 && <div className="node-connector"><ArrowRight size={18} /></div>}</div>)}</div><div className="story-footer"><div><span className="panel-kicker">Analyst note</span><p>Flow shows a hypothesis linking available signals. No attack is labeled confirmed without sufficient evidence.</p></div><div className="confidence-legend"><span><i className="legend-dot cyan" /> observed</span><span><i className="legend-dot amber" /> inferred</span><span><i className="legend-dot rose" /> needs corroboration</span></div></div></div><div className="tactic-row">{["Initial Access", "Execution", "Persistence", "Privilege Escalation", "Lateral Movement", "Discovery"].map((item, index) => <div className={`tactic-chip ${index < 4 ? "active" : ""}`} key={item}><span>0{index + 1}</span>{item}<ChevronRight size={14} /></div>)}</div></>
  );

  const renderReports = () => (
    <><SectionHeading eyebrow="Deliverable workspace" title="Report studio" description="Assemble an executive-ready security report from the current investigation context." action={<button className="button button-primary" onClick={downloadReport}><Download size={16} /> Export draft</button>} /><div className="report-grid"><div className="panel report-preview"><div className="report-cover"><div className="report-mark"><span>PX</span></div><Pill tone="violet">DRAFT · DEMO DATA</Pill><h2>Security assessment</h2><p>{activeInvestigation}</p><div className="report-cover-meta"><span>Prepared by <strong>PHANTOM X</strong></span><span>07 DEC 2026</span></div></div><div className="report-outline"><div className="outline-active"><span>01</span><div><strong>Executive summary</strong><small>Risk posture and key decisions</small></div><Check size={15} /></div>{["Assessment scope", "Methodology", "Discovered assets", "Vulnerability details", "Evidence & timeline", "Remediation plan"].map((item, index) => <div key={item}><span>0{index + 2}</span><div><strong>{item}</strong><small>{index < 3 ? "Ready for review" : "Uses current workspace context"}</small></div><ChevronRight size={15} /></div>)}</div></div><div className="panel report-details"><div className="panel-head"><div><span className="panel-kicker">Section preview</span><h2>Executive summary</h2></div><Pill tone="amber">Draft</Pill></div><div className="report-copy"><p>PHANTOM X identified <strong>84 findings</strong> across the selected investigation, including <strong>3 critical</strong> and <strong>12 high</strong> severity observations. The most urgent signal is an internet-reachable administrative console where an authentication challenge was not observed.</p><p>This draft is based on demo fixture data and must be validated against live evidence before distribution. Recommended action is to confirm ownership, restrict exposure, and preserve request/response evidence for triage.</p></div><div className="report-metrics"><div><span>Risk score</span><strong>68<span>/100</span></strong></div><div><span>Critical</span><strong className="text-rose">03</strong></div><div><span>Assets</span><strong>342</strong></div></div><button className="button button-secondary full" onClick={() => toast.info("Report editor is ready for the next section.")}>Continue editing <ArrowRight size={14} /></button></div></div></>
  );

  const renderMentor = () => (
    <><SectionHeading eyebrow="Analyst copilot" title="Cyber Mentor" description="Ask about findings, investigation concepts, or safe next steps in the current context." action={<Pill tone="violet"><Bot size={13} /> Context aware</Pill>} /><div className="mentor-layout"><div className="panel mentor-panel"><div className="mentor-head"><div className="mentor-avatar"><Bot size={18} /></div><div><strong>PHANTOM Mentor</strong><span>Grounded in {activeInvestigation}</span></div><span className="mentor-status"><i /> Ready</span></div><div className="message-list">{mentorMessages.map((message, index) => <div className={`message ${message.from}`} key={`${message.from}-${index}`}><div className="message-avatar">{message.from === "ai" ? <Bot size={14} /> : "AM"}</div><p>{message.text}</p></div>)}</div><div className="mentor-input"><input value={mentorInput} onChange={event => setMentorInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter") sendMentor(); }} placeholder="Ask about the current investigation…" /><button className="button button-primary" onClick={sendMentor}><Send size={15} /> Ask</button></div><div className="prompt-row"><button onClick={() => setMentorInput("Explain the critical finding in plain language")}>Explain a finding</button><button onClick={() => setMentorInput("What evidence should I collect next?")}>Next evidence</button><button onClick={() => setMentorInput("Help me write a remediation step")}>Draft remediation</button></div></div><div className="panel context-panel"><div className="panel-head"><div><span className="panel-kicker">Current context</span><h2>Investigation brief</h2></div><Settings2 size={16} className="muted" /></div><div className="context-item"><span>Workspace</span><strong>{activeInvestigation}</strong></div><div className="context-item"><span>Signals loaded</span><strong>12 observations</strong></div><div className="context-item"><span>Primary risk</span><strong className="text-rose">Exposed admin console</strong></div><div className="callout violet-callout"><Sparkles size={16} /><p><strong>Mentor boundary</strong><br />Guidance is educational and contextual. It does not replace authorization, evidence review, or a qualified security assessment.</p></div></div></div></>
  );

  const renderView = () => {
    switch (view) {
      case "recon": return renderRecon();
      case "threats": return renderThreats();
      case "phishing": return renderPhishing();
      case "evidence": return renderEvidence();
      case "story": return renderStory();
      case "reports": return renderReports();
      case "mentor": return renderMentor();
      default: return renderOverview();
    }
  };

  return (
    <div className={`app-shell ${sidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"}`}>
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><span /><span /></div><div className="brand-copy"><strong>PHANTOM <em>X</em></strong><small>SECURITY INTELLIGENCE</small></div><button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar"><Menu size={17} /></button></div>
        <div className="workspace-picker"><div className="workspace-avatar">AL</div><div className="workspace-copy"><span>Investigation</span><strong>{activeInvestigation}</strong></div><ChevronDown size={14} /></div>
        <nav className="nav-list">{navItems.map(item => { const Icon = item.icon; return <button className={`nav-item ${view === item.id ? "active" : ""}`} key={item.id} onClick={() => selectView(item)}><Icon size={18} /><span><strong>{item.label}</strong><small>{item.caption}</small></span>{item.pro ? <b className="nav-pro">PRO</b> : item.id === "threats" && <b className="nav-badge">3</b>}</button>; })}</nav>
        <div className="sidebar-bottom"><button className="plan-card" onClick={() => setUpgradeOpen(true)}><div className="plan-top"><span><Sparkles size={12} /> CURRENT PLAN</span><Pill tone="violet">FREE</Pill></div><strong>Unlock analyst workflows</strong><small>AI triage, reports & mentor</small><div className="plan-progress"><span /></div><em>Upgrade to Pro <ArrowRight size={12} /></em></button><div className="mode-label"><span><CircleDot size={12} /> System status</span><Pill tone="green">Operational</Pill></div><button className="nav-item" onClick={() => toast.info("Settings are prepared for backend connector configuration.")}><Settings2 size={18} /><span><strong>Settings</strong><small>Connectors & access</small></span></button><div className="user-card"><div className="user-avatar">AM</div><div><strong>Alina Malik</strong><small>Security researcher</small></div><MoreDots /></div></div>
      </aside>
      <main className="main-content">
        <header className="topbar"><div className="breadcrumb"><span>PHANTOM X</span><ChevronRight size={14} /><strong>{navItems.find(item => item.id === view)?.label}</strong></div><div className="topbar-actions"><button className="upgrade-button" onClick={() => setUpgradeOpen(true)}><Sparkles size={14} /> Upgrade</button><div className="top-search"><Search size={15} /><input placeholder="Search workspace" value={search} onChange={event => setSearch(event.target.value)} /><kbd>⌘ K</kbd></div><button className="icon-button" onClick={toggleTheme} aria-label="Toggle theme">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button><div className="notification-wrap"><button className="icon-button notification-button" onClick={() => setNotificationOpen(!notificationOpen)}><Bell size={17} /><i /></button>{notificationOpen && <div className="notification-popover"><strong>Notifications</strong><p><span className="notification-dot rose" /> 3 critical findings need triage.</p><p><span className="notification-dot cyan" /> Recon completed for acme-labs.io.</p></div>}</div><div className="top-user">AM</div></div></header>
        <div className="content-scroll"><div className="content-wrap">{renderView()}</div><footer className="app-footer"><span><span className="footer-mark" /> PHANTOM X · evidence before assertion</span><span>v0.1.0 <span className="footer-sep">·</span> Demo data active</span></footer></div>
      </main>
      {scanOpen && <div className="modal-backdrop" onClick={() => setScanOpen(false)}><div className="scan-modal" onClick={event => event.stopPropagation()}><div className="modal-head"><div><span className="panel-kicker">Authorized workflow</span><h2>Start a quick scan</h2></div><button className="icon-button" onClick={() => setScanOpen(false)}><X size={17} /></button></div><div className="safe-callout"><ShieldCheck size={17} /><p><strong>Scope first. Signal second.</strong><br />Only scan systems you own or have explicit permission to assess. PHANTOM X will not bypass scope controls.</p></div><label>Domain or IP range<input value={scanTarget} onChange={event => setScanTarget(event.target.value)} placeholder="e.g. acme-labs.io or 10.0.4.0/24" /></label><label className="checkbox-label"><input type="checkbox" checked={scopeConfirmed} onChange={event => setScopeConfirmed(event.target.checked)} /><span>I confirm this target is authorized for security testing.</span></label><div className="modal-integrations"><div><TerminalSquare size={15} /><span>Scanner connector</span></div><Pill tone="amber">Not configured</Pill></div><div className="modal-actions"><button className="button button-secondary" onClick={() => setScanOpen(false)}>Cancel</button><button className="button button-primary" onClick={submitScan} disabled={scanRunning}>{scanRunning ? <><RefreshCw size={15} className="spin" /> Queueing…</> : <><Radar size={15} /> Queue scan</>}</button></div></div></div>}
      {upgradeOpen && <div className="modal-backdrop" onClick={() => setUpgradeOpen(false)}><div className="upgrade-modal" onClick={event => event.stopPropagation()}><div className="upgrade-glow" /><div className="modal-head"><div><Pill tone="violet"><Sparkles size={13} /> PHANTOM X PRO</Pill><h2>Go from signal to decision.</h2><p>Unlock analyst workflows that turn raw observations into defensible action.</p></div><button className="icon-button" onClick={() => setUpgradeOpen(false)}><X size={17} /></button></div><div className="pricing-card"><div><span className="panel-kicker">Pro workspace</span><div className="price"><strong>$29</strong><span>/ month</span></div><small>For independent researchers and small security teams</small></div><Pill tone="green">7-day trial</Pill></div><div className="pro-features"><div><Check size={14} /> AI Threat Detective with evidence summaries</div><div><Check size={14} /> Phishing and log analysis workflows</div><div><Check size={14} /> Attack Story Mapper and MITRE views</div><div><Check size={14} /> PDF-ready report studio and Cyber Mentor</div><div><Check size={14} /> 500 scan credits per month</div></div><div className="billing-note"><LockKeyhole size={14} /><span>Payments are not connected yet. Stripe checkout must be configured before users can be charged.</span></div><div className="modal-actions"><button className="button button-secondary" onClick={() => setUpgradeOpen(false)}>Maybe later</button><button className="button button-primary" onClick={() => toast.info("Stripe checkout is not configured yet", { description: "Connect Stripe in Settings to activate billing." })}><Sparkles size={15} /> Connect billing</button></div></div></div>}
    </div>
  );
}

function MoreDots() {
  return <span className="more-dots"><span /><span /><span /></span>;
}
