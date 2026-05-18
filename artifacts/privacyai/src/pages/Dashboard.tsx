import React, { useState } from "react";
import { Link } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import DsarWorkflow from "@/components/DsarWorkflow";
import { useQueryClient } from "@tanstack/react-query";
import { useListHistory, useSaveHistory, useDeleteHistory, getListHistoryQueryKey } from "@workspace/api-client-react";
import { 
  Shield, ArrowLeft, Scan, Database, GitBranch, FileText, 
  LayoutList, CheckCircle, ShieldCheck, FileCheck, CheckCircle2, 
  Loader2, AlertTriangle, AlertCircle, MapPin, Search, ChevronRight, Copy,
  LogOut, History, Trash2, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [activeTool, setActiveTool] = useState("pii");
  const { signOut } = useClerk();
  const { user } = useUser();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const initials = user
    ? (user.firstName?.[0] ?? user.emailAddresses?.[0]?.emailAddress?.[0] ?? "U").toUpperCase()
    : "U";
  const displayName = user?.firstName
    ? user.firstName
    : user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ?? "User";

  const tools = [
    { id: "pii", icon: Scan, title: "PII Scanner", group: "Privacy Tools" },
    { id: "discovery", icon: Database, title: "Data Discovery", badge: "NEW", group: "Privacy Tools" },
    { id: "mapping", icon: GitBranch, title: "Data Mapping", badge: "NEW", group: "Privacy Tools" },
    { id: "ropa", icon: FileText, title: "RoPA Generator", group: "Privacy Tools" },
    { id: "dsar-wf", icon: LayoutList, title: "DSAR Workflow", group: "DSAR" },
    { id: "dsar-res", icon: CheckCircle, title: "DSAR Response", group: "DSAR" },
    { id: "comp-chk", icon: CheckCircle2, title: "Compliance Check", group: "Compliance" },
    { id: "pol-gen", icon: ShieldCheck, title: "Policy Generator", group: "Compliance" },
    { id: "audit", icon: FileCheck, title: "Audit Report", group: "Compliance" },
    { id: "history", icon: History, title: "Saved History", group: "Account" },
  ];

  return (
    <div className="min-h-screen bg-[#06080F] text-[#F0F4FF] flex flex-col font-sans">
      {/* Top Nav */}
      <header className="h-14 border-b border-[#243044] bg-[#0D1117] flex items-center justify-between px-6 z-10 relative">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#3B82F6] flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold tracking-tight">PrivacyAI</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs font-medium text-[#F0F4FF]">{displayName}</span>
            <span className="text-[10px] text-[#5A7090]">Free Trial</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#60A5FA] to-[#8B5CF6] flex items-center justify-center text-white text-xs font-bold select-none">
            {initials}
          </div>
          <div className="h-4 w-px bg-[#243044] hidden sm:block"></div>
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-[#8FA3BF] hover:text-white hover:bg-[#1A2235] hidden sm:flex">
              <ArrowLeft className="w-4 h-4 mr-2" /> Site
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            data-testid="button-sign-out"
            className="text-[#8FA3BF] hover:text-white hover:bg-[#1A2235]"
            onClick={() => signOut({ redirectUrl: basePath || "/" })}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[240px] border-r border-[#243044] bg-[#0D1117] flex flex-col py-4 overflow-y-auto hidden md:flex">
          {["Privacy Tools", "DSAR", "Compliance", "Account"].map(group => (
            <div key={group} className="mb-6 px-3">
              <h4 className="text-xs font-semibold text-[#5A7090] uppercase tracking-wider mb-2 px-3">{group}</h4>
              <nav className="space-y-1">
                {tools.filter(t => t.group === group).map(tool => {
                  const Icon = tool.icon;
                  const isActive = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => setActiveTool(tool.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                        isActive ? "bg-[#1A2235] text-white font-medium" : "text-[#8FA3BF] hover:text-white hover:bg-[#1A2235]/50"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? "text-[#3B82F6]" : "text-[#5A7090]"}`} />
                      <span className="flex-1 text-left">{tool.title}</span>
                      {tool.badge && (
                        <span className="text-[9px] font-bold bg-[#3B82F6]/20 text-[#3B82F6] px-1.5 py-0.5 rounded uppercase">{tool.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-[#06080F] p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            {activeTool === "pii" && <PiiScannerTool />}
            {activeTool === "discovery" && <DataDiscoveryTool />}
            {activeTool === "mapping" && <DataMappingTool />}
            {activeTool === "ropa" && <RopaGeneratorTool />}
            {activeTool === "dsar-wf" && <DsarWorkflow />}
            {activeTool === "dsar-res" && <DsarResponseTool />}
            {activeTool === "comp-chk" && <ComplianceCheckTool />}
            {activeTool === "pol-gen" && <PolicyGeneratorTool />}
            {activeTool === "audit" && <AuditReportTool />}
            {activeTool === "history" && <HistoryTool />}
          </div>
        </main>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// Helpers
// ---------------------------------------------------------

function ToolHeader({ title, description, icon: Icon }: any) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-lg bg-[#1A2235] border border-[#2E3F58]">
          <Icon className="w-5 h-5 text-[#3B82F6]" />
        </div>
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      <p className="text-[#8FA3BF]">{description}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-[#8FA3BF]">
      <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#3B82F6]" />
      <p>AI is analyzing your data...</p>
    </div>
  );
}

function ErrorMessage({ error }: { error: string }) {
  if (!error) return null;
  return (
    <div className="text-[#EF4444] bg-[#EF4444]/10 p-4 rounded-lg flex items-center gap-2 border border-[#EF4444]/20 mb-8">
      <AlertTriangle className="w-4 h-4"/> {error}
    </div>
  );
}

async function fetchAI(prompt: string) {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, max_tokens: 1500 })
    });
    if (!res.ok) throw new Error("API Error");
    const data = await res.json();
    return data.text;
  } catch (err) {
    throw err;
  }
}

function parseJson(text: string) {
  try {
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (e) {
    throw new Error("Failed to parse AI response");
  }
}

function useSaveToHistory() {
  const qc = useQueryClient();
  const { mutate } = useSaveHistory({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListHistoryQueryKey() });
      },
    },
  });
  return (tool: string, title: string, result: unknown, summary?: string) => {
    mutate({
      data: {
        tool,
        title,
        summary: summary ?? null,
        result: typeof result === "string" ? result : JSON.stringify(result),
      },
    });
  };
}

// ---------------------------------------------------------
// Tools
// ---------------------------------------------------------

function PiiScannerTool() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleScan = async () => {
    if (!text) return;
    setLoading(true);
    setError("");
    try {
      const prompt = `Analyze the following text for PII (Personally Identifiable Information) suitable for Indian context (Aadhaar, PAN, etc).
Return ONLY JSON:
{"riskLevel":"High|Medium|Low","piiFound":["types"],"count":0,"findings":[{"severity":"high|medium|low","type":"...","description":"..."}],"recommendation":"..."}

Text: ${text}`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed);
      saveToHistory("pii", `PII Scan — ${parsed.riskLevel} Risk (${parsed.count} found)`, parsed, parsed.recommendation);
    } catch (e) {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ToolHeader title="PII Scanner" description="Instantly detect sensitive data in text or documents." icon={Scan} />
      
      <div className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8">
        <Textarea 
          placeholder="Paste any text to scan for PII..." 
          className="min-h-[150px] mb-4 bg-[#1A2235] border-[#2E3F58]"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button onClick={handleScan} disabled={loading || !text} className="bg-[#3B82F6] hover:bg-[#2563EB] text-white border-none">
          <Scan className="w-4 h-4 mr-2" /> Scan for PII
        </Button>
      </div>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6">
          <div className="flex items-center justify-between mb-6 pb-6 border-b border-[#243044]">
            <div>
              <h3 className="text-lg font-bold mb-1">Scan Results</h3>
              <div className="flex flex-wrap gap-2">
                {result.piiFound?.map((t: string) => <Badge key={t} variant="outline" className="border-[#3B82F6] text-[#60A5FA]">{t}</Badge>)}
              </div>
            </div>
            <div className="text-right">
              <Badge className={
                result.riskLevel === 'High' ? 'bg-[#EF4444] text-white hover:bg-[#EF4444] border-none' : 
                result.riskLevel === 'Medium' ? 'bg-[#F59E0B] text-white hover:bg-[#F59E0B] border-none' : 
                'bg-[#10B981] text-white hover:bg-[#10B981] border-none'
              }>
                {result.riskLevel} Risk
              </Badge>
              <div className="text-sm text-[#8FA3BF] mt-2">{result.count} instances found</div>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            {result.findings?.map((f: any, i: number) => (
              <div key={i} className="flex gap-3 items-start bg-[#0D1117] p-3 rounded-lg border border-[#243044]">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${f.severity === 'high' ? 'bg-[#EF4444]' : f.severity === 'medium' ? 'bg-[#F59E0B]' : 'bg-[#10B981]'}`} />
                <div>
                  <div className="font-semibold text-sm">{f.type}</div>
                  <div className="text-sm text-[#8FA3BF]">{f.description}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#3B82F6]/10 border border-[#3B82F6]/20 p-4 rounded-lg">
            <strong className="text-[#60A5FA] text-sm block mb-1">Recommendation</strong>
            <p className="text-sm text-[#F0F4FF]">{result.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function DataDiscoveryTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Simulate Data Discovery. Return ONLY JSON: {"systems":[{"name":"...","sensitivity":"High|Medium|Low","piiTypes":["..."],"risk":"..."}],"totalSystems":0,"criticalFindings":["..."],"recommendations":["..."]}
      
Data:
Company: ${fd.get('company')}
Industry: ${fd.get('industry')}
Systems: ${fd.get('systems')}
Data subjects: ${fd.get('subjects')}
Law: ${fd.get('law')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed);
      saveToHistory("discovery", `Data Discovery — ${fd.get('company') ?? "Company"} (${parsed.totalSystems} systems)`, parsed);
    } catch(e) {
      setError("Discovery failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="Data Discovery" description="Automatically discover where personal data lives across systems." icon={Database} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Company Name</label><Input name="company" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Industry</label>
            <Select name="industry" defaultValue="tech">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="tech">Technology</SelectItem>
                <SelectItem value="fin">Finance</SelectItem>
                <SelectItem value="health">Healthcare</SelectItem>
                <SelectItem value="retail">Retail/E-commerce</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Systems / Databases</label>
          <Textarea name="systems" required placeholder="e.g. AWS RDS, MongoDB, Salesforce, Zendesk..." className="bg-[#1A2235] border-[#2E3F58] min-h-[100px]" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Data Subjects</label>
            <Select name="subjects" defaultValue="customers">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="customers">Customers/Users</SelectItem>
                <SelectItem value="employees">Employees</SelectItem>
                <SelectItem value="both">Both</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Applicable Law</label>
            <Select name="law" defaultValue="dpdp">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="dpdp">DPDP Act 2023 (India)</SelectItem>
                <SelectItem value="gdpr">GDPR (EU)</SelectItem>
                <SelectItem value="ccpa">CCPA (USA)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <Database className="w-4 h-4 mr-2" /> Run Discovery
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <h3 className="text-xl font-bold">Discovery Results</h3>
            <Badge variant="outline" className="border-[#3B82F6] text-[#3B82F6]">{result.totalSystems} systems mapped</Badge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.systems?.map((s: any, i: number) => (
              <div key={i} className="bg-[#1A2235] border border-[#2E3F58] p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-[#8FA3BF]" />
                    <h4 className="font-bold">{s.name}</h4>
                  </div>
                  <Badge className={
                    s.sensitivity === 'High' ? 'bg-[#EF4444] border-none text-white' : 
                    s.sensitivity === 'Medium' ? 'bg-[#F59E0B] border-none text-white' : 'bg-[#10B981] border-none text-white'
                  }>{s.sensitivity}</Badge>
                </div>
                <div className="text-xs font-semibold text-[#8FA3BF] uppercase tracking-wider mb-1">Data Types Found</div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {s.piiTypes?.map((t: string) => <span key={t} className="text-xs bg-[#0D1117] border border-[#243044] px-2 py-0.5 rounded">{t}</span>)}
                </div>
                <div className="text-sm text-[#F0F4FF]"><span className="text-[#8FA3BF]">Risk:</span> {s.risk}</div>
              </div>
            ))}
          </div>

          <div className="bg-[#EF4444]/10 border border-[#EF4444]/20 p-4 rounded-lg">
            <h4 className="font-bold text-[#EF4444] flex items-center gap-2 mb-2"><AlertCircle className="w-4 h-4" /> Critical Findings</h4>
            <ul className="list-disc pl-5 text-sm space-y-1 text-[#F0F4FF]">
              {result.criticalFindings?.map((c: string, i: number) => <li key={i}>{c}</li>)}
            </ul>
          </div>
          
          <div className="bg-[#10B981]/10 border border-[#10B981]/20 p-4 rounded-lg">
            <h4 className="font-bold text-[#10B981] flex items-center gap-2 mb-2"><CheckCircle2 className="w-4 h-4" /> Recommendations</h4>
            <ul className="list-disc pl-5 text-sm space-y-1 text-[#F0F4FF]">
              {result.recommendations?.map((r: string, i: number) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function DataMappingTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Simulate Data Flow Mapping. Return ONLY JSON: {"stages":["Collection","Processing","Storage","Sharing","Deletion"],"dataFlows":[{"stage":"...","systems":["..."],"dataTypes":["..."]}],"risks":["..."],"transfers":"..."}
      
Data:
Process: ${fd.get('process')}
Data Types: ${fd.get('types')}
Vendors: ${fd.get('vendors')}
Transfers: ${fd.get('transfers')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed);
      saveToHistory("mapping", `Data Map — ${fd.get('process') ?? "Process"} (${parsed.dataFlows?.length ?? 0} stages)`, parsed);
    } catch(e) {
      setError("Mapping failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="Data Flow Mapping" description="Visualise how personal data moves through your organisation." icon={GitBranch} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Business Process</label><Input name="process" required placeholder="e.g. Employee Onboarding" className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Data Types Collected</label><Input name="types" required placeholder="e.g. Names, Emails, Resumes" className="bg-[#1A2235] border-[#2E3F58]" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Third-party Vendors</label><Input name="vendors" placeholder="e.g. Workday, Slack" className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Cross-border Transfers?</label>
            <Select name="transfers" defaultValue="no">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes (Data leaves India)</SelectItem>
                <SelectItem value="no">No (Data stays in India)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <GitBranch className="w-4 h-4 mr-2" /> Generate Map
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="space-y-6">
          <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6 relative overflow-hidden">
            <h3 className="font-bold text-lg mb-6">Data Flow Graph</h3>
            <div className="flex flex-col gap-6 relative z-10">
               {result.dataFlows?.map((f:any, i:number) => (
                 <div key={i} className="flex items-start gap-4">
                   <div className="w-32 pt-2 text-right font-bold text-[#60A5FA] text-sm uppercase tracking-wider">{f.stage}</div>
                   <div className="relative flex flex-col items-center">
                     <div className="w-4 h-4 rounded-full bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.5)] z-10 mt-1.5"></div>
                     {i !== result.dataFlows.length - 1 && <div className="w-px h-full bg-gradient-to-b from-[#3B82F6] to-[#2E3F58] absolute top-4 mt-2 mb-[-1rem]"></div>}
                   </div>
                   <div className="flex-1 bg-[#0D1117] p-4 rounded-lg border border-[#243044]">
                     <div className="font-semibold mb-1 flex items-center gap-2"><Database className="w-3 h-3 text-[#8FA3BF]"/> {f.systems?.join(", ")}</div>
                     <div className="text-sm text-[#8FA3BF]">{f.dataTypes?.join(", ")}</div>
                   </div>
                 </div>
               ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#0D1117] border border-[#243044] p-4 rounded-lg">
              <h4 className="font-bold text-[#F59E0B] flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4" /> Potential Risks</h4>
              <ul className="list-disc pl-5 text-sm space-y-1 text-[#8FA3BF]">
                {result.risks?.map((r: string, i: number) => <li key={i}>{r}</li>)}
              </ul>
            </div>
            <div className="bg-[#0D1117] border border-[#243044] p-4 rounded-lg">
              <h4 className="font-bold text-[#3B82F6] flex items-center gap-2 mb-2"><MapPin className="w-4 h-4" /> Data Transfers</h4>
              <p className="text-sm text-[#8FA3BF]">{result.transfers}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RopaGeneratorTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Generate Records of Processing Activities (RoPA) table entries. Return ONLY JSON: {"entries":[{"activity":"...","purpose":"...","legalBasis":"...","dataTypes":["..."],"retention":"...","recipients":["..."]}]}
      
Data:
Org: ${fd.get('org')}
Industry: ${fd.get('industry')}
Activities: ${fd.get('activities')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed);
      saveToHistory("ropa", `RoPA — ${fd.get('org') ?? "Org"} (${parsed.entries?.length ?? 0} entries)`, parsed);
    } catch(e) {
      setError("Generation failed.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="RoPA Generator" description="Generate Records of Processing Activities automatically." icon={FileText} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Organisation Name</label><Input name="org" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">DPO Name (Optional)</label><Input name="dpo" className="bg-[#1A2235] border-[#2E3F58]" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Industry</label><Input name="industry" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Key Activities (comma separated)</label><Input name="activities" required placeholder="Marketing, HR, Support" className="bg-[#1A2235] border-[#2E3F58]" /></div>
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <FileText className="w-4 h-4 mr-2" /> Generate RoPA
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#243044] bg-[#0D1117] flex justify-between items-center">
            <h3 className="font-bold">Generated RoPA Entries</h3>
            <Button size="sm" variant="outline" className="border-[#2E3F58] hover:bg-[#1A2235]">Export CSV</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#131A24] text-[#8FA3BF] text-xs uppercase border-b border-[#243044]">
                <tr>
                  <th className="px-4 py-3 font-medium">Processing Activity</th>
                  <th className="px-4 py-3 font-medium">Purpose</th>
                  <th className="px-4 py-3 font-medium">Legal Basis</th>
                  <th className="px-4 py-3 font-medium">Data Types</th>
                  <th className="px-4 py-3 font-medium">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#243044]">
                {result.entries?.map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-[#131A24]/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-white">{row.activity}</td>
                    <td className="px-4 py-3 text-[#8FA3BF]">{row.purpose}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-[#2E3F58]">{row.legalBasis}</Badge></td>
                    <td className="px-4 py-3 text-[#8FA3BF]">{row.dataTypes?.join(", ")}</td>
                    <td className="px-4 py-3 text-[#8FA3BF]">{row.retention}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function DsarManagerTool() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("new");
  const saveToHistory = useSaveToHistory();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    const newReq = {
      id: "REQ-" + Math.floor(Math.random() * 10000),
      name: fd.get('name'),
      email: fd.get('email'),
      type: fd.get('type'),
      date: new Date().toISOString().split('T')[0]
    };

    try {
      const prompt = `Create an action plan for a DSAR. Return ONLY JSON: {"actionPlan":["..."],"deadline":"...","assignee":"...","priority":"High|Medium|Low","nextSteps":["..."]}
      Type: ${newReq.type}`;
      const res = await fetchAI(prompt);
      const plan = parseJson(res);
      const fullReq = {...newReq, plan};
      setRequests([fullReq, ...requests]);
      setActiveTab("tracker");
      saveToHistory("dsar-mgr", `DSAR — ${newReq.name} (${newReq.type})`, fullReq);
    } catch(e) {
      setError("Failed to create request plan.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="DSAR Manager" description="Log, track, and manage Data Subject Access Requests." icon={LayoutList} />
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-[#0D1117] border border-[#243044] mb-6">
          <TabsTrigger value="new" className="data-[state=active]:bg-[#1A2235] data-[state=active]:text-white">New Request</TabsTrigger>
          <TabsTrigger value="tracker" className="data-[state=active]:bg-[#1A2235] data-[state=active]:text-white flex items-center gap-2">
            Request Tracker {requests.length > 0 && <span className="bg-[#3B82F6] text-white text-[10px] px-1.5 py-0.5 rounded-full">{requests.length}</span>}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="new">
          <form onSubmit={handleSubmit} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-sm mb-1 block text-[#8FA3BF]">Requester Name</label><Input name="name" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
              <div><label className="text-sm mb-1 block text-[#8FA3BF]">Requester Email</label><Input name="email" type="email" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm mb-1 block text-[#8FA3BF]">Request Type</label>
                <Select name="type" defaultValue="access">
                  <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="access">Right to Access</SelectItem>
                    <SelectItem value="erasure">Right to Erasure (Deletion)</SelectItem>
                    <SelectItem value="correction">Right to Correction</SelectItem>
                    <SelectItem value="portability">Right to Portability</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm mb-1 block text-[#8FA3BF]">Priority</label>
                <Select name="priority" defaultValue="medium">
                  <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><label className="text-sm mb-1 block text-[#8FA3BF]">Additional Details</label><Textarea name="details" className="bg-[#1A2235] border-[#2E3F58]" /></div>
            
            <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
              <LayoutList className="w-4 h-4 mr-2" /> Log Request
            </Button>
            {loading && <LoadingState />}
            <ErrorMessage error={error} />
          </form>
        </TabsContent>
        
        <TabsContent value="tracker">
          {requests.length === 0 ? (
             <div className="bg-[#0D1117] border border-[#243044] rounded-xl p-12 text-center text-[#8FA3BF]">No active requests.</div>
          ) : (
            <div className="space-y-4">
              {requests.map(req => (
                <div key={req.id} className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6">
                  <div className="flex justify-between items-start mb-4 pb-4 border-b border-[#243044]">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold">{req.name}</h3>
                        <Badge variant="outline" className="text-xs border-[#3B82F6] text-[#3B82F6]">{req.id}</Badge>
                      </div>
                      <div className="text-sm text-[#8FA3BF]">{req.email} • Logged on {req.date}</div>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-[#131A24] border border-[#2E3F58] text-[#F0F4FF] hover:bg-[#131A24] uppercase tracking-wider text-[10px]">{req.type}</Badge>
                      <div className="text-xs text-[#EF4444] font-medium mt-2">Deadline: {req.plan?.deadline}</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Action Plan</h4>
                    <ul className="space-y-2 mb-4">
                      {req.plan?.actionPlan?.map((step:string, idx:number) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-[#8FA3BF]">
                          <div className="w-4 h-4 rounded border border-[#2E3F58] mt-0.5 flex-shrink-0"></div>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DsarResponseTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Write a formal legal response letter for a DSAR. Return ONLY JSON: {"letter":"..."}
      
Data:
Requester: ${fd.get('name')}
Company: ${fd.get('company')}
Type: ${fd.get('type')}
Decision: ${fd.get('decision')}
Law: ${fd.get('law')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed.letter);
      saveToHistory("dsar-res", `DSAR Letter — ${fd.get('name')} (${fd.get('type')})`, parsed.letter, `Decision: ${fd.get('decision')}`);
    } catch(e) {
      setError("Generation failed.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="DSAR Response Generator" description="Generate legally compliant response letters." icon={CheckCircle} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Requester Name</label><Input name="name" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Company Name</label><Input name="company" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Request Type</label>
            <Select name="type" defaultValue="access">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="access">Access</SelectItem>
                <SelectItem value="erasure">Erasure</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Decision</label>
            <Select name="decision" defaultValue="approve">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="approve">Approve & Fulfill</SelectItem>
                <SelectItem value="partial">Partially Fulfill</SelectItem>
                <SelectItem value="deny">Deny (with reason)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Applicable Law</label>
            <Select name="law" defaultValue="dpdp">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="dpdp">DPDP Act 2023</SelectItem>
                <SelectItem value="gdpr">GDPR</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <FileText className="w-4 h-4 mr-2" /> Generate Letter
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">Generated Response Letter</h3>
            <Button size="sm" variant="outline" className="border-[#2E3F58] hover:bg-[#131A24]">
              <Copy className="w-4 h-4 mr-2" /> Copy text
            </Button>
          </div>
          <div className="bg-[#0D1117] border border-[#243044] rounded p-6 font-serif text-sm text-[#F0F4FF] leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}

function ComplianceCheckTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Analyze this privacy policy against regulations. Return ONLY JSON: {"score":75,"grade":"B","compliantAreas":["..."],"gaps":["..."],"quickWins":["..."],"roadmap":[{"phase":"...","action":"...","priority":"High|Medium|Low"}]}
      
Text: ${fd.get('policy')}
Framework: ${fd.get('framework')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed);
      saveToHistory("comp-chk", `Compliance Check — Grade ${parsed.grade} (${parsed.score}/100) [${fd.get('framework')}]`, parsed, `Score: ${parsed.score}/100`);
    } catch(e) {
      setError("Analysis failed.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="Compliance Check" description="Check policies against major privacy frameworks." icon={CheckCircle2} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Check Against</label>
          <Select name="framework" defaultValue="dpdp">
            <SelectTrigger className="bg-[#1A2235] border-[#2E3F58] w-64"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="dpdp">DPDP Act 2023 (India)</SelectItem>
              <SelectItem value="gdpr">GDPR</SelectItem>
              <SelectItem value="ccpa">CCPA</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Paste Privacy Policy</label>
          <Textarea name="policy" required className="bg-[#1A2235] border-[#2E3F58] min-h-[150px]" />
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <Scan className="w-4 h-4 mr-2" /> Analyze Policy
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="space-y-6">
          <div className="flex items-center gap-6 bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6">
            <div className="w-24 h-24 rounded-full border-4 border-[#3B82F6] flex items-center justify-center flex-col">
              <span className="text-3xl font-bold">{result.score}</span>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1">Grade: {result.grade}</h3>
              <p className="text-[#8FA3BF] text-sm">Based on automated analysis of the provided text against selected frameworks.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#0D1117] border border-[#243044] rounded-lg p-5">
              <h4 className="font-bold text-[#10B981] mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Compliant Areas</h4>
              <ul className="space-y-2">
                {result.compliantAreas?.map((item:string, i:number) => (
                  <li key={i} className="text-sm flex items-start gap-2 text-[#8FA3BF]"><CheckCircle2 className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0"/> {item}</li>
                ))}
              </ul>
            </div>
            <div className="bg-[#0D1117] border border-[#243044] rounded-lg p-5">
              <h4 className="font-bold text-[#EF4444] mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Gaps & Missing Info</h4>
              <ul className="space-y-2">
                {result.gaps?.map((item:string, i:number) => (
                  <li key={i} className="text-sm flex items-start gap-2 text-[#8FA3BF]"><AlertTriangle className="w-4 h-4 text-[#EF4444] mt-0.5 flex-shrink-0"/> {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PolicyGeneratorTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Generate a full privacy policy. Return ONLY JSON: {"policy":"..."}
      
Data:
Name: ${fd.get('name')}
Type: ${fd.get('type')}
Data: ${fd.get('data')}
Jurisdiction: ${fd.get('law')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed.policy);
      saveToHistory("pol-gen", `Privacy Policy — ${fd.get('name')} (${fd.get('law')?.toString().toUpperCase()})`, parsed.policy);
    } catch(e) {
      setError("Generation failed.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="Policy Generator" description="Create tailored, jurisdiction-specific privacy policies." icon={ShieldCheck} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Business Name</label><Input name="name" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Business Type</label>
            <Select name="type" defaultValue="ecommerce">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ecommerce">E-commerce</SelectItem>
                <SelectItem value="saas">SaaS</SelectItem>
                <SelectItem value="mobile">Mobile App</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Data Collected (comma separated)</label>
          <Input name="data" required placeholder="Names, emails, payment info, cookies..." className="bg-[#1A2235] border-[#2E3F58]" />
        </div>
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Primary Jurisdiction</label>
          <Select name="law" defaultValue="dpdp">
            <SelectTrigger className="bg-[#1A2235] border-[#2E3F58] w-64"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="dpdp">India (DPDP Act 2023)</SelectItem>
              <SelectItem value="gdpr">EU (GDPR)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <FileText className="w-4 h-4 mr-2" /> Generate Policy
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">Generated Privacy Policy</h3>
            <Button size="sm" variant="outline" className="border-[#2E3F58] hover:bg-[#131A24]">
              <Copy className="w-4 h-4 mr-2" /> Copy HTML
            </Button>
          </div>
          <div className="bg-[#0D1117] border border-[#243044] rounded p-6 font-sans text-sm text-[#F0F4FF] leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}

function AuditReportTool() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const saveToHistory = useSaveToHistory();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.target as HTMLFormElement);
    try {
      const prompt = `Simulate an Audit Report. Return ONLY JSON: {"overallScore":68,"grade":"C","frameworks":{"dpdp":{"score":70,"gaps":["..."]},"gdpr":{"score":65,"gaps":["..."]}},"criticalGaps":["..."],"quickWins":["..."],"roadmap":[{"phase":"Phase 1","actions":["..."],"timeline":"30 days"}]}
      
Data:
Company: ${fd.get('company')}
Industry: ${fd.get('industry')}
Framework: ${fd.get('framework')}
Practices: ${fd.get('practices')}
`;
      const res = await fetchAI(prompt);
      const parsed = parseJson(res);
      setResult(parsed);
      saveToHistory("audit", `Audit Report — ${fd.get('company')} Grade ${parsed.grade} (${parsed.overallScore}/100)`, parsed, `Overall score: ${parsed.overallScore}/100`);
    } catch(e) {
      setError("Audit failed.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ToolHeader title="Audit Report" description="Get scored compliance audits across all major frameworks." icon={FileCheck} />
      <form onSubmit={handleRun} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-8 grid gap-4">
        <div className="grid grid-cols-3 gap-4">
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Company</label><Input name="company" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div><label className="text-sm mb-1 block text-[#8FA3BF]">Industry</label><Input name="industry" required className="bg-[#1A2235] border-[#2E3F58]" /></div>
          <div>
            <label className="text-sm mb-1 block text-[#8FA3BF]">Audit Framework</label>
            <Select name="framework" defaultValue="all">
              <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Relevant</SelectItem>
                <SelectItem value="dpdp">DPDP Act</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Current Practices (Briefly describe)</label>
          <Textarea name="practices" required className="bg-[#1A2235] border-[#2E3F58] min-h-[100px]" placeholder="We collect emails via form, store in AWS, no DPO appointed yet..." />
        </div>
        <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] w-max mt-2 border-none">
          <Scan className="w-4 h-4 mr-2" /> Run Audit
        </Button>
      </form>

      {loading && <LoadingState />}
      <ErrorMessage error={error} />

      {result && !loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6 flex flex-col items-center justify-center text-center">
              <div className="text-sm text-[#8FA3BF] mb-2 uppercase tracking-wider font-semibold">Overall Score</div>
              <div className="text-5xl font-bold mb-1 text-[#F0F4FF]">{result.overallScore}</div>
              <Badge className={result.grade === 'A' ? 'bg-[#10B981]' : result.grade === 'B' ? 'bg-[#3B82F6]' : 'bg-[#F59E0B]'}>Grade {result.grade}</Badge>
            </div>
            
            <div className="md:col-span-2 grid grid-cols-2 gap-4">
              {Object.keys(result.frameworks || {}).map(fwKey => {
                const fw = result.frameworks[fwKey];
                return (
                  <div key={fwKey} className="bg-[#0D1117] border border-[#243044] rounded-lg p-5">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-bold uppercase">{fwKey}</h4>
                      <div className="text-xl font-bold text-[#3B82F6]">{fw.score}%</div>
                    </div>
                    <ul className="space-y-1">
                      {fw.gaps?.slice(0,2).map((g:string, i:number) => (
                        <li key={i} className="text-xs text-[#8FA3BF] truncate flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-[#EF4444]" /> {g}</li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </div>
          
          <div className="bg-[#1A2235] border border-[#2E3F58] rounded-xl p-6">
             <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><GitBranch className="w-5 h-5 text-[#3B82F6]"/> Compliance Roadmap</h3>
             <div className="space-y-4 relative">
                {result.roadmap?.map((phase:any, i:number) => (
                  <div key={i} className="flex gap-4 relative z-10">
                    <div className="w-24 text-right flex-shrink-0">
                      <div className="font-bold text-sm">{phase.phase}</div>
                      <div className="text-xs text-[#8FA3BF]">{phase.timeline}</div>
                    </div>
                    <div className="w-3 h-3 rounded-full bg-[#3B82F6] mt-1 z-10"></div>
                    <div className="flex-1 bg-[#0D1117] p-4 rounded border border-[#243044] mb-2">
                       <ul className="list-disc pl-4 text-sm text-[#8FA3BF] space-y-1">
                         {phase.actions?.map((act:string, j:number) => <li key={j}>{act}</li>)}
                       </ul>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

const TOOL_LABELS: Record<string, string> = {
  pii: "PII Scanner",
  discovery: "Data Discovery",
  mapping: "Data Mapping",
  ropa: "RoPA Generator",
  "dsar-wf": "DSAR Workflow",
  "dsar-res": "DSAR Response",
  "comp-chk": "Compliance Check",
  "pol-gen": "Policy Generator",
  audit: "Audit Report",
};

function HistoryTool() {
  const { data: items, isLoading, isError } = useListHistory();
  const qc = useQueryClient();
  const { mutate: doDelete, isPending: deleting } = useDeleteHistory({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListHistoryQueryKey() }),
    },
  });
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div>
      <ToolHeader title="Saved History" description="All AI tool results saved to your account." icon={History} />

      {isLoading && <LoadingState />}
      {isError && <ErrorMessage error="Could not load history. Please refresh." />}

      {!isLoading && !isError && (!items || items.length === 0) && (
        <div className="bg-[#0D1117] border border-[#243044] rounded-xl p-12 text-center text-[#8FA3BF]">
          <History className="w-10 h-10 mx-auto mb-4 opacity-30" />
          <p className="font-medium mb-1">No saved results yet</p>
          <p className="text-sm text-[#5A7090]">Run any AI tool and its result will appear here automatically.</p>
        </div>
      )}

      {items && items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => {
            const isOpen = expanded === item.id;

            return (
              <div key={item.id} className="bg-[#0D1117] border border-[#243044] rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{item.title}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold bg-[#3B82F6]/15 text-[#60A5FA] px-2 py-0.5 rounded uppercase tracking-wide">
                          {TOOL_LABELS[item.tool] ?? item.tool}
                        </span>
                        <span className="text-[#5A7090] text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        </span>
                      </div>
                      {item.summary && (
                        <p className="text-xs text-[#8FA3BF] mt-1 truncate">{item.summary}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setExpanded(isOpen ? null : item.id)}
                      className="text-[#8FA3BF] hover:text-white hover:bg-[#1A2235] text-xs px-3"
                    >
                      {isOpen ? "Collapse" : "View"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={deleting}
                      onClick={() => doDelete({ id: item.id })}
                      className="text-[#EF4444]/60 hover:text-[#EF4444] hover:bg-[#EF4444]/10 p-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-[#243044] px-5 py-4 bg-[#06080F]">
                    <pre className="text-xs text-[#8FA3BF] whitespace-pre-wrap overflow-x-auto max-h-[400px] overflow-y-auto font-mono leading-relaxed">
                      {(() => {
                        try {
                          return JSON.stringify(JSON.parse(item.result), null, 2);
                        } catch {
                          return item.result;
                        }
                      })()}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
