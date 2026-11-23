import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_CMS_CONTENT, DEFAULT_PORTAL_PROJECTS } from './src/data/defaultCmsData.ts';
import type {
  ChatMessage,
  ChatSession,
  ClientPortalProject,
  CmsContent,
  LeadSource,
  LeadStatus,
  LeadSubmission,
  PortalFile,
  PortalInvoice,
  PortalMessage,
  ProjectMilestone,
} from './src/types/agency.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'portal-uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');
const PORT = Number(process.env.PORT || 3000);

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface PasscodeRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface StoreShape {
  cms: CmsContent;
  leads: LeadSubmission[];
  adminAuth: PasscodeRecord | null;
  chatSessions: ChatSession[];
  portalProjects: ClientPortalProject[];
  clientAuthByEmail: Record<string, PasscodeRecord>;
}

const VALID_LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Consultation Booked',
  'Proposal Sent',
  'Won',
  'Lost',
];

const VALID_LEAD_SOURCES: LeadSource[] = [
  'Consultation Booking',
  'Free Website Audit',
  'Contact Form',
  'Quote Request',
  'Live Chat',
];

function ensureStore(): StoreShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreShape = {
      cms: structuredClone(DEFAULT_CMS_CONTENT),
      leads: [],
      adminAuth: null,
      chatSessions: [],
      portalProjects: structuredClone(DEFAULT_PORTAL_PROJECTS),
      clientAuthByEmail: {},
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      cms: {
        ...structuredClone(DEFAULT_CMS_CONTENT),
        ...(parsed.cms || {}),
        settings: {
          ...DEFAULT_CMS_CONTENT.settings,
          ...(parsed.cms?.settings || {}),
          secondaryPhone:
            parsed.cms?.settings?.secondaryPhone || DEFAULT_CMS_CONTENT.settings.secondaryPhone,
          secondaryPhoneDisplay:
            parsed.cms?.settings?.secondaryPhoneDisplay ||
            DEFAULT_CMS_CONTENT.settings.secondaryPhoneDisplay,
          gbpReviewUrl:
            parsed.cms?.settings?.gbpReviewUrl || DEFAULT_CMS_CONTENT.settings.gbpReviewUrl,
        },
      },
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      adminAuth: parsed.adminAuth || null,
      chatSessions: Array.isArray(parsed.chatSessions) ? parsed.chatSessions : [],
      portalProjects:
        Array.isArray(parsed.portalProjects) && parsed.portalProjects.length > 0
          ? parsed.portalProjects
          : structuredClone(DEFAULT_PORTAL_PROJECTS),
      clientAuthByEmail:
        parsed.clientAuthByEmail && typeof parsed.clientAuthByEmail === 'object'
          ? parsed.clientAuthByEmail
          : {},
    };
  } catch {
    const fallback: StoreShape = {
      cms: structuredClone(DEFAULT_CMS_CONTENT),
      leads: [],
      adminAuth: null,
      chatSessions: [],
      portalProjects: structuredClone(DEFAULT_PORTAL_PROJECTS),
      clientAuthByEmail: {},
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let store: StoreShape = ensureStore();

function saveStore(next: StoreShape): void {
  store = next;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function cleanText(input: unknown, maxLen = 400): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidPhone(phone: string): boolean {
  if (!phone) return true;
  return /^[+\d\s().-]{6,24}$/.test(phone);
}

function isSafeHttpOrRelativeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeWebsiteUrl(url: string): string {
  const trimmed = cleanText(url, 300);
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return isSafeHttpOrRelativeUrl(trimmed) ? trimmed : '';
  }
  const candidate = `https://${trimmed}`;
  return isSafeHttpOrRelativeUrl(candidate) ? candidate : '';
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeConstantTime(passcode: string, record: PasscodeRecord): boolean {
  const { hash } = hashPasscode(passcode, record.salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(record.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface SessionPayload {
  role: 'admin' | 'client';
  projectId?: string;
  email?: string;
  iat: number;
  exp: number;
  nonce: string;
}

function signSessionToken(payloadData: Omit<SessionPayload, 'iat' | 'exp' | 'nonce'>): string {
  const payload = Buffer.from(
    JSON.stringify({
      ...payloadData,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionPayload;
    if (typeof decoded.exp !== 'number' || decoded.exp <= Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = auth.slice('Bearer '.length).trim();
  const decoded = verifySessionToken(token);
  if (!decoded || decoded.role !== 'admin') {
    res.status(401).json({ error: 'Invalid or expired admin session' });
    return;
  }
  next();
}

interface ClientAuthedRequest extends Request {
  clientProjectId?: string;
  clientEmail?: string;
}

function requireClientAuth(req: ClientAuthedRequest, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Client sign-in required' });
    return;
  }
  const token = auth.slice('Bearer '.length).trim();
  const decoded = verifySessionToken(token);
  if (!decoded || decoded.role !== 'client' || !decoded.projectId) {
    res.status(401).json({ error: 'Invalid or expired client session' });
    return;
  }
  req.clientProjectId = decoded.projectId;
  req.clientEmail = decoded.email;
  next();
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && isSafeHttpOrRelativeUrl(envUrl) && envUrl.startsWith('http')) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /portal\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const staticRoutes = [
      '/',
      '/about',
      '/services',
      '/work',
      '/pricing',
      '/blog',
      '/faq',
      '/contact',
      '/book-consultation',
    ];
    const blogUrls = store.cms.blogPosts.map((post) => `/blog/${encodeURIComponent(post.slug)}`);
    const allPaths = [...staticRoutes, ...blogUrls];
    const urlsXml = allPaths
      .map(
        (routePath) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}${routePath}`)}</loc>\n    <changefreq>${routePath === '/' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${routePath === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
      )
      .join('\n');

    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>`);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/cms', (_req, res) => {
    res.json(store.cms);
  });

  // ---------------------------------------------------------------------------
  // LEADS CAPTURE
  // ---------------------------------------------------------------------------
  app.post('/api/leads', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = cleanText(body.name, 120);
    const business = cleanText(body.business, 140);
    const email = cleanText(body.email, 160);
    const phone = cleanText(body.phone, 40);
    const website = normalizeWebsiteUrl(cleanText(body.website, 240));
    const service = cleanText(body.service, 120) || 'Not Sure Yet';
    const budget = cleanText(body.budget, 80) || 'Not Sure';
    const message = cleanText(body.message, 2500);
    const preferredDate = cleanText(body.preferredDate, 40);
    const preferredTime = cleanText(body.preferredTime, 40);
    const rawSource = cleanText(body.leadSource, 60) as LeadSource;
    const leadSource: LeadSource = VALID_LEAD_SOURCES.includes(rawSource)
      ? rawSource
      : 'Contact Form';

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (body.website && cleanText(body.website, 240) && !website) {
      res.status(400).json({ error: 'Please enter a valid website URL (e.g. https://example.com).' });
      return;
    }

    const newLead: LeadSubmission = {
      id: `lead-${crypto.randomUUID()}`,
      name,
      business,
      email,
      phone,
      website,
      service,
      budget,
      message,
      preferredDate: preferredDate || undefined,
      preferredTime: preferredTime || undefined,
      dateSubmitted: new Date().toISOString(),
      leadSource,
      status: 'New',
      notes: '',
    };

    saveStore({
      ...store,
      leads: [newLead, ...store.leads],
    });

    res.status(201).json({
      id: newLead.id,
      status: newLead.status,
      dateSubmitted: newLead.dateSubmitted,
    });
  });

  // ---------------------------------------------------------------------------
  // LIVE CHAT WIDGET ENDPOINTS
  // ---------------------------------------------------------------------------
  app.get('/api/chat/status', (_req, res) => {
    res.json({
      online: store.cms.settings.liveChatOnline,
      agentName: store.cms.settings.liveChatAgentName,
      welcomeMessage: store.cms.settings.liveChatWelcome,
    });
  });

  app.post('/api/chat/session', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const visitorName = cleanText(body.name, 100) || 'Website Visitor';
    const visitorEmail = cleanText(body.email, 160);
    const initialMessage = cleanText(body.message, 1500);
    const isOfflineLead = Boolean(body.offlineLead) || !store.cms.settings.liveChatOnline;

    if (isOfflineLead) {
      if (!visitorName || visitorName === 'Website Visitor' || visitorName.length < 2) {
        res.status(400).json({ error: 'Please enter your name so our team can follow up.' });
        return;
      }
      if (!visitorEmail || !isValidEmail(visitorEmail)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
    } else if (visitorEmail && !isValidEmail(visitorEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const now = new Date().toISOString();
    const messages: ChatMessage[] = [
      {
        id: `cmsg-${crypto.randomUUID()}`,
        sender: 'agent',
        senderName: store.cms.settings.liveChatAgentName,
        text: store.cms.settings.liveChatWelcome,
        timestamp: now,
      },
    ];

    if (initialMessage) {
      messages.push({
        id: `cmsg-${crypto.randomUUID()}`,
        sender: 'visitor',
        senderName: visitorName,
        text: initialMessage,
        timestamp: now,
      });

      messages.push({
        id: `cmsg-${crypto.randomUUID()}`,
        sender: 'system',
        senderName: 'Boomtech22 Agency',
        text: isOfflineLead
          ? `Thank you, ${visitorName}. Our specialists are currently away from the desk, but we have logged your enquiry under ${visitorEmail} and will respond shortly.`
          : `Thanks for reaching out. Your message is now with ${store.cms.settings.liveChatAgentName}. Feel free to share your website URL or project goals while we connect.`,
        timestamp: now,
      });
    }

    const session: ChatSession = {
      id: `chat-${crypto.randomUUID()}`,
      visitorName,
      visitorEmail,
      status: isOfflineLead ? 'offline_lead' : 'active',
      createdAt: now,
      updatedAt: now,
      messages,
    };

    let nextLeads = store.leads;
    if (visitorEmail) {
      const chatLead: LeadSubmission = {
        id: `lead-${crypto.randomUUID()}`,
        name: visitorName,
        business: '',
        email: visitorEmail,
        phone: '',
        website: '',
        service: 'Live Chat Inquiry',
        budget: 'Not Sure',
        message: initialMessage || 'Requested follow-up via Live Chat widget.',
        dateSubmitted: now,
        leadSource: 'Live Chat',
        status: 'New',
        notes: isOfflineLead ? 'Captured while live chat agent was unavailable.' : 'Captured during live chat session.',
      };
      nextLeads = [chatLead, ...store.leads];
    }

    saveStore({
      ...store,
      chatSessions: [session, ...store.chatSessions],
      leads: nextLeads,
    });

    res.status(201).json({ session });
  });

  app.get('/api/chat/session/:id', (req, res) => {
    const session = store.chatSessions.find((s) => s.id === req.params.id);
    if (!session) {
      res.status(404).json({ error: 'Chat session not found.' });
      return;
    }
    res.json({ session });
  });

  app.post('/api/chat/session/:id/message', (req, res) => {
    const idx = store.chatSessions.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Chat session not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const text = cleanText(body.text, 1500);
    if (!text) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }
    const existing = store.chatSessions[idx];
    const now = new Date().toISOString();
    const visitorMsg: ChatMessage = {
      id: `cmsg-${crypto.randomUUID()}`,
      sender: 'visitor',
      senderName: existing.visitorName || 'Website Visitor',
      text,
      timestamp: now,
    };
    const updated: ChatSession = {
      ...existing,
      updatedAt: now,
      messages: [...existing.messages, visitorMsg],
    };
    const nextSessions = [...store.chatSessions];
    nextSessions[idx] = updated;
    saveStore({
      ...store,
      chatSessions: nextSessions,
    });
    res.json({ session: updated });
  });

  // ---------------------------------------------------------------------------
  // CLIENT PORTAL AUTH & WORKSPACE ENDPOINTS
  // ---------------------------------------------------------------------------
  app.post('/api/portal/check-email', (req, res) => {
    const email = cleanText((req.body as Record<string, unknown>)?.email, 160).toLowerCase();
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid client email address.' });
      return;
    }
    const project = store.portalProjects.find((p) => p.clientEmail.toLowerCase() === email);
    if (!project) {
      res.json({ found: false, needsSetup: false });
      return;
    }
    const hasPasscode = Boolean(store.clientAuthByEmail[email]);
    res.json({
      found: true,
      needsSetup: !hasPasscode,
      companyName: project.companyName,
      clientName: project.clientName,
    });
  });

  app.post('/api/portal/setup', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const email = cleanText(body.email, 160).toLowerCase();
    const passcode = cleanText(body.passcode, 128);
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Valid client email is required.' });
      return;
    }
    const project = store.portalProjects.find((p) => p.clientEmail.toLowerCase() === email);
    if (!project) {
      res.status(404).json({ error: 'No client project found for that email address.' });
      return;
    }
    if (store.clientAuthByEmail[email]) {
      res.status(403).json({ error: 'Passcode is already set for this account. Please sign in.' });
      return;
    }
    if (!passcode || passcode.length < 6) {
      res.status(400).json({ error: 'Choose a portal passcode of at least 6 characters.' });
      return;
    }
    const record = hashPasscode(passcode);
    saveStore({
      ...store,
      clientAuthByEmail: {
        ...store.clientAuthByEmail,
        [email]: {
          salt: record.salt,
          hash: record.hash,
          claimedAt: new Date().toISOString(),
        },
      },
    });
    const token = signSessionToken({
      role: 'client',
      projectId: project.id,
      email,
    });
    res.status(201).json({ token, project });
  });

  app.post('/api/portal/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const email = cleanText(body.email, 160).toLowerCase();
    const passcode = cleanText(body.passcode, 128);
    if (!email || !isValidEmail(email) || !passcode) {
      res.status(400).json({ error: 'Email and passcode are required.' });
      return;
    }
    const project = store.portalProjects.find((p) => p.clientEmail.toLowerCase() === email);
    const record = store.clientAuthByEmail[email];
    if (!project || !record || !verifyPasscodeConstantTime(passcode, record)) {
      res.status(401).json({ error: 'Invalid email or passcode.' });
      return;
    }
    const token = signSessionToken({
      role: 'client',
      projectId: project.id,
      email,
    });
    res.json({ token, project });
  });

  app.get('/api/portal/project', requireClientAuth, (req: ClientAuthedRequest, res) => {
    const project = store.portalProjects.find((p) => p.id === req.clientProjectId);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project });
  });

  app.post('/api/portal/messages', requireClientAuth, (req: ClientAuthedRequest, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.clientProjectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const text = cleanText((req.body as Record<string, unknown>)?.text, 2000);
    if (!text) {
      res.status(400).json({ error: 'Please write a message before sending.' });
      return;
    }
    const project = store.portalProjects[idx];
    const msg: PortalMessage = {
      id: `pmsg-${crypto.randomUUID()}`,
      senderRole: 'client',
      senderName: project.clientName,
      text,
      sentAt: new Date().toISOString(),
    };
    const updated: ClientPortalProject = {
      ...project,
      messages: [...project.messages, msg],
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.status(201).json({ project: updated });
  });

  app.post('/api/portal/files', requireClientAuth, (req: ClientAuthedRequest, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.clientProjectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const rawName = cleanText(body.name, 140);
    const safeDisplayName = path.basename(rawName).replace(/[^\w.\- ]+/g, '_') || 'uploaded-asset.txt';
    const categoryRaw = cleanText(body.category, 30);
    const category: PortalFile['category'] =
      categoryRaw === 'Deliverable' ||
      categoryRaw === 'Report' ||
      categoryRaw === 'Contract'
        ? categoryRaw
        : 'Asset';
    const notes = cleanText(body.notes, 300);
    const base64Data = typeof body.base64Content === 'string' ? body.base64Content : '';

    const fileId = `pfile-${crypto.randomUUID()}`;
    let sizeLabel = cleanText(body.sizeLabel, 30) || '12 KB';

    if (base64Data) {
      const stripped = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
      const buf = Buffer.from(stripped, 'base64');
      if (buf.length > 2 * 1024 * 1024) {
        res.status(400).json({ error: 'Uploaded file exceeds the 2 MB limit.' });
        return;
      }
      const diskPath = path.resolve(UPLOADS_DIR, `${fileId}.bin`);
      if (!diskPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }
      fs.writeFileSync(diskPath, buf);
      sizeLabel =
        buf.length >= 1024 * 1024
          ? `${(buf.length / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(buf.length / 1024))} KB`;
    }

    const project = store.portalProjects[idx];
    const newFile: PortalFile = {
      id: fileId,
      name: safeDisplayName,
      category,
      sizeLabel,
      uploadedBy: project.clientName,
      uploadedAt: new Date().toISOString().slice(0, 10),
      downloadUrl: base64Data ? `/api/portal/files/${fileId}/download` : undefined,
      notes,
    };

    const updated: ClientPortalProject = {
      ...project,
      files: [newFile, ...project.files],
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.status(201).json({ project: updated });
  });

  app.get('/api/portal/files/:fileId/download', requireClientAuth, (req: ClientAuthedRequest, res) => {
    const project = store.portalProjects.find((p) => p.id === req.clientProjectId);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const fileRecord = project.files.find((f) => f.id === req.params.fileId);
    if (!fileRecord) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const safeId = path.basename(fileRecord.id);
    const diskPath = path.resolve(UPLOADS_DIR, `${safeId}.bin`);
    if (!diskPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'Stored file binary not available.' });
      return;
    }
    res.download(diskPath, fileRecord.name);
  });

  // ---------------------------------------------------------------------------
  // ADMIN AUTH & CMS / LEAD / PORTAL / CHAT CONSOLE ENDPOINTS
  // ---------------------------------------------------------------------------
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim());
    const needsSetup = !envConfigured && !store.adminAuth;
    res.json({
      needsSetup,
      envManaged: envConfigured,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim());
    if (envConfigured || store.adminAuth) {
      res.status(403).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = cleanText((req.body as Record<string, unknown>)?.passcode, 128);
    if (!passcode || passcode.length < 8) {
      res.status(400).json({ error: 'Choose an admin passcode of at least 8 characters.' });
      return;
    }
    const record = hashPasscode(passcode);
    saveStore({
      ...store,
      adminAuth: {
        salt: record.salt,
        hash: record.hash,
        claimedAt: new Date().toISOString(),
      },
    });
    const token = signSessionToken({ role: 'admin' });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = cleanText((req.body as Record<string, unknown>)?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;

    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminAuth) {
      valid = verifyPasscodeConstantTime(passcode, store.adminAuth);
    } else {
      res.status(409).json({ error: 'Admin setup required first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect passcode.' });
      return;
    }
    const token = signSessionToken({ role: 'admin' });
    res.json({ token });
  });

  app.get('/api/admin/leads', requireAdminAuth, (_req, res) => {
    res.json({ leads: store.leads });
  });

  app.patch('/api/admin/leads/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    const body = req.body as Record<string, unknown>;
    const idx = store.leads.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    const existing = store.leads[idx];
    const nextStatus = cleanText(body.status, 40) as LeadStatus;
    const status = VALID_LEAD_STATUSES.includes(nextStatus) ? nextStatus : existing.status;
    const notes =
      typeof body.notes === 'string' ? cleanText(body.notes, 2000) : existing.notes || '';

    const updated: LeadSubmission = {
      ...existing,
      status,
      notes,
    };
    const nextLeads = [...store.leads];
    nextLeads[idx] = updated;
    saveStore({
      ...store,
      leads: nextLeads,
    });
    res.json({ lead: updated });
  });

  app.delete('/api/admin/leads/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    const nextLeads = store.leads.filter((item) => item.id !== id);
    if (nextLeads.length === store.leads.length) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    saveStore({
      ...store,
      leads: nextLeads,
    });
    res.json({ ok: true });
  });

  app.get('/api/admin/chats', requireAdminAuth, (_req, res) => {
    res.json({ chatSessions: store.chatSessions });
  });

  app.post('/api/admin/chats/:id/reply', requireAdminAuth, (req, res) => {
    const idx = store.chatSessions.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Chat session not found.' });
      return;
    }
    const text = cleanText((req.body as Record<string, unknown>)?.text, 1500);
    if (!text) {
      res.status(400).json({ error: 'Reply cannot be empty.' });
      return;
    }
    const now = new Date().toISOString();
    const existing = store.chatSessions[idx];
    const replyMsg: ChatMessage = {
      id: `cmsg-${crypto.randomUUID()}`,
      sender: 'agent',
      senderName: store.cms.settings.liveChatAgentName,
      text,
      timestamp: now,
    };
    const updated: ChatSession = {
      ...existing,
      updatedAt: now,
      messages: [...existing.messages, replyMsg],
    };
    const nextSessions = [...store.chatSessions];
    nextSessions[idx] = updated;
    saveStore({ ...store, chatSessions: nextSessions });
    res.json({ session: updated });
  });

  app.get('/api/admin/portal', requireAdminAuth, (_req, res) => {
    res.json({ projects: store.portalProjects });
  });

  app.post('/api/admin/portal', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const clientEmail = cleanText(body.clientEmail, 160).toLowerCase();
    const clientName = cleanText(body.clientName, 120);
    const companyName = cleanText(body.companyName, 140);
    const projectTitle = cleanText(body.projectTitle, 160);
    if (!clientEmail || !isValidEmail(clientEmail) || !clientName || !companyName || !projectTitle) {
      res.status(400).json({ error: 'Client email, name, company, and project title are required.' });
      return;
    }
    if (store.portalProjects.some((p) => p.clientEmail.toLowerCase() === clientEmail)) {
      res.status(409).json({ error: 'A portal project already exists for this email.' });
      return;
    }
    const newProject: ClientPortalProject = {
      id: `portal-${crypto.randomUUID()}`,
      clientEmail,
      clientName,
      companyName,
      projectTitle,
      domain: cleanText(body.domain, 140),
      currentPhase: cleanText(body.currentPhase, 120) || 'Discovery & Strategy',
      progressPercent: Number(body.progressPercent) || 15,
      statusUpdateSummary:
        cleanText(body.statusUpdateSummary, 600) ||
        'Portal workspace created. Initial discovery materials and milestones are being prepared.',
      targetLaunchDate: cleanText(body.targetLaunchDate, 30) || '2026-12-30',
      projectManagerName: cleanText(body.projectManagerName, 120) || 'Olayinka Onifade',
      projectManagerRole: cleanText(body.projectManagerRole, 120) || 'Lead Web & Growth Strategist',
      projectManagerEmail: store.cms.settings.email,
      milestones: [],
      files: [],
      messages: [
        {
          id: `pmsg-${crypto.randomUUID()}`,
          senderRole: 'manager',
          senderName: cleanText(body.projectManagerName, 120) || 'Olayinka Onifade',
          text: `Welcome to your Boomtech22 Agency client portal, ${clientName}. You can track milestones, download deliverables, view invoices, and message us directly here.`,
          sentAt: new Date().toISOString(),
        },
      ],
      invoices: [],
    };
    saveStore({
      ...store,
      portalProjects: [newProject, ...store.portalProjects],
    });
    res.status(201).json({ project: newProject });
  });

  app.patch('/api/admin/portal/:projectId', requireAdminAuth, (req, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.params.projectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Portal project not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const existing = store.portalProjects[idx];
    const progress =
      typeof body.progressPercent === 'number'
        ? Math.max(0, Math.min(100, body.progressPercent))
        : existing.progressPercent;
    const updated: ClientPortalProject = {
      ...existing,
      currentPhase: cleanText(body.currentPhase, 120) || existing.currentPhase,
      progressPercent: progress,
      statusUpdateSummary: cleanText(body.statusUpdateSummary, 1000) || existing.statusUpdateSummary,
      targetLaunchDate: cleanText(body.targetLaunchDate, 30) || existing.targetLaunchDate,
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.json({ project: updated });
  });

  app.post('/api/admin/portal/:projectId/message', requireAdminAuth, (req, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.params.projectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Portal project not found.' });
      return;
    }
    const text = cleanText((req.body as Record<string, unknown>)?.text, 2000);
    if (!text) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }
    const existing = store.portalProjects[idx];
    const msg: PortalMessage = {
      id: `pmsg-${crypto.randomUUID()}`,
      senderRole: 'manager',
      senderName: existing.projectManagerName,
      text,
      sentAt: new Date().toISOString(),
    };
    const updated: ClientPortalProject = {
      ...existing,
      messages: [...existing.messages, msg],
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.status(201).json({ project: updated });
  });

  app.post('/api/admin/portal/:projectId/milestone', requireAdminAuth, (req, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.params.projectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Portal project not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const title = cleanText(body.title, 160);
    if (!title) {
      res.status(400).json({ error: 'Milestone title is required.' });
      return;
    }
    const statusRaw = cleanText(body.status, 30);
    const status: ProjectMilestone['status'] =
      statusRaw === 'Completed' || statusRaw === 'In Progress' ? statusRaw : 'Upcoming';
    const existing = store.portalProjects[idx];
    const ms: ProjectMilestone = {
      id: `ms-${crypto.randomUUID()}`,
      title,
      description: cleanText(body.description, 400),
      dueDate: cleanText(body.dueDate, 30) || new Date().toISOString().slice(0, 10),
      status,
    };
    const updated: ClientPortalProject = {
      ...existing,
      milestones: [...existing.milestones, ms],
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.status(201).json({ project: updated });
  });

  app.patch('/api/admin/portal/:projectId/milestone/:msId', requireAdminAuth, (req, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.params.projectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Portal project not found.' });
      return;
    }
    const statusRaw = cleanText((req.body as Record<string, unknown>)?.status, 30);
    const status: ProjectMilestone['status'] =
      statusRaw === 'Completed' || statusRaw === 'In Progress' ? statusRaw : 'Upcoming';
    const existing = store.portalProjects[idx];
    const updated: ClientPortalProject = {
      ...existing,
      milestones: existing.milestones.map((m) => (m.id === req.params.msId ? { ...m, status } : m)),
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.json({ project: updated });
  });

  app.post('/api/admin/portal/:projectId/invoice', requireAdminAuth, (req, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.params.projectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Portal project not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const title = cleanText(body.title, 180);
    const amount = Number(body.amount);
    if (!title || Number.isNaN(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid invoice title and positive amount are required.' });
      return;
    }
    const statusRaw = cleanText(body.status, 20);
    const status: PortalInvoice['status'] =
      statusRaw === 'Paid' || statusRaw === 'Overdue' ? statusRaw : 'Pending';
    const existing = store.portalProjects[idx];
    const inv: PortalInvoice = {
      id: `inv-${crypto.randomUUID()}`,
      invoiceNumber: cleanText(body.invoiceNumber, 40) || `B22-${Date.now().toString().slice(-6)}`,
      title,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: cleanText(body.dueDate, 30) || new Date().toISOString().slice(0, 10),
      amount,
      currency: 'USD',
      status,
      lineItems: [{ description: title, amount }],
    };
    const updated: ClientPortalProject = {
      ...existing,
      invoices: [inv, ...existing.invoices],
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.status(201).json({ project: updated });
  });

  app.patch('/api/admin/portal/:projectId/invoice/:invId', requireAdminAuth, (req, res) => {
    const idx = store.portalProjects.findIndex((p) => p.id === req.params.projectId);
    if (idx === -1) {
      res.status(404).json({ error: 'Portal project not found.' });
      return;
    }
    const statusRaw = cleanText((req.body as Record<string, unknown>)?.status, 20);
    const status: PortalInvoice['status'] =
      statusRaw === 'Paid' || statusRaw === 'Overdue' ? statusRaw : 'Pending';
    const existing = store.portalProjects[idx];
    const updated: ClientPortalProject = {
      ...existing,
      invoices: existing.invoices.map((inv) =>
        inv.id === req.params.invId ? { ...inv, status } : inv,
      ),
    };
    const nextProjects = [...store.portalProjects];
    nextProjects[idx] = updated;
    saveStore({ ...store, portalProjects: nextProjects });
    res.json({ project: updated });
  });

  app.put('/api/admin/cms/:collection', requireAdminAuth, (req, res) => {
    const { collection } = req.params;
    const payload = (req.body as Record<string, unknown>)?.data;

    const allowedCollections: (keyof CmsContent)[] = [
      'projects',
      'services',
      'testimonials',
      'blogPosts',
      'faqs',
      'pricingPlans',
      'settings',
    ];
    if (!allowedCollections.includes(collection as keyof CmsContent)) {
      res.status(400).json({ error: 'Invalid CMS collection.' });
      return;
    }

    if (collection === 'settings') {
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        res.status(400).json({ error: 'Settings payload must be an object.' });
        return;
      }
      const s = payload as Record<string, unknown>;
      const bookingUrl = cleanText(s.bookingCalendarUrl, 400);
      if (bookingUrl && !isSafeHttpOrRelativeUrl(bookingUrl)) {
        res.status(400).json({ error: 'Booking calendar URL must use http:// or https://.' });
        return;
      }
      const gbpUrl = cleanText(s.gbpReviewUrl, 400);
      if (gbpUrl && !isSafeHttpOrRelativeUrl(gbpUrl)) {
        res.status(400).json({ error: 'Google Business Profile URL must use http:// or https://.' });
        return;
      }
      const nextSettings = {
        ...store.cms.settings,
        agencyName: cleanText(s.agencyName, 120) || store.cms.settings.agencyName,
        tagline: cleanText(s.tagline, 240) || store.cms.settings.tagline,
        email: cleanText(s.email, 160) || store.cms.settings.email,
        whatsappNumber: cleanText(s.whatsappNumber, 30) || store.cms.settings.whatsappNumber,
        whatsappDisplay: cleanText(s.whatsappDisplay, 40) || store.cms.settings.whatsappDisplay,
        secondaryPhone: cleanText(s.secondaryPhone, 30) || store.cms.settings.secondaryPhone,
        secondaryPhoneDisplay:
          cleanText(s.secondaryPhoneDisplay, 40) || store.cms.settings.secondaryPhoneDisplay,
        gbpReviewUrl: gbpUrl || store.cms.settings.gbpReviewUrl,
        startingPriceNote: cleanText(s.startingPriceNote, 140),
        showExactStartingPrice: Boolean(s.showExactStartingPrice),
        bookingCalendarUrl: bookingUrl,
        ga4MeasurementId: cleanText(s.ga4MeasurementId, 60),
        gscVerificationToken: cleanText(s.gscVerificationToken, 120),
        googleAdsConversionId: cleanText(s.googleAdsConversionId, 60),
        metaPixelId: cleanText(s.metaPixelId, 60),
        liveChatOnline: Boolean(s.liveChatOnline),
        liveChatAgentName: cleanText(s.liveChatAgentName, 100) || store.cms.settings.liveChatAgentName,
        liveChatWelcome: cleanText(s.liveChatWelcome, 400) || store.cms.settings.liveChatWelcome,
      };
      saveStore({
        ...store,
        cms: {
          ...store.cms,
          settings: nextSettings,
        },
      });
      res.json({ cms: store.cms });
      return;
    }

    if (!Array.isArray(payload)) {
      res.status(400).json({ error: 'Collection payload must be an array.' });
      return;
    }

    if (collection === 'projects') {
      for (const item of payload as Record<string, unknown>[]) {
        if (item.url && !isSafeHttpOrRelativeUrl(String(item.url))) {
          res.status(400).json({ error: 'Project URLs must start with http://, https://, or /.' });
          return;
        }
        if (item.screenshotUrl && !isSafeHttpOrRelativeUrl(String(item.screenshotUrl))) {
          res.status(400).json({ error: 'Screenshot URLs must be safe http/https or relative paths.' });
          return;
        }
      }
    }

    if (collection === 'blogPosts') {
      for (const item of payload as Record<string, unknown>[]) {
        if (item.featuredImage && !isSafeHttpOrRelativeUrl(String(item.featuredImage))) {
          res.status(400).json({ error: 'Featured image URLs must be safe http/https or relative paths.' });
          return;
        }
      }
    }

    saveStore({
      ...store,
      cms: {
        ...store.cms,
        [collection]: payload,
      },
    });
    res.json({ cms: store.cms });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Boomtech22 Agency server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
