import React, { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/react";
import {
  ShieldCheck, Loader2, AlertTriangle, CheckCircle2, XCircle,
  Clock, Database, Plus, Trash2, TestTube, RefreshCw, ChevronDown, ChevronUp,
  Send, Key, Eye, EyeOff, Plug
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// ---- Types ----

interface DsarRequest {
  id: number;
  requesterName: string;
  requesterEmail: string;
  requestType: string;
  details: string | null;
  status: string;
  identityVerified: boolean;
  connectorId: number | null;
  queryResult: string | null;
  approverId: string | null;
  approverNotes: string | null;
  submittedAt: string;
  resolvedAt: string | null;
}

interface Connector {
  id: number;
  name: string;
  type: string;
  host: string | null;
  port: number | null;
  database: string | null;
  username: string | null;
  restUrl: string | null;
  defaultQuery: string | null;
  createdAt: string;
}

// ---- Helpers ----

const STATUS_STYLES: Record<string, { label: string; color: string }> = {
  pending_verification: { label: "Pending Verification", color: "bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30" },
  pending_approval:    { label: "Pending Approval",    color: "bg-[#3B82F6]/20 text-[#60A5FA] border-[#3B82F6]/30" },
  approved:            { label: "Approved",            color: "bg-[#10B981]/20 text-[#10B981] border-[#10B981]/30" },
  fulfilled:           { label: "Fulfilled",           color: "bg-[#10B981]/30 text-[#10B981] border-[#10B981]/40" },
  denied:              { label: "Denied",              color: "bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/30" },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] ?? { label: status, color: "bg-[#243044] text-[#8FA3BF] border-[#243044]" };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wide ${s.color}`}>
      {s.label}
    </span>
  );
}

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, { credentials: "include", ...opts });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

// ---- Main Component ----

export default function DsarWorkflow() {
  const { user } = useUser();
  const [isApprover, setIsApprover] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    if (!user) { setCheckingRole(false); return; }
    apiFetch("/api/dsar/me")
      .then((d) => setIsApprover(d.isApprover))
      .catch(() => {})
      .finally(() => setCheckingRole(false));
  }, [user]);

  if (checkingRole) {
    return (
      <div className="flex items-center gap-3 text-[#8FA3BF] py-8">
        <Loader2 className="w-5 h-5 animate-spin text-[#3B82F6]" />
        Loading DSAR workflow...
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-[#1A2235] border border-[#2E3F58]">
            <ShieldCheck className="w-5 h-5 text-[#3B82F6]" />
          </div>
          <h1 className="text-2xl font-bold">DSAR Workflow</h1>
          {isApprover && (
            <span className="text-[10px] font-bold bg-[#8B5CF6]/20 text-[#A78BFA] border border-[#8B5CF6]/30 px-2 py-0.5 rounded uppercase tracking-wide">
              Approver
            </span>
          )}
        </div>
        <p className="text-[#8FA3BF]">
          Full lifecycle management — submit, verify identity via OTP, approve, and fulfill requests from connected databases.
        </p>
      </div>

      <Tabs defaultValue="submit">
        <TabsList className="bg-[#0D1117] border border-[#243044] mb-6 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="submit" className="data-[state=active]:bg-[#1A2235] data-[state=active]:text-white">
            <Send className="w-3.5 h-3.5 mr-1.5" /> Submit Request
          </TabsTrigger>
          {isApprover && (
            <TabsTrigger value="queue" className="data-[state=active]:bg-[#1A2235] data-[state=active]:text-white">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Approval Queue
            </TabsTrigger>
          )}
          {isApprover && (
            <TabsTrigger value="connectors" className="data-[state=active]:bg-[#1A2235] data-[state=active]:text-white">
              <Plug className="w-3.5 h-3.5 mr-1.5" /> Data Connectors
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="submit">
          <SubmitRequestTab />
        </TabsContent>
        {isApprover && (
          <TabsContent value="queue">
            <ApproverQueueTab />
          </TabsContent>
        )}
        {isApprover && (
          <TabsContent value="connectors">
            <ConnectorsTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

// ---- Submit + OTP Verify ----

function SubmitRequestTab() {
  const [step, setStep] = useState<"form" | "otp" | "done">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState<number | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", type: "access", details: "" });
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/dsar/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requesterName: formData.name,
          requesterEmail: formData.email,
          requestType: formData.type,
          details: formData.details || undefined,
        }),
      });
      setRequestId(data.id);
      setEmailSent(data.emailSent);
      setDevOtp(data.devOtp ?? null);
      setStep("otp");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/api/dsar/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, otp }),
      });
      setStep("done");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!requestId) return;
    setResending(true);
    setError("");
    try {
      const data = await apiFetch("/api/dsar/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      setDevOtp(data.devOtp ?? null);
      setEmailSent(data.emailSent);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  if (step === "done") {
    return (
      <div className="bg-[#10B981]/10 border border-[#10B981]/30 rounded-xl p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto mb-4" />
        <h3 className="text-xl font-bold mb-2">Identity Verified</h3>
        <p className="text-[#8FA3BF] mb-2">
          Your DSAR request <span className="font-mono text-[#60A5FA]">#{requestId}</span> has been verified and is now pending review by an approver.
        </p>
        <p className="text-sm text-[#5A7090]">You will receive an email once a decision is made.</p>
        <Button
          className="mt-6 bg-[#1A2235] border border-[#2E3F58] hover:bg-[#243044] text-white"
          onClick={() => { setStep("form"); setOtp(""); setFormData({ name: "", email: "", type: "access", details: "" }); }}
        >
          Submit another request
        </Button>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className="max-w-md">
        <div className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 mb-4">
          <h3 className="font-bold mb-1 flex items-center gap-2">
            <Key className="w-4 h-4 text-[#3B82F6]" /> Verify Your Identity
          </h3>
          <p className="text-sm text-[#8FA3BF] mb-4">
            {emailSent
              ? `A 6-digit code was sent to ${formData.email}. Enter it below.`
              : `SMTP is not configured — your OTP is shown below for testing.`}
          </p>

          {devOtp && (
            <div className="bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-lg p-3 mb-4 text-sm">
              <div className="text-[#F59E0B] font-semibold mb-1">Dev Mode — OTP (no SMTP configured)</div>
              <div className="font-mono text-2xl tracking-widest text-center text-white py-2">{devOtp}</div>
            </div>
          )}

          {error && (
            <div className="text-[#EF4444] bg-[#EF4444]/10 p-3 rounded-lg flex items-center gap-2 border border-[#EF4444]/20 mb-4 text-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-3">
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit code"
              className="bg-[#1A2235] border-[#2E3F58] text-center text-2xl tracking-widest font-mono"
              maxLength={6}
              required
            />
            <Button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] border-none text-white"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4 mr-2" /> Verify Identity</>}
            </Button>
          </form>
        </div>

        <button
          onClick={handleResend}
          disabled={resending}
          className="text-sm text-[#8FA3BF] hover:text-white flex items-center gap-1"
        >
          {resending ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
          Resend OTP
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#0D1117] border border-[#243044] rounded-xl p-6 max-w-xl grid gap-4">
      {error && (
        <div className="text-[#EF4444] bg-[#EF4444]/10 p-3 rounded-lg flex items-center gap-2 border border-[#EF4444]/20 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Full Name</label>
          <Input required value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="bg-[#1A2235] border-[#2E3F58]" />
        </div>
        <div>
          <label className="text-sm mb-1 block text-[#8FA3BF]">Email Address</label>
          <Input required type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="bg-[#1A2235] border-[#2E3F58]" />
        </div>
      </div>
      <div>
        <label className="text-sm mb-1 block text-[#8FA3BF]">Request Type</label>
        <Select value={formData.type} onValueChange={v => setFormData(p => ({ ...p, type: v }))}>
          <SelectTrigger className="bg-[#1A2235] border-[#2E3F58]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="access">Right to Access — Get a copy of my data</SelectItem>
            <SelectItem value="erasure">Right to Erasure — Delete my data</SelectItem>
            <SelectItem value="correction">Right to Correction — Fix incorrect data</SelectItem>
            <SelectItem value="portability">Right to Portability — Export my data</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm mb-1 block text-[#8FA3BF]">Additional Details (optional)</label>
        <Textarea value={formData.details} onChange={e => setFormData(p => ({ ...p, details: e.target.value }))} className="bg-[#1A2235] border-[#2E3F58] min-h-[80px]" placeholder="Any additional context about your request..." />
      </div>
      <div className="bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-lg p-3 text-sm text-[#8FA3BF]">
        <strong className="text-[#60A5FA]">Identity verification required:</strong> A one-time code will be sent to your email to confirm your identity before the request is reviewed.
      </div>
      <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] border-none text-white w-max">
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
        Submit & Send Verification Code
      </Button>
    </form>
  );
}

// ---- Approver Queue ----

function ApproverQueueTab() {
  const [requests, setRequests] = useState<DsarRequest[]>([]);
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [approving, setApproving] = useState<number | null>(null);
  const [denying, setDenying] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reqs, conns] = await Promise.all([
        apiFetch("/api/dsar/requests"),
        apiFetch("/api/dsar/connectors"),
      ]);
      setRequests(reqs);
      setConnectors(conns);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = filter === "all"
    ? requests
    : requests.filter(r => {
        if (filter === "pending") return r.status === "pending_approval";
        if (filter === "unverified") return r.status === "pending_verification";
        return r.status === filter;
      });

  const counts = {
    all: requests.length,
    pending: requests.filter(r => r.status === "pending_approval").length,
    fulfilled: requests.filter(r => r.status === "fulfilled").length,
    denied: requests.filter(r => r.status === "denied").length,
  };

  if (loading) return (
    <div className="flex items-center gap-3 text-[#8FA3BF] py-8">
      <Loader2 className="w-5 h-5 animate-spin text-[#3B82F6]" /> Loading requests...
    </div>
  );

  if (error) return (
    <div className="text-[#EF4444] bg-[#EF4444]/10 p-4 rounded-lg border border-[#EF4444]/20">{error}</div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2 flex-wrap">
          {[
            { key: "all", label: `All (${counts.all})` },
            { key: "pending", label: `Pending (${counts.pending})` },
            { key: "fulfilled", label: `Fulfilled (${counts.fulfilled})` },
            { key: "denied", label: `Denied (${counts.denied})` },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`text-xs px-3 py-1.5 rounded-md border transition-colors ${
                filter === f.key
                  ? "bg-[#3B82F6] border-[#3B82F6] text-white"
                  : "border-[#2E3F58] text-[#8FA3BF] hover:text-white hover:border-[#3B82F6]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Button size="sm" variant="ghost" onClick={load} className="text-[#8FA3BF] hover:text-white">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {filtered.length === 0 && (
        <div className="bg-[#0D1117] border border-[#243044] rounded-xl p-8 text-center text-[#8FA3BF]">
          No requests in this category.
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(req => (
          <RequestCard
            key={req.id}
            request={req}
            connectors={connectors}
            isExpanded={expanded === req.id}
            onToggle={() => setExpanded(expanded === req.id ? null : req.id)}
            isApproving={approving === req.id}
            isDenying={denying === req.id}
            onApprove={async (connectorId, notes) => {
              setApproving(req.id);
              try {
                await apiFetch(`/api/dsar/requests/${req.id}/approve`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ connectorId, notes }),
                });
                await load();
              } finally { setApproving(null); }
            }}
            onDeny={async (reason) => {
              setDenying(req.id);
              try {
                await apiFetch(`/api/dsar/requests/${req.id}/deny`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ reason }),
                });
                await load();
              } finally { setDenying(null); }
            }}
          />
        ))}
      </div>
    </div>
  );
}

function RequestCard({
  request, connectors, isExpanded, onToggle, isApproving, isDenying, onApprove, onDeny,
}: {
  request: DsarRequest;
  connectors: Connector[];
  isExpanded: boolean;
  onToggle: () => void;
  isApproving: boolean;
  isDenying: boolean;
  onApprove: (connectorId: number | undefined, notes: string) => Promise<void>;
  onDeny: (reason: string) => Promise<void>;
}) {
  const [showApprove, setShowApprove] = useState(false);
  const [showDeny, setShowDeny] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState<string>("none");
  const [approveNotes, setApproveNotes] = useState("");
  const [denyReason, setDenyReason] = useState("");

  const isPending = request.status === "pending_approval";

  return (
    <div className="bg-[#0D1117] border border-[#243044] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isPending ? "bg-[#3B82F6] animate-pulse" : "bg-[#5A7090]"}`} />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm">{request.requesterName}</span>
              <span className="text-[#5A7090] text-xs">{request.requesterEmail}</span>
              <span className="text-[10px] font-bold bg-[#1A2235] text-[#8FA3BF] border border-[#2E3F58] px-2 py-0.5 rounded uppercase">{request.requestType}</span>
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <StatusBadge status={request.status} />
              {request.identityVerified && (
                <span className="text-[10px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 px-2 py-0.5 rounded uppercase tracking-wide flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" /> ID Verified
                </span>
              )}
              <span className="text-[#5A7090] text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(request.submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          {isPending && (
            <>
              <Button size="sm" onClick={() => { setShowApprove(!showApprove); setShowDeny(false); }}
                className="bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 hover:bg-[#10B981]/30 text-xs px-3">
                Approve
              </Button>
              <Button size="sm" onClick={() => { setShowDeny(!showDeny); setShowApprove(false); }}
                className="bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/30 text-xs px-3">
                Deny
              </Button>
            </>
          )}
          <button onClick={onToggle} className="text-[#5A7090] hover:text-white p-1">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Approve panel */}
      {showApprove && (
        <div className="border-t border-[#243044] bg-[#10B981]/5 px-5 py-4">
          <h4 className="font-semibold text-sm text-[#10B981] mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Approve Request
          </h4>
          <div className="grid gap-3">
            <div>
              <label className="text-xs text-[#8FA3BF] mb-1 block">Data Connector (optional — runs query to fulfill)</label>
              <Select value={selectedConnector} onValueChange={setSelectedConnector}>
                <SelectTrigger className="bg-[#1A2235] border-[#2E3F58] text-sm">
                  <SelectValue placeholder="Select connector" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No connector — just approve</SelectItem>
                  {connectors.map(c => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name} ({c.type})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[#8FA3BF] mb-1 block">Approver Notes (optional)</label>
              <Textarea value={approveNotes} onChange={e => setApproveNotes(e.target.value)}
                className="bg-[#1A2235] border-[#2E3F58] text-sm min-h-[60px]" placeholder="Internal notes..." />
            </div>
            <div className="flex gap-2">
              <Button size="sm" disabled={isApproving}
                onClick={() => onApprove(selectedConnector !== "none" ? parseInt(selectedConnector) : undefined, approveNotes)}
                className="bg-[#10B981] hover:bg-[#059669] text-white border-none">
                {isApproving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />}
                Confirm Approval
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowApprove(false)} className="text-[#8FA3BF]">Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Deny panel */}
      {showDeny && (
        <div className="border-t border-[#243044] bg-[#EF4444]/5 px-5 py-4">
          <h4 className="font-semibold text-sm text-[#EF4444] mb-3 flex items-center gap-2">
            <XCircle className="w-4 h-4" /> Deny Request
          </h4>
          <div className="grid gap-3">
            <div>
              <label className="text-xs text-[#8FA3BF] mb-1 block">Reason for denial</label>
              <Textarea value={denyReason} onChange={e => setDenyReason(e.target.value)}
                className="bg-[#1A2235] border-[#2E3F58] text-sm min-h-[60px]"
                placeholder="e.g. Identity could not be confirmed, request outside scope..." />
            </div>
            <div className="flex gap-2">
              <Button size="sm" disabled={isDenying || !denyReason.trim()}
                onClick={() => onDeny(denyReason)}
                className="bg-[#EF4444] hover:bg-[#DC2626] text-white border-none">
                {isDenying ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <XCircle className="w-3.5 h-3.5 mr-1.5" />}
                Confirm Denial
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowDeny(false)} className="text-[#8FA3BF]">Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Expanded details */}
      {isExpanded && (
        <div className="border-t border-[#243044] px-5 py-4 bg-[#06080F] space-y-3">
          {request.details && (
            <div>
              <div className="text-xs font-semibold text-[#5A7090] uppercase tracking-wider mb-1">Request Details</div>
              <p className="text-sm text-[#8FA3BF]">{request.details}</p>
            </div>
          )}
          {request.approverNotes && (
            <div>
              <div className="text-xs font-semibold text-[#5A7090] uppercase tracking-wider mb-1">Approver Notes</div>
              <p className="text-sm text-[#8FA3BF]">{request.approverNotes}</p>
            </div>
          )}
          {request.queryResult && (
            <div>
              <div className="text-xs font-semibold text-[#10B981] uppercase tracking-wider mb-1">Data Retrieved from Connector</div>
              <pre className="text-xs text-[#8FA3BF] bg-[#0D1117] border border-[#243044] rounded-lg p-3 overflow-x-auto max-h-[250px] overflow-y-auto font-mono whitespace-pre-wrap">
                {request.queryResult}
              </pre>
            </div>
          )}
          {request.resolvedAt && (
            <div className="text-xs text-[#5A7090]">
              Resolved: {new Date(request.resolvedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---- Connectors Manager ----

function ConnectorsTab() {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [testing, setTesting] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<Record<number, { success: boolean; message: string }>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "", type: "postgres",
    host: "", port: "5432", database: "", username: "", password: "",
    restUrl: "", restHeaders: "",
    defaultQuery: "SELECT * FROM users WHERE email = '{{email}}'",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/dsar/connectors");
      setConnectors(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiFetch("/api/dsar/connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          host: form.host || undefined,
          port: form.port ? parseInt(form.port) : undefined,
          database: form.database || undefined,
          username: form.username || undefined,
          password: form.password || undefined,
          restUrl: form.restUrl || undefined,
          restHeaders: form.restHeaders || undefined,
          defaultQuery: form.defaultQuery || undefined,
        }),
      });
      setForm({ name: "", type: "postgres", host: "", port: "5432", database: "", username: "", password: "", restUrl: "", restHeaders: "", defaultQuery: "SELECT * FROM users WHERE email = '{{email}}'" });
      setShowAdd(false);
      await load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (id: number) => {
    setTesting(id);
    try {
      const result = await apiFetch(`/api/dsar/connectors/${id}/test`, { method: "POST" });
      setTestResult(p => ({ ...p, [id]: result }));
    } catch (err: any) {
      setTestResult(p => ({ ...p, [id]: { success: false, message: err.message } }));
    } finally {
      setTesting(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this connector?")) return;
    try {
      await apiFetch(`/api/dsar/connectors/${id}`, { method: "DELETE" });
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) return (
    <div className="flex items-center gap-3 text-[#8FA3BF] py-8">
      <Loader2 className="w-5 h-5 animate-spin text-[#3B82F6]" /> Loading connectors...
    </div>
  );

  return (
    <div>
      {error && (
        <div className="text-[#EF4444] bg-[#EF4444]/10 p-3 rounded-lg border border-[#EF4444]/20 mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-[#8FA3BF]">
          Connect your databases or REST APIs. When a DSAR is approved with a connector, it automatically queries <code className="text-[#60A5FA]">{"{{email}}"}</code> and returns the data.
        </p>
        <Button size="sm" onClick={() => setShowAdd(!showAdd)} className="bg-[#3B82F6] hover:bg-[#2563EB] border-none text-white flex-shrink-0 ml-4">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Connector
        </Button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-[#0D1117] border border-[#243044] rounded-xl p-5 mb-5 grid gap-4">
          <h4 className="font-semibold text-sm flex items-center gap-2"><Plus className="w-4 h-4 text-[#3B82F6]" /> New Connector</h4>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#8FA3BF] mb-1 block">Connector Name</label>
              <Input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Customer DB" className="bg-[#1A2235] border-[#2E3F58] text-sm" />
            </div>
            <div>
              <label className="text-xs text-[#8FA3BF] mb-1 block">Type</label>
              <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                <SelectTrigger className="bg-[#1A2235] border-[#2E3F58] text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="postgres">PostgreSQL</SelectItem>
                  <SelectItem value="rest">REST API</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {form.type === "postgres" && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="text-xs text-[#8FA3BF] mb-1 block">Host</label>
                  <Input value={form.host} onChange={e => setForm(p => ({ ...p, host: e.target.value }))}
                    placeholder="db.example.com" className="bg-[#1A2235] border-[#2E3F58] text-sm" />
                </div>
                <div>
                  <label className="text-xs text-[#8FA3BF] mb-1 block">Port</label>
                  <Input value={form.port} onChange={e => setForm(p => ({ ...p, port: e.target.value }))}
                    placeholder="5432" className="bg-[#1A2235] border-[#2E3F58] text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-[#8FA3BF] mb-1 block">Database</label>
                  <Input value={form.database} onChange={e => setForm(p => ({ ...p, database: e.target.value }))}
                    placeholder="mydb" className="bg-[#1A2235] border-[#2E3F58] text-sm" />
                </div>
                <div>
                  <label className="text-xs text-[#8FA3BF] mb-1 block">Username</label>
                  <Input value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                    className="bg-[#1A2235] border-[#2E3F58] text-sm" />
                </div>
                <div>
                  <label className="text-xs text-[#8FA3BF] mb-1 block">Password</label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} value={form.password}
                      onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                      className="bg-[#1A2235] border-[#2E3F58] text-sm pr-8" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#5A7090] hover:text-white">
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {form.type === "rest" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#8FA3BF] mb-1 block">Endpoint URL <span className="text-[#5A7090]">(use {"{{email}}"} as placeholder)</span></label>
                <Input value={form.restUrl} onChange={e => setForm(p => ({ ...p, restUrl: e.target.value }))}
                  placeholder="https://api.example.com/users?email={{email}}" className="bg-[#1A2235] border-[#2E3F58] text-sm" />
              </div>
              <div>
                <label className="text-xs text-[#8FA3BF] mb-1 block">Headers (JSON)</label>
                <Input value={form.restHeaders} onChange={e => setForm(p => ({ ...p, restHeaders: e.target.value }))}
                  placeholder='{"Authorization":"Bearer TOKEN"}' className="bg-[#1A2235] border-[#2E3F58] text-sm font-mono" />
              </div>
            </div>
          )}

          {form.type === "postgres" && (
            <div>
              <label className="text-xs text-[#8FA3BF] mb-1 block">Default Query <span className="text-[#5A7090]">(use {"{{email}}"} placeholder)</span></label>
              <Input value={form.defaultQuery} onChange={e => setForm(p => ({ ...p, defaultQuery: e.target.value }))}
                className="bg-[#1A2235] border-[#2E3F58] text-sm font-mono" />
            </div>
          )}

          <div className="flex gap-2">
            <Button type="submit" disabled={saving} size="sm" className="bg-[#3B82F6] hover:bg-[#2563EB] border-none text-white">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Database className="w-3.5 h-3.5 mr-1.5" />}
              Save Connector
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setShowAdd(false)} className="text-[#8FA3BF]">Cancel</Button>
          </div>
        </form>
      )}

      {connectors.length === 0 && !showAdd && (
        <div className="bg-[#0D1117] border border-[#243044] rounded-xl p-8 text-center text-[#8FA3BF]">
          <Database className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="font-medium mb-1">No connectors yet</p>
          <p className="text-sm text-[#5A7090]">Add a PostgreSQL or REST API connector to auto-fulfill DSAR requests.</p>
        </div>
      )}

      <div className="space-y-3">
        {connectors.map(c => (
          <div key={c.id} className="bg-[#0D1117] border border-[#243044] rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 bg-[#1A2235] border border-[#2E3F58] rounded-lg flex-shrink-0">
                <Database className="w-4 h-4 text-[#3B82F6]" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm">{c.name}</div>
                <div className="text-xs text-[#5A7090]">
                  {c.type === "postgres"
                    ? `${c.host ?? "?"}:${c.port ?? 5432}/${c.database ?? "?"} — ${c.username ?? "?"}`
                    : c.restUrl ?? "REST API"
                  }
                </div>
                {c.defaultQuery && (
                  <div className="text-xs text-[#5A7090] font-mono truncate mt-0.5">{c.defaultQuery}</div>
                )}
                {testResult[c.id] && (
                  <div className={`text-xs mt-1 flex items-center gap-1 ${testResult[c.id].success ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                    {testResult[c.id].success ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {testResult[c.id].message}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-[10px] font-bold bg-[#1A2235] text-[#8FA3BF] border border-[#2E3F58] px-2 py-0.5 rounded uppercase">{c.type}</span>
              <Button size="sm" variant="ghost" disabled={testing === c.id} onClick={() => handleTest(c.id)}
                className="text-[#8FA3BF] hover:text-white text-xs px-2">
                {testing === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <TestTube className="w-3.5 h-3.5" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(c.id)}
                className="text-[#EF4444]/60 hover:text-[#EF4444] hover:bg-[#EF4444]/10 p-2">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
