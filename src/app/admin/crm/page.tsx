'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Download, Search, Phone, Mail, MapPin } from 'lucide-react';

type LeadStatus = 'NEW' | 'CONTACTED' | 'INTERESTED' | 'CONVERTED';

interface CrmLead {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  targetExam?: string;
  status: LeadStatus;
  created_at: string;
}

const STATUS_BADGE: Record<LeadStatus, string> = {
  NEW: 'bg-blue-50 text-blue-700 border-blue-200',
  CONTACTED: 'bg-amber-50 text-amber-700 border-amber-200',
  INTERESTED: 'bg-purple-50 text-purple-700 border-purple-200',
  CONVERTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function AdminCrmPage() {
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | LeadStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  async function fetchLeads() {
    try {
      const res = await fetch('/api/admin/leads', { cache: 'no-store' });
      const data = await res.json();
      setLeads(data.leads || []);
      setLastUpdated(new Date().toLocaleTimeString('en-IN'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeads();
    const timer = setInterval(fetchLeads, 5000);
    return () => clearInterval(timer);
  }, []);

  async function updateStatus(id: string, status: LeadStatus) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    await fetch('/api/admin/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.mobile.includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.city || '').toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: leads.length,
      NEW: leads.filter((l) => l.status === 'NEW').length,
      CONTACTED: leads.filter((l) => l.status === 'CONTACTED').length,
      INTERESTED: leads.filter((l) => l.status === 'INTERESTED').length,
      CONVERTED: leads.filter((l) => l.status === 'CONVERTED').length,
    };
  }, [leads]);

  function exportCsv() {
    const header = 'Name,Mobile,Email,Location,Status,Created At\n';
    const rows = filtered
      .map(
        (l) =>
          `"${l.name}","${l.mobile}","${l.email}","${l.city || ''}","${l.status}","${l.created_at}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Student Leads CRM</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time auto-refresh every 5s • Last updated: {lastUpdated || '—'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchLeads}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 text-white px-3.5 py-2 text-xs font-semibold hover:bg-indigo-700"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
          {[
            { label: 'Total Leads', value: counts.total, color: 'text-slate-900' },
            { label: 'New', value: counts.NEW, color: 'text-blue-600' },
            { label: 'Contacted', value: counts.CONTACTED, color: 'text-amber-600' },
            { label: 'Interested', value: counts.INTERESTED, color: 'text-purple-600' },
            { label: 'Converted', value: counts.CONVERTED, color: 'text-emerald-600' },
          ].map((k) => (
            <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500">{k.label}</p>
              <p className={`text-2xl font-bold mt-1 ${k.color}`}>{k.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, mobile, email, location..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'NEW', 'CONTACTED', 'INTERESTED', 'CONVERTED'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Leads Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading leads...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No leads found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Entrance Exam</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3">Captured At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">{lead.name}</td>
                      <td className="px-4 py-3 space-y-0.5 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" /> {lead.mobile}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" /> {lead.email}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {lead.city || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-indigo-700">
                        {lead.targetExam || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={lead.status}
                          onChange={(e) => updateStatus(lead.id, e.target.value as LeadStatus)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                            STATUS_BADGE[lead.status] || STATUS_BADGE.NEW
                          }`}
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONTACTED">CONTACTED</option>
                          <option value="INTERESTED">INTERESTED</option>
                          <option value="CONVERTED">CONVERTED</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(lead.created_at).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
