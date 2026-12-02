"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Search, Download, RefreshCw } from "lucide-react";

interface LeadItem {
  id: string;
  source: string;
  email: string;
  phone: string | null;
  message: string;
  status: string;
  internalNotes: string | null;
  createdAt: string;
}

const LEAD_STATUSES = ["NEW", "CONTACTED", "CONVERTED", "ARCHIVED"] as const;

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  const loadLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());
    const res = await fetch(`/api/admin/leads?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setLeads(data.leads || []);
    }
    setLoading(false);
  }, [statusFilter, query]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) loadLeads();
  };

  const exportCsv = () => {
    const headers = ["Date", "Status", "Email", "Phone", "Message"];
    const rows = leads.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.status,
      l.email,
      l.phone || "",
      l.message,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bond-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Concierge Leads</h1>
          <p className="text-xs text-gray-500">Track and follow up on customer concierge inquiries.</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B0E14] text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer self-start"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by email, phone, or message..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
        >
          <option value="ALL">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadLeads}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium hover:bg-gray-50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm divide-y divide-gray-100">
        {loading ? (
          <div className="p-10 text-center text-xs text-gray-400">Loading leads...</div>
        ) : leads.length === 0 ? (
          <div className="p-10 text-center text-xs text-gray-400">No leads yet.</div>
        ) : (
          leads.map((l) => (
            <div key={l.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <strong className="text-gray-900">{l.email}</strong>
                  {l.phone && <span className="text-gray-500">· {l.phone}</span>}
                  <span className="text-[11px] text-gray-400">
                    · {new Date(l.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">{l.message}</p>
              </div>
              <select
                value={l.status}
                onChange={(e) => updateStatus(l.id, e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold bg-gray-50 shrink-0 cursor-pointer"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
