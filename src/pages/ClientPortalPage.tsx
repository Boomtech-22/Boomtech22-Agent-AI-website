import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FolderOpen,
  Lock,
  LogOut,
  MessageSquare,
  Printer,
  Receipt,
  Send,
  Upload,
  User,
  X,
} from 'lucide-react';
import type { ClientPortalProject, PortalFile, PortalInvoice } from '../types/agency.ts';
import { usePageSEO } from '../utils/seo.ts';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';

type PortalTab = 'milestones' | 'files' | 'messages' | 'invoices';

export const ClientPortalPage: React.FC = () => {
  const [token, setToken] = useState('');
  const [project, setProject] = useState<ClientPortalProject | null>(null);
  const [authStep, setAuthStep] = useState<'email' | 'setup' | 'login'>('email');
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [clientPreviewInfo, setClientPreviewInfo] = useState<{
    companyName?: string;
    clientName?: string;
  }>({});
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<PortalTab>('milestones');
  const [messageText, setMessageText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const [uploadName, setUploadName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<PortalFile['category']>('Asset');
  const [uploadNotes, setUploadNotes] = useState('');
  const [uploadBase64, setUploadBase64] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [portalFeedback, setPortalFeedback] = useState('');

  const [selectedInvoice, setSelectedInvoice] = useState<PortalInvoice | null>(null);

  const schemas = useMemo(() => [], []);

  usePageSEO({
    title: 'Client Portal | Boomtech22 Agency',
    description:
      'Secure Boomtech22 Agency client portal for tracking project milestones, accessing deliverables, messaging your project manager, and viewing invoices.',
    path: '/portal',
    schemas,
  });

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/portal/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as {
        found?: boolean;
        needsSetup?: boolean;
        companyName?: string;
        clientName?: string;
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || 'Please enter a valid email address.');
        return;
      }
      if (!data.found) {
        setAuthError(
          'No active client portal workspace was found for that email. Please confirm with your project manager.',
        );
        return;
      }
      setClientPreviewInfo({
        companyName: data.companyName,
        clientName: data.clientName,
      });
      setAuthStep(data.needsSetup ? 'setup' : 'login');
    } catch {
      setAuthError('Unable to reach the portal server. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSetupPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.length < 6) {
      setAuthError('Passcode must be at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/portal/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), passcode }),
      });
      const data = (await res.json()) as {
        token?: string;
        project?: ClientPortalProject;
        error?: string;
      };
      if (!res.ok || !data.token || !data.project) {
        setAuthError(data.error || 'Unable to activate your portal account.');
        return;
      }
      setToken(data.token);
      setProject(data.project);
      setPasscode('');
      setConfirmPasscode('');
    } catch {
      setAuthError('Network error during portal activation.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), passcode }),
      });
      const data = (await res.json()) as {
        token?: string;
        project?: ClientPortalProject;
        error?: string;
      };
      if (!res.ok || !data.token || !data.project) {
        setAuthError(data.error || 'Invalid email or passcode.');
        return;
      }
      setToken(data.token);
      setProject(data.project);
      setPasscode('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !token) return;
    setSendingMsg(true);
    setPortalFeedback('');
    try {
      const res = await fetch('/api/portal/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: messageText.trim() }),
      });
      const data = (await res.json()) as { project?: ClientPortalProject; error?: string };
      if (res.ok && data.project) {
        setProject(data.project);
        setMessageText('');
      } else {
        setPortalFeedback(data.error || 'Could not send message.');
      }
    } catch {
      setPortalFeedback('Network error while sending message.');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setPortalFeedback('Please select a file smaller than 2 MB.');
      return;
    }
    setUploadName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim() || !token) {
      setPortalFeedback('Please choose a file or enter an asset filename.');
      return;
    }
    setUploadingFile(true);
    setPortalFeedback('');
    try {
      const res = await fetch('/api/portal/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: uploadName.trim(),
          category: uploadCategory,
          notes: uploadNotes.trim(),
          base64Content: uploadBase64 || undefined,
        }),
      });
      const data = (await res.json()) as { project?: ClientPortalProject; error?: string };
      if (res.ok && data.project) {
        setProject(data.project);
        setUploadName('');
        setUploadNotes('');
        setUploadBase64('');
        setPortalFeedback('File uploaded and shared with your project manager.');
      } else {
        setPortalFeedback(data.error || 'Could not upload file.');
      }
    } catch {
      setPortalFeedback('Network error during file upload.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownloadPortalFile = async (file: PortalFile) => {
    if (!file.downloadUrl) return;
    if (file.downloadUrl.startsWith('/api/portal/files/')) {
      const res = await fetch(file.downloadUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
      return;
    }
    const safe = sanitizeExternalUrl(file.downloadUrl);
    if (safe) {
      const link = document.createElement('a');
      link.href = safe;
      link.download = file.name;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
  };

  if (!token || !project) {
    return (
      <div className="min-h-[75vh] bg-slate-50 py-16 sm:py-20 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94631A]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Boomtech22 Client Portal</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {authStep === 'setup'
                ? 'Activate Your Client Portal'
                : authStep === 'login'
                  ? `Sign In — ${clientPreviewInfo.companyName || 'Client Workspace'}`
                  : 'Access Your Project Workspace'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {authStep === 'email' &&
                'View real-time project milestones, uploaded deliverables, manager messages, and invoices.'}
              {authStep === 'setup' &&
                `Welcome, ${clientPreviewInfo.clientName || 'Client'}. Set a private passcode to secure your workspace.`}
              {authStep === 'login' &&
                `Enter your passcode for ${email} to open your project dashboard.`}
            </p>
          </div>

          {authStep === 'email' && (
            <form onSubmit={handleCheckEmail} className="space-y-4">
              <div>
                <label htmlFor="portal-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Client Email Address
                </label>
                <input
                  id="portal-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@yourcompany.com"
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
                disabled={authLoading}
                className="w-full h-11 rounded-lg bg-[#090A0D] hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {authLoading ? 'Checking Account...' : 'Continue to Portal'}
              </button>

              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <p className="text-xs text-slate-500">Active client workspaces ready for first-time activation:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEmail('martin@wheatleycapital.co.uk')}
                    className="text-xs font-medium text-[#94631A] hover:underline"
                  >
                    martin@wheatleycapital.co.uk
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => setEmail('austin@burkestriping.com')}
                    className="text-xs font-medium text-[#94631A] hover:underline"
                  >
                    austin@burkestriping.com
                  </button>
                </div>
              </div>
            </form>
          )}

          {authStep === 'setup' && (
            <form onSubmit={handleSetupPasscode} className="space-y-4">
              <div>
                <label htmlFor="portal-new-pass" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Create Passcode (min 6 characters)
                </label>
                <input
                  id="portal-new-pass"
                  type="password"
                  required
                  minLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="portal-confirm-pass" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Confirm Passcode
                </label>
                <input
                  id="portal-confirm-pass"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>

              {authError && (
                <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {authError}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('email');
                    setAuthError('');
                  }}
                  className="h-11 px-4 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex-1 h-11 rounded-lg bg-[#D4A24E] hover:bg-[#C8943E] text-[#090A0D] text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {authLoading ? 'Activating...' : 'Set Passcode & Enter Portal'}
                </button>
              </div>
            </form>
          )}

          {authStep === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="portal-login-pass" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Portal Passcode
                </label>
                <input
                  id="portal-login-pass"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>

              {authError && (
                <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {authError}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('email');
                    setAuthError('');
                    setPasscode('');
                  }}
                  className="h-11 px-4 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Switch Email
                </button>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex-1 h-11 rounded-lg bg-[#090A0D] hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {authLoading ? 'Signing In...' : 'Sign In'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const completedMilestones = project.milestones.filter((m) => m.status === 'Completed').length;
  const openInvoicesCount = project.invoices.filter((i) => i.status !== 'Paid').length;

  return (
    <div className="min-h-[80vh] bg-slate-50 py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Project Summary Banner */}
        <div className="bg-[#090A0D] text-white rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#D4A24E]">
                {project.companyName} · {project.domain}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{project.projectTitle}</h1>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                {project.statusUpdateSummary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setToken('');
                setProject(null);
                setAuthStep('email');
              }}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-700 text-sm font-medium text-slate-200 hover:bg-slate-800 self-start shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-800">
            <div className="bg-[#13161D] rounded-xl p-4 border border-slate-700/80">
              <div className="text-xs text-slate-400">Current Phase</div>
              <div className="text-sm font-semibold text-white mt-1">{project.currentPhase}</div>
            </div>

            <div className="bg-[#13161D] rounded-xl p-4 border border-slate-700/80">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Project Progress</span>
                <span className="font-mono font-semibold text-[#D4A24E] tabular-nums">
                  {project.progressPercent}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="h-full bg-[#D4A24E] rounded-full transition-all duration-300"
                  style={{ width: `${project.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="bg-[#13161D] rounded-xl p-4 border border-slate-700/80">
              <div className="text-xs text-slate-400">Target Launch Date</div>
              <div className="text-sm font-semibold font-mono text-white tabular-nums mt-1">
                {project.targetLaunchDate}
              </div>
            </div>

            <div className="bg-[#13161D] rounded-xl p-4 border border-slate-700/80">
              <div className="text-xs text-slate-400">Assigned Project Manager</div>
              <div className="text-sm font-semibold text-white mt-1">{project.projectManagerName}</div>
              <div className="text-xs text-slate-400">{project.projectManagerRole}</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Client portal sections"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'milestones'}
            onClick={() => setActiveTab('milestones')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'milestones'
                ? 'bg-[#090A0D] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Milestones ({completedMilestones}/{project.milestones.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'files'}
            onClick={() => setActiveTab('files')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'files'
                ? 'bg-[#090A0D] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <FolderOpen className="w-4 h-4" aria-hidden="true" />
            <span>Files ({project.files.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'messages'}
            onClick={() => setActiveTab('messages')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'messages'
                ? 'bg-[#090A0D] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Messages ({project.messages.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'invoices'}
            onClick={() => setActiveTab('invoices')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'invoices'
                ? 'bg-[#090A0D] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Receipt className="w-4 h-4" aria-hidden="true" />
            <span>
              Invoices ({project.invoices.length}
              {openInvoicesCount > 0 ? ` · ${openInvoicesCount} Open` : ''})
            </span>
          </button>
        </div>

        {portalFeedback && (
          <div className="p-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-800 flex items-center justify-between gap-4">
            <span>{portalFeedback}</span>
            <button
              type="button"
              onClick={() => setPortalFeedback('')}
              className="text-slate-500 hover:text-slate-900"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: MILESTONES */}
        {activeTab === 'milestones' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Project Milestones</h2>
              <p className="text-sm text-slate-600 mt-1">
                Scheduled deliverables and completion status managed by your Boomtech22 project lead.
              </p>
            </div>

            {project.milestones.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">
                Milestones for this project are currently being finalized by your project manager.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {project.milestones.map((ms, idx) => (
                  <div
                    key={ms.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                          0{idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">{ms.title}</h3>
                      </div>
                      <p className="text-sm text-slate-600">{ms.description}</p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        Due {ms.dueDate}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-md border ${
                          ms.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : ms.status === 'In Progress'
                              ? 'bg-amber-50 text-amber-900 border-amber-200'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {ms.status === 'Completed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : ms.status === 'In Progress' ? (
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{ms.status}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FILES */}
        {activeTab === 'files' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Uploaded Files &amp; Deliverables</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Access approved deliverables, SEO reports, and brand assets shared during your build.
                </p>
              </div>

              {project.files.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No files uploaded yet.</p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
                  {project.files.map((file) => (
                    <div key={file.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-[#94631A] mt-0.5 shrink-0" aria-hidden="true" />
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {file.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {file.category} · {file.sizeLabel} · Uploaded by {file.uploadedBy} on {file.uploadedAt}
                          </div>
                          {file.notes && <p className="text-xs text-slate-600">{file.notes}</p>}
                        </div>
                      </div>

                      {file.downloadUrl && (
                        <button
                          type="button"
                          onClick={() => handleDownloadPortalFile(file)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleUploadSubmit}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#94631A]" aria-hidden="true" />
                <h3 className="text-lg font-bold text-slate-900">Upload Brand Asset or Brief</h3>
              </div>

              <div>
                <label htmlFor="portal-file-picker" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Choose File (max 2 MB)
                </label>
                <input
                  id="portal-file-picker"
                  type="file"
                  onChange={handleFileInputChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-800 hover:file:bg-slate-100"
                />
              </div>

              <div>
                <label htmlFor="portal-file-name" className="block text-xs font-medium text-slate-700 mb-1">
                  File Name *
                </label>
                <input
                  id="portal-file-name"
                  type="text"
                  required
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="e.g. Brand-Logo-Pack.zip"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                />
              </div>

              <div>
                <label htmlFor="portal-file-category" className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="portal-file-category"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as PortalFile['category'])}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white text-slate-900"
                >
                  <option value="Asset">Asset</option>
                  <option value="Deliverable">Deliverable</option>
                  <option value="Report">Report</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div>
                <label htmlFor="portal-file-notes" className="block text-xs font-medium text-slate-700 mb-1">
                  Notes for Project Manager
                </label>
                <textarea
                  id="portal-file-notes"
                  rows={2}
                  value={uploadNotes}
                  onChange={(e) => setUploadNotes(e.target.value)}
                  placeholder="Optional instructions or context..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-sm text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={uploadingFile}
                className="w-full h-11 rounded-lg bg-[#090A0D] hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {uploadingFile ? 'Uploading...' : 'Upload to Project Workspace'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: COMMUNICATION HISTORY */}
        {activeTab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Communication History</h2>
                  <p className="text-xs text-slate-500">
                    Direct thread with {project.projectManagerName}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-4 bg-slate-50 min-h-[280px] max-h-[420px] overflow-y-auto">
                {project.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.senderRole === 'client' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.senderRole === 'client'
                          ? 'bg-[#090A0D] text-white'
                          : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[11px] opacity-75 mb-1 font-medium">
                        <span>{msg.senderName}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {new Date(msg.sentAt).toLocaleString()}
                        </span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row gap-3"
              >
                <label htmlFor="portal-message-input" className="sr-only">
                  Message to project manager
                </label>
                <input
                  id="portal-message-input"
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Write a message to ${project.projectManagerName}...`}
                  className="flex-1 h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
                <button
                  type="submit"
                  disabled={sendingMsg || !messageText.trim()}
                  className="h-11 px-5 rounded-lg bg-[#D4A24E] hover:bg-[#C8943E] text-[#090A0D] text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 whitespace-nowrap"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{sendingMsg ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#090A0D] text-[#D4A24E] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{project.projectManagerName}</h3>
                  <p className="text-xs text-slate-500">{project.projectManagerRole}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Messages posted here are logged directly to your project timeline and reviewed by your assigned project manager.
              </p>
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                Direct Email:{' '}
                <a
                  href={`mailto:${project.projectManagerEmail}`}
                  className="font-semibold text-[#94631A] hover:underline"
                >
                  {project.projectManagerEmail}
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: INVOICES */}
        {activeTab === 'invoices' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Project Invoices</h2>
              <p className="text-sm text-slate-600 mt-1">
                Review issued invoices, payment status, and itemized project breakdowns.
              </p>
            </div>

            {project.invoices.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">No invoices issued for this workspace yet.</p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Invoice #</th>
                      <th className="py-3.5 px-4 font-semibold">Description</th>
                      <th className="py-3.5 px-4 font-semibold">Issued</th>
                      <th className="py-3.5 px-4 font-semibold">Due</th>
                      <th className="py-3.5 px-4 font-semibold">Amount</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {project.invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3.5 px-4 text-slate-800 font-medium">{inv.title}</td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {inv.issueDate}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {inv.dueDate}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          ${inv.amount.toLocaleString()} {inv.currency}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border ${
                              inv.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : inv.status === 'Overdue'
                                  ? 'bg-red-50 text-red-800 border-red-200'
                                  : 'bg-amber-50 text-amber-900 border-amber-200'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoice(inv)}
                            className="text-xs font-semibold text-[#94631A] hover:text-[#090A0D]"
                          >
                            View Invoice
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
          onClick={() => setSelectedInvoice(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono text-slate-500">{selectedInvoice.invoiceNumber}</div>
                <h3 id="invoice-modal-title" className="text-xl font-bold text-slate-900 mt-0.5">
                  {selectedInvoice.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                aria-label="Close invoice"
                className="w-9 h-9 rounded-lg border border-slate-200 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Billed To</div>
                <div className="font-semibold text-slate-900 mt-0.5">{project.companyName}</div>
                <div className="text-slate-600">{project.clientName}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-500">Issued / Due</div>
                <div className="font-mono text-slate-900 tabular-nums mt-0.5">
                  {selectedInvoice.issueDate} / {selectedInvoice.dueDate}
                </div>
                <div className="font-semibold text-[#94631A] mt-0.5">{selectedInvoice.status}</div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
              {selectedInvoice.lineItems.map((line, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-slate-700">{line.description}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ${line.amount.toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="px-4 py-3.5 bg-slate-50 flex items-center justify-between text-base font-bold text-slate-900">
                <span>Total ({selectedInvoice.currency})</span>
                <span className="font-mono tabular-nums">
                  ${selectedInvoice.amount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#090A0D] hover:bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
