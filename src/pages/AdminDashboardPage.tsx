import React, { useEffect, useState } from 'react';
import { Download, Lock, LogOut, Plus, Save, Send, Trash2 } from 'lucide-react';
import type {
  BlogCategory,
  ChatSession,
  ClientPortalProject,
  CmsContent,
  LeadStatus,
  LeadSubmission,
  ProjectCategory,
} from '../types/agency.ts';
import { usePageSEO } from '../utils/seo.ts';

interface AdminDashboardPageProps {
  cms: CmsContent;
  onCmsUpdated: (next: CmsContent) => void;
}

type AdminTab =
  | 'leads'
  | 'chats'
  | 'portals'
  | 'projects'
  | 'services'
  | 'testimonials'
  | 'blog'
  | 'pricing-faqs'
  | 'settings';

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Consultation Booked',
  'Proposal Sent',
  'Won',
  'Lost',
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  cms,
  onCmsUpdated,
}) => {
  const [token, setToken] = useState<string>('');
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [leads, setLeads] = useState<LeadSubmission[]>([]);
  const [leadFilter, setLeadFilter] = useState<'All' | LeadStatus>('All');

  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [chatReplyText, setChatReplyText] = useState<Record<string, string>>({});

  const [portalProjects, setPortalProjects] = useState<ClientPortalProject[]>([]);
  const [selectedPortalId, setSelectedPortalId] = useState<string>('');
  const [portalReply, setPortalReply] = useState('');
  const [newPortalForm, setNewPortalForm] = useState({
    clientName: '',
    companyName: '',
    clientEmail: '',
    projectTitle: '',
    domain: '',
  });
  const [newMilestone, setNewMilestone] = useState({ title: '', description: '', dueDate: '' });
  const [newInvoice, setNewInvoice] = useState({ title: '', amount: '', dueDate: '' });

  const [draftCms, setDraftCms] = useState<CmsContent>(cms);
  const [saveMessage, setSaveMessage] = useState('');

  usePageSEO({
    title: 'Agency CMS & Lead Console | Boomtech22 Agency',
    description: 'Manage leads, live chat sessions, client portals, projects, services, testimonials, blog posts, and analytics.',
    path: '/admin',
  });

  useEffect(() => {
    setDraftCms(cms);
  }, [cms]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { needsSetup?: boolean }) => {
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch(() => setNeedsSetup(false));
  }, []);

  const fetchAdminData = async (authToken: string) => {
    const headers = { Authorization: `Bearer ${authToken}` };
    const [leadsRes, chatsRes, portalsRes] = await Promise.all([
      fetch('/api/admin/leads', { headers }),
      fetch('/api/admin/chats', { headers }),
      fetch('/api/admin/portal', { headers }),
    ]);

    if (leadsRes.ok) {
      const d = (await leadsRes.json()) as { leads: LeadSubmission[] };
      setLeads(d.leads);
    }
    if (chatsRes.ok) {
      const d = (await chatsRes.json()) as { chatSessions: ChatSession[] };
      setChatSessions(d.chatSessions);
    }
    if (portalsRes.ok) {
      const d = (await portalsRes.json()) as { projects: ClientPortalProject[] };
      setPortalProjects(d.projects);
      if (d.projects.length > 0 && !selectedPortalId) {
        setSelectedPortalId(d.projects[0].id);
      }
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        setToken(data.token);
        setPasscodeInput('');
        setNeedsSetup(false);
        await fetchAdminData(data.token);
      }
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateLead = async (id: string, status: LeadStatus, notes: string) => {
    const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, notes }),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead: LeadSubmission };
      setLeads((prev) => prev.map((item) => (item.id === id ? data.lead : item)));
    }
  };

  const handleDeleteLead = async (id: string) => {
    const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setLeads((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleExportLeadsCsv = () => {
    const headers = [
      'Name',
      'Business',
      'Email',
      'Phone',
      'Website',
      'Service',
      'Budget',
      'Source',
      'Status',
      'Date Submitted',
      'Message',
    ];
    const rows = leads.map((l) =>
      [
        l.name,
        l.business,
        l.email,
        l.phone,
        l.website,
        l.service,
        l.budget,
        l.leadSource,
        l.status,
        l.dateSubmitted,
        l.message,
      ]
        .map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `boomtech22-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReplyChat = async (sessionId: string) => {
    const text = (chatReplyText[sessionId] || '').trim();
    if (!text) return;
    const res = await fetch(`/api/admin/chats/${encodeURIComponent(sessionId)}/reply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const data = (await res.json()) as { session: ChatSession };
      setChatSessions((prev) => prev.map((s) => (s.id === sessionId ? data.session : s)));
      setChatReplyText((prev) => ({ ...prev, [sessionId]: '' }));
    }
  };

  const updatePortalInState = (updated: ClientPortalProject) => {
    setPortalProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleCreatePortalProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage('');
    const res = await fetch('/api/admin/portal', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newPortalForm),
    });
    const data = (await res.json()) as { project?: ClientPortalProject; error?: string };
    if (res.ok && data.project) {
      setPortalProjects((prev) => [data.project!, ...prev]);
      setSelectedPortalId(data.project.id);
      setNewPortalForm({
        clientName: '',
        companyName: '',
        clientEmail: '',
        projectTitle: '',
        domain: '',
      });
      setSaveMessage('Created new client portal workspace.');
    } else {
      setSaveMessage(data.error || 'Could not create portal workspace.');
    }
  };

  const handleSavePortalStatus = async (proj: ClientPortalProject) => {
    const res = await fetch(`/api/admin/portal/${encodeURIComponent(proj.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPhase: proj.currentPhase,
        progressPercent: proj.progressPercent,
        statusUpdateSummary: proj.statusUpdateSummary,
        targetLaunchDate: proj.targetLaunchDate,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { project: ClientPortalProject };
      updatePortalInState(data.project);
      setSaveMessage('Saved client project status update.');
    }
  };

  const handleAddPortalMilestone = async (projectId: string) => {
    if (!newMilestone.title.trim()) return;
    const res = await fetch(`/api/admin/portal/${encodeURIComponent(projectId)}/milestone`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newMilestone),
    });
    if (res.ok) {
      const data = (await res.json()) as { project: ClientPortalProject };
      updatePortalInState(data.project);
      setNewMilestone({ title: '', description: '', dueDate: '' });
    }
  };

  const handleUpdateMilestoneStatus = async (
    projectId: string,
    msId: string,
    status: 'Completed' | 'In Progress' | 'Upcoming',
  ) => {
    const res = await fetch(
      `/api/admin/portal/${encodeURIComponent(projectId)}/milestone/${encodeURIComponent(msId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      },
    );
    if (res.ok) {
      const data = (await res.json()) as { project: ClientPortalProject };
      updatePortalInState(data.project);
    }
  };

  const handleAddPortalInvoice = async (projectId: string) => {
    const amount = Number(newInvoice.amount);
    if (!newInvoice.title.trim() || Number.isNaN(amount) || amount <= 0) return;
    const res = await fetch(`/api/admin/portal/${encodeURIComponent(projectId)}/invoice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: newInvoice.title.trim(),
        amount,
        dueDate: newInvoice.dueDate,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { project: ClientPortalProject };
      updatePortalInState(data.project);
      setNewInvoice({ title: '', amount: '', dueDate: '' });
    }
  };

  const handleUpdateInvoiceStatus = async (
    projectId: string,
    invId: string,
    status: 'Paid' | 'Pending' | 'Overdue',
  ) => {
    const res = await fetch(
      `/api/admin/portal/${encodeURIComponent(projectId)}/invoice/${encodeURIComponent(invId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      },
    );
    if (res.ok) {
      const data = (await res.json()) as { project: ClientPortalProject };
      updatePortalInState(data.project);
    }
  };

  const handleSendPortalReply = async (projectId: string) => {
    if (!portalReply.trim()) return;
    const res = await fetch(`/api/admin/portal/${encodeURIComponent(projectId)}/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: portalReply.trim() }),
    });
    if (res.ok) {
      const data = (await res.json()) as { project: ClientPortalProject };
      updatePortalInState(data.project);
      setPortalReply('');
    }
  };

  const saveCollection = async <K extends keyof CmsContent>(collection: K, data: CmsContent[K]) => {
    setSaveMessage('');
    const res = await fetch(`/api/admin/cms/${collection}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ data }),
    });
    const result = (await res.json()) as { cms?: CmsContent; error?: string };
    if (!res.ok || !result.cms) {
      setSaveMessage(result.error || 'Failed to save changes.');
      return;
    }
    onCmsUpdated(result.cms);
    setSaveMessage(`Saved ${collection} changes.`);
  };

  if (!token) {
    return (
      <div className="min-h-[70vh] bg-slate-50 py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94631A]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Boomtech22 Agency Console</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {needsSetup ? 'Claim Admin Passcode' : 'Admin Sign In'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {needsSetup
                ? 'First-run setup: set an agency passcode (minimum 8 characters) to manage leads, client portals, live chats, and website content.'
                : 'Enter your agency passcode to manage leads, client portals, live chats, projects, and settings.'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-sm font-medium text-slate-700 mb-1.5">
                {needsSetup ? 'New Admin Passcode' : 'Admin Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
              />
            </div>

            {authError && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || needsSetup === null}
              className="w-full h-11 rounded-lg bg-[#090A0D] hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {authLoading
                ? 'Verifying...'
                : needsSetup
                  ? 'Set Passcode & Open Console'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredLeads =
    leadFilter === 'All' ? leads : leads.filter((l) => l.status === leadFilter);
  const activePortal = portalProjects.find((p) => p.id === selectedPortalId) || portalProjects[0];

  return (
    <div className="min-h-[80vh] bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Boomtech22 Agency CMS &amp; Operations Console
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage leads, live chat desk, client portals, projects, services, testimonials, blog posts, and tracking tags.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToken('')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 self-start"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl">
          {(
            [
              ['leads', `Leads (${leads.length})`],
              ['chats', `Live Chat (${chatSessions.length})`],
              ['portals', `Client Portals (${portalProjects.length})`],
              ['projects', 'Projects'],
              ['services', 'Services'],
              ['testimonials', 'Testimonials'],
              ['blog', 'Blog Posts'],
              ['pricing-faqs', 'Pricing & FAQs'],
              ['settings', 'Settings & Analytics'],
            ] as [AdminTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSaveMessage('');
                setActiveTab(id);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === id
                  ? 'bg-[#090A0D] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {saveMessage && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 font-medium">
            {saveMessage}
          </div>
        )}

        {/* 1. LEADS PIPELINE */}
        {activeTab === 'leads' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...LEAD_STATUSES] as ('All' | LeadStatus)[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setLeadFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      leadFilter === st
                        ? 'bg-[#090A0D] text-white border-[#090A0D]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleExportLeadsCsv}
                disabled={leads.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            {filteredLeads.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600">
                No leads recorded in this status yet. Submissions from Audit, Consultation, Contact, and Live Chat forms appear here automatically.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-medium text-slate-500">
                          {lead.leadSource} ·{' '}
                          <span className="font-mono tabular-nums">
                            {new Date(lead.dateSubmitted).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {lead.name}
                          {lead.business ? ` — ${lead.business}` : ''}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {lead.email}
                          {lead.phone ? ` · ${lead.phone}` : ''}
                          {lead.website ? ` · ${lead.website}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <label htmlFor={`status-${lead.id}`} className="sr-only">
                          Lead Status
                        </label>
                        <select
                          id={`status-${lead.id}`}
                          value={lead.status}
                          onChange={(e) =>
                            handleUpdateLead(
                              lead.id,
                              e.target.value as LeadStatus,
                              lead.notes || '',
                            )
                          }
                          className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 bg-white"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead.id)}
                          aria-label={`Delete lead from ${lead.name}`}
                          className="w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-200 inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      <div>
                        <span className="font-semibold text-slate-800">Service:</span> {lead.service}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Budget:</span> {lead.budget}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Preferred Slot:</span>{' '}
                        {lead.preferredDate
                          ? `${lead.preferredDate} ${lead.preferredTime || ''}`
                          : 'N/A'}
                      </div>
                    </div>

                    {lead.message && (
                      <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                        {lead.message}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. LIVE CHAT DESK */}
        {activeTab === 'chats' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Live Chat Agent Availability</h2>
                <p className="text-sm text-slate-600">
                  When set to Away/Offline, the widget automatically prompts visitors for their Name &amp; Email and captures them as leads.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...draftCms.settings,
                    liveChatOnline: !draftCms.settings.liveChatOnline,
                  };
                  setDraftCms((prev) => ({ ...prev, settings: next }));
                  saveCollection('settings', next);
                }}
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap ${
                  draftCms.settings.liveChatOnline
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200'
                }`}
              >
                {draftCms.settings.liveChatOnline ? 'Status: Online (Available)' : 'Status: Offline (Lead Capture Mode)'}
              </button>
            </div>

            {chatSessions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600">
                No live chat conversations yet.
              </div>
            ) : (
              <div className="space-y-4">
                {chatSessions.map((session) => (
                  <div
                    key={session.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {session.visitorName}
                          {session.visitorEmail ? ` (${session.visitorEmail})` : ''}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {session.status === 'offline_lead' ? 'Offline Lead Capture' : 'Live Chat Session'} ·{' '}
                          <span className="font-mono tabular-nums">
                            {new Date(session.updatedAt).toLocaleString()}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 max-h-56 overflow-y-auto bg-slate-50 p-4 rounded-xl border border-slate-200">
                      {session.messages.map((m) => (
                        <div key={m.id} className="text-sm">
                          <span className="font-semibold text-slate-900">{m.senderName}: </span>
                          <span className="text-slate-700">{m.text}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatReplyText[session.id] || ''}
                        onChange={(e) =>
                          setChatReplyText((prev) => ({ ...prev, [session.id]: e.target.value }))
                        }
                        placeholder="Reply to visitor..."
                        className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleReplyChat(session.id)}
                        className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-[#090A0D] text-white text-xs font-semibold"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Send Reply</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. CLIENT PORTALS */}
        {activeTab === 'portals' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreatePortalProject}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">Create New Client Portal Workspace</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Client Name"
                  value={newPortalForm.clientName}
                  onChange={(e) => setNewPortalForm({ ...newPortalForm, clientName: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Company Name"
                  value={newPortalForm.companyName}
                  onChange={(e) => setNewPortalForm({ ...newPortalForm, companyName: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Client Email"
                  value={newPortalForm.clientEmail}
                  onChange={(e) => setNewPortalForm({ ...newPortalForm, clientEmail: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Project Title"
                  value={newPortalForm.projectTitle}
                  onChange={(e) => setNewPortalForm({ ...newPortalForm, projectTitle: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-[#090A0D] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Portal</span>
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-2">
              {portalProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPortalId(p.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                    activePortal?.id === p.id
                      ? 'bg-[#090A0D] text-white border-[#090A0D]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {p.companyName} ({p.clientName})
                </button>
              ))}
            </div>

            {activePortal && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status & Milestones */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    Project Status — {activePortal.companyName}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Current Phase</label>
                      <input
                        type="text"
                        value={activePortal.currentPhase}
                        onChange={(e) =>
                          updatePortalInState({ ...activePortal, currentPhase: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Progress (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={activePortal.progressPercent}
                        onChange={(e) =>
                          updatePortalInState({
                            ...activePortal,
                            progressPercent: Number(e.target.value),
                          })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Status Summary</label>
                    <textarea
                      rows={2}
                      value={activePortal.statusUpdateSummary}
                      onChange={(e) =>
                        updatePortalInState({
                          ...activePortal,
                          statusUpdateSummary: e.target.value,
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSavePortalStatus(activePortal)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#090A0D] text-white text-xs font-semibold"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Status Update</span>
                  </button>

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h4 className="text-sm font-bold text-slate-900">Milestones</h4>
                    {activePortal.milestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                      >
                        <span className="font-medium text-slate-800">{ms.title}</span>
                        <select
                          value={ms.status}
                          onChange={(e) =>
                            handleUpdateMilestoneStatus(
                              activePortal.id,
                              ms.id,
                              e.target.value as 'Completed' | 'In Progress' | 'Upcoming',
                            )
                          }
                          className="h-8 px-2 rounded border border-slate-300 bg-white text-xs"
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    ))}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Milestone title"
                        value={newMilestone.title}
                        onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                        className="h-9 px-2.5 rounded border border-slate-300 text-xs"
                      />
                      <input
                        type="date"
                        value={newMilestone.dueDate}
                        onChange={(e) => setNewMilestone({ ...newMilestone, dueDate: e.target.value })}
                        className="h-9 px-2.5 rounded border border-slate-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddPortalMilestone(activePortal.id)}
                        className="h-9 px-3 rounded bg-slate-900 text-white text-xs font-semibold"
                      >
                        Add Milestone
                      </button>
                    </div>
                  </div>
                </div>

                {/* Messages & Invoices */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-slate-900">Client Messages</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      {activePortal.messages.map((m) => (
                        <div key={m.id}>
                          <span className="font-bold text-slate-900">{m.senderName}: </span>
                          <span className="text-slate-700">{m.text}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={portalReply}
                        onChange={(e) => setPortalReply(e.target.value)}
                        placeholder={`Reply to ${activePortal.clientName}...`}
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendPortalReply(activePortal.id)}
                        className="h-9 px-4 rounded-lg bg-[#D4A24E] text-[#090A0D] text-xs font-semibold"
                      >
                        Send
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h4 className="text-sm font-bold text-slate-900">Invoices</h4>
                    {activePortal.invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                      >
                        <div>
                          <span className="font-mono font-semibold">{inv.invoiceNumber}</span> —{' '}
                          {inv.title} (${inv.amount})
                        </div>
                        <select
                          value={inv.status}
                          onChange={(e) =>
                            handleUpdateInvoiceStatus(
                              activePortal.id,
                              inv.id,
                              e.target.value as 'Paid' | 'Pending' | 'Overdue',
                            )
                          }
                          className="h-8 px-2 rounded border border-slate-300 bg-white text-xs"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Overdue">Overdue</option>
                        </select>
                      </div>
                    ))}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="Invoice title"
                        value={newInvoice.title}
                        onChange={(e) => setNewInvoice({ ...newInvoice, title: e.target.value })}
                        className="sm:col-span-2 h-9 px-2.5 rounded border border-slate-300 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Amount ($)"
                        value={newInvoice.amount}
                        onChange={(e) => setNewInvoice({ ...newInvoice, amount: e.target.value })}
                        className="h-9 px-2.5 rounded border border-slate-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddPortalInvoice(activePortal.id)}
                        className="h-9 px-3 rounded bg-slate-900 text-white text-xs font-semibold"
                      >
                        Issue Invoice
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. PROJECTS CMS */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            {draftCms.projects.map((proj, index) => (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{proj.businessName}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftCms((prev) => ({
                        ...prev,
                        projects: prev.projects.filter((p) => p.id !== proj.id),
                      }))
                    }
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Business Name</label>
                    <input
                      type="text"
                      value={proj.businessName}
                      onChange={(e) => {
                        const next = [...draftCms.projects];
                        next[index] = { ...proj, businessName: e.target.value };
                        setDraftCms({ ...draftCms, projects: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Domain</label>
                    <input
                      type="text"
                      value={proj.domain}
                      onChange={(e) => {
                        const next = [...draftCms.projects];
                        next[index] = { ...proj, domain: e.target.value };
                        setDraftCms({ ...draftCms, projects: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Industry</label>
                    <input
                      type="text"
                      value={proj.industry}
                      onChange={(e) => {
                        const next = [...draftCms.projects];
                        next[index] = { ...proj, industry: e.target.value };
                        setDraftCms({ ...draftCms, projects: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Screenshot URL
                    </label>
                    <input
                      type="text"
                      value={proj.screenshotUrl}
                      onChange={(e) => {
                        const next = [...draftCms.projects];
                        next[index] = { ...proj, screenshotUrl: e.target.value };
                        setDraftCms({ ...draftCms, projects: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Verified Client Metric (Optional)
                    </label>
                    <input
                      type="text"
                      value={proj.verifiedMetric || ''}
                      placeholder="Only add agency-verified metrics"
                      onChange={(e) => {
                        const next = [...draftCms.projects];
                        next[index] = { ...proj, verifiedMetric: e.target.value };
                        setDraftCms({ ...draftCms, projects: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...draftCms.projects];
                      next[index] = { ...proj, description: e.target.value };
                      setDraftCms({ ...draftCms, projects: next });
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  setDraftCms((prev) => ({
                    ...prev,
                    projects: [
                      ...prev.projects,
                      {
                        id: `proj-${Date.now()}`,
                        businessName: 'New Client Project',
                        domain: 'example.com',
                        url: 'https://example.com',
                        industry: 'Service Business',
                        servicesProvided: ['Website Design', 'SEO'],
                        categories: ['Web Design', 'SEO'] as ProjectCategory[],
                        description: 'Describe the scope and goals delivered.',
                        screenshotUrl: '/src/assets/images/work_zaridapay_ui_1795425045255.jpg',
                        verifiedMetric: '',
                        featured: true,
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <Plus className="w-4 h-4" />
                <span>Add Project</span>
              </button>
              <button
                type="button"
                onClick={() => saveCollection('projects', draftCms.projects)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save Projects</span>
              </button>
            </div>
          </div>
        )}

        {/* 5. SERVICES CMS */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            {draftCms.services.map((srv, index) => (
              <div key={srv.id} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Service Title</label>
                    <input
                      type="text"
                      value={srv.title}
                      onChange={(e) => {
                        const next = [...draftCms.services];
                        next[index] = { ...srv, title: e.target.value };
                        setDraftCms({ ...draftCms, services: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">CTA Label</label>
                    <input
                      type="text"
                      value={srv.ctaLabel}
                      onChange={(e) => {
                        const next = [...draftCms.services];
                        next[index] = { ...srv, ctaLabel: e.target.value };
                        setDraftCms({ ...draftCms, services: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Short Description</label>
                  <textarea
                    rows={2}
                    value={srv.shortDescription}
                    onChange={(e) => {
                      const next = [...draftCms.services];
                      next[index] = { ...srv, shortDescription: e.target.value };
                      setDraftCms({ ...draftCms, services: next });
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => saveCollection('services', draftCms.services)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
            >
              <Save className="w-4 h-4" />
              <span>Save Services</span>
            </button>
          </div>
        )}

        {/* 6. TESTIMONIALS CMS */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            {draftCms.testimonials.map((t, index) => (
              <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Client Name</label>
                    <input
                      type="text"
                      value={t.clientName}
                      onChange={(e) => {
                        const next = [...draftCms.testimonials];
                        next[index] = { ...t, clientName: e.target.value };
                        setDraftCms({ ...draftCms, testimonials: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Company</label>
                    <input
                      type="text"
                      value={t.company}
                      onChange={(e) => {
                        const next = [...draftCms.testimonials];
                        next[index] = { ...t, company: e.target.value };
                        setDraftCms({ ...draftCms, testimonials: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Project Type</label>
                    <input
                      type="text"
                      value={t.projectType}
                      onChange={(e) => {
                        const next = [...draftCms.testimonials];
                        next[index] = { ...t, projectType: e.target.value };
                        setDraftCms({ ...draftCms, testimonials: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Verified Quote Text
                  </label>
                  <textarea
                    rows={3}
                    value={t.quote}
                    placeholder="Add verified client quote when supplied..."
                    onChange={(e) => {
                      const next = [...draftCms.testimonials];
                      next[index] = {
                        ...t,
                        quote: e.target.value,
                        isPlaceholder: e.target.value.trim().length === 0,
                      };
                      setDraftCms({ ...draftCms, testimonials: next });
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => saveCollection('testimonials', draftCms.testimonials)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
            >
              <Save className="w-4 h-4" />
              <span>Save Testimonials</span>
            </button>
          </div>
        )}

        {/* 7. BLOG CMS */}
        {activeTab === 'blog' && (
          <div className="space-y-6">
            {draftCms.blogPosts.map((post, index) => (
              <div key={post.id} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
                    <input
                      type="text"
                      value={post.title}
                      onChange={(e) => {
                        const next = [...draftCms.blogPosts];
                        next[index] = { ...post, title: e.target.value };
                        setDraftCms({ ...draftCms, blogPosts: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                    <select
                      value={post.category}
                      onChange={(e) => {
                        const next = [...draftCms.blogPosts];
                        next[index] = { ...post, category: e.target.value as BlogCategory };
                        setDraftCms({ ...draftCms, blogPosts: next });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {['Web Design', 'SEO', 'Google Ads', 'Local SEO', 'Digital Marketing', 'Business Growth'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Excerpt</label>
                  <textarea
                    rows={2}
                    value={post.excerpt}
                    onChange={(e) => {
                      const next = [...draftCms.blogPosts];
                      next[index] = { ...post, excerpt: e.target.value };
                      setDraftCms({ ...draftCms, blogPosts: next });
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => saveCollection('blogPosts', draftCms.blogPosts)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
            >
              <Save className="w-4 h-4" />
              <span>Save Blog Posts</span>
            </button>
          </div>
        )}

        {/* 8. PRICING & FAQS */}
        {activeTab === 'pricing-faqs' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Pricing Packages</h2>
              {draftCms.pricingPlans.map((plan, index) => (
                <div key={plan.id} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Package Name</label>
                      <input
                        type="text"
                        value={plan.name}
                        onChange={(e) => {
                          const next = [...draftCms.pricingPlans];
                          next[index] = { ...plan, name: e.target.value };
                          setDraftCms({ ...draftCms, pricingPlans: next });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Optional Price Label</label>
                      <input
                        type="text"
                        value={plan.customPriceLabel || ''}
                        placeholder="e.g. From $500 (or leave blank)"
                        onChange={(e) => {
                          const next = [...draftCms.pricingPlans];
                          next[index] = { ...plan, customPriceLabel: e.target.value };
                          setDraftCms({ ...draftCms, pricingPlans: next });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">CTA Button Label</label>
                      <input
                        type="text"
                        value={plan.ctaLabel}
                        onChange={(e) => {
                          const next = [...draftCms.pricingPlans];
                          next[index] = { ...plan, ctaLabel: e.target.value };
                          setDraftCms({ ...draftCms, pricingPlans: next });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => saveCollection('pricingPlans', draftCms.pricingPlans)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save Pricing Packages</span>
              </button>
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">FAQs</h2>
              {draftCms.faqs.map((faq, index) => (
                <div key={faq.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...draftCms.faqs];
                      next[index] = { ...faq, question: e.target.value };
                      setDraftCms({ ...draftCms, faqs: next });
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...draftCms.faqs];
                      next[index] = { ...faq, answer: e.target.value };
                      setDraftCms({ ...draftCms, faqs: next });
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => saveCollection('faqs', draftCms.faqs)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save FAQs</span>
              </button>
            </div>
          </div>
        )}

        {/* 9. SETTINGS & ANALYTICS */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Agency Email</label>
                <input
                  type="email"
                  value={draftCms.settings.email}
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, email: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">WhatsApp Display</label>
                <input
                  type="text"
                  value={draftCms.settings.whatsappDisplay}
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, whatsappDisplay: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Secondary Phone (Tel Link)
                </label>
                <input
                  type="tel"
                  value={draftCms.settings.secondaryPhone}
                  placeholder="+17604135316"
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, secondaryPhone: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Secondary Phone Display
                </label>
                <input
                  type="text"
                  value={draftCms.settings.secondaryPhoneDisplay}
                  placeholder="+1 (760) 413-5316"
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, secondaryPhoneDisplay: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Google Business Profile Review URL
                </label>
                <input
                  type="url"
                  value={draftCms.settings.gbpReviewUrl}
                  placeholder="https://g.page/r/CdJcOL_FzSsSEBM/review"
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, gbpReviewUrl: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Starting Price Note
                </label>
                <input
                  type="text"
                  value={draftCms.settings.startingPriceNote}
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, startingPriceNote: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  External Calendar Booking URL (Optional)
                </label>
                <input
                  type="url"
                  value={draftCms.settings.bookingCalendarUrl}
                  placeholder="https://cal.com/your-link"
                  onChange={(e) =>
                    setDraftCms({
                      ...draftCms,
                      settings: { ...draftCms.settings, bookingCalendarUrl: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Analytics, Search Console &amp; Ad Pixels
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Google Analytics 4 Measurement ID
                  </label>
                  <input
                    type="text"
                    placeholder="G-XXXXXXXXXX"
                    value={draftCms.settings.ga4MeasurementId}
                    onChange={(e) =>
                      setDraftCms({
                        ...draftCms,
                        settings: { ...draftCms.settings, ga4MeasurementId: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Google Search Console Verification Token
                  </label>
                  <input
                    type="text"
                    value={draftCms.settings.gscVerificationToken}
                    onChange={(e) =>
                      setDraftCms({
                        ...draftCms,
                        settings: { ...draftCms.settings, gscVerificationToken: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Google Ads Conversion ID
                  </label>
                  <input
                    type="text"
                    placeholder="AW-XXXXXXXXXX"
                    value={draftCms.settings.googleAdsConversionId}
                    onChange={(e) =>
                      setDraftCms({
                        ...draftCms,
                        settings: { ...draftCms.settings, googleAdsConversionId: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Meta Pixel ID
                  </label>
                  <input
                    type="text"
                    value={draftCms.settings.metaPixelId}
                    onChange={(e) =>
                      setDraftCms({
                        ...draftCms,
                        settings: { ...draftCms.settings, metaPixelId: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => saveCollection('settings', draftCms.settings)}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings &amp; Analytics</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
