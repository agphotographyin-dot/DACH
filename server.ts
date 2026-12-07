import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AcademicDocumentCategory,
  AcademicDocumentRecord,
  AcademicSettingsRecord,
  DEFAULT_ACADEMIC_DOCUMENTS,
  DEFAULT_ACADEMIC_SETTINGS,
  DEPARTMENTS,
  DepartmentRecord,
  FACULTY_MEMBERS,
  FacultyMember,
} from './src/data/collegeData.ts';

dotenv.config();

const BASE_DIR =
  typeof __dirname === 'string' && __dirname.length > 0
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));
const RAW_PORT = process.env.PORT;
const IS_SOCKET_OR_PIPE =
  typeof RAW_PORT === 'string' && RAW_PORT.trim().length > 0 && Number.isNaN(Number(RAW_PORT));
const PORT: string | number = IS_SOCKET_OR_PIPE ? RAW_PORT : Number(RAW_PORT) || 3000;
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.IISNODE_VERSION) ||
  process.env.PLESK_STANDALONE === 'true' ||
  !fs.existsSync(path.resolve(BASE_DIR, 'src'));

// Ephemeral HMAC signing key if ADMIN_SESSION_SECRET is not provided via environment
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_LOGIN_ATTEMPTS = 10;
const MAX_UPLOAD_ATTEMPTS = 40;
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

// Hosting-only persistent storage directories
const DATA_DIR = path.resolve(BASE_DIR, 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'college-database.json');
const UPLOAD_DIR = path.resolve(BASE_DIR, 'public', 'uploads', 'faculty');

interface ClaimedAdminRecord {
  salt: string;
  idHash: Buffer;
  passwordHash: Buffer;
}

interface VerifiedUploadFile {
  ext: '.jpg' | '.png' | '.webp' | '.pdf';
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  category: 'portrait' | 'pdf';
}

interface HostingCatalogDatabase {
  faculties: FacultyMember[];
  departments: DepartmentRecord[];
  academicSettings: AcademicSettingsRecord;
  academicDocuments: AcademicDocumentRecord[];
  updatedAt: string;
}

const SERVED_MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

const ALLOWED_DOC_CATEGORIES: AcademicDocumentCategory[] = [
  'NCISM Disclosure',
  'Academic Calendar',
  'Curriculum',
  'Hospital & Clinical',
  'Admissions',
  'Circular',
];

const SAFE_UPLOAD_FILENAME_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/i;

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

// In-memory first-run claimed credentials (active only when env secrets are unset)
let claimedCredentials: ClaimedAdminRecord | null = null;
const revokedTokens = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const uploadAttempts = new Map<string, { count: number; resetAt: number }>();

function hashSecret(value: string, salt: string): Buffer {
  return crypto.scryptSync(value, salt, 64);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hasEnvCredentials(): boolean {
  return Boolean(
    process.env.ADMIN_LOGIN_ID &&
      process.env.ADMIN_LOGIN_ID.trim().length > 0 &&
      process.env.ADMIN_LOGIN_PASSWORD &&
      process.env.ADMIN_LOGIN_PASSWORD.length > 0
  );
}

function issueSessionToken(subject: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = Buffer.from(JSON.stringify({ sub: subject, exp: expiresAt, jti: nonce })).toString(
    'base64url'
  );
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(token: string): { valid: boolean; expiresAt?: number } {
  if (!token || revokedTokens.has(token)) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    if (typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return { valid: false };
    }
    return { valid: true, expiresAt: decoded.exp };
  } catch {
    return { valid: false };
  }
}

function checkRateLimit(
  store: Map<string, { count: number; resetAt: number }>,
  ip: string,
  maxAttempts: number
): boolean {
  const now = Date.now();
  const entry = store.get(ip);
  if (!entry || now > entry.resetAt) {
    store.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length < 1 || trimmed.length > 500) return false;
  return /^(\/|https:\/\/)/.test(trimmed);
}

function slugifyId(input: string, fallbackPrefix: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  const suffix = crypto.randomBytes(3).toString('hex');
  const candidate = base ? `${base}-${suffix}` : `${fallbackPrefix}-${Date.now()}`;
  return candidate.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

function createDefaultCatalog(): HostingCatalogDatabase {
  return {
    faculties: FACULTY_MEMBERS.map((member, idx) => ({
      ...member,
      displayOrder: member.displayOrder ?? idx + 1,
    })),
    departments: DEPARTMENTS.map((dept, idx) => ({
      ...dept,
      displayOrder: dept.displayOrder ?? idx + 1,
    })),
    academicSettings: { ...DEFAULT_ACADEMIC_SETTINGS },
    academicDocuments: DEFAULT_ACADEMIC_DOCUMENTS.map((d) => ({ ...d })),
    updatedAt: new Date().toISOString(),
  };
}

function sortCatalog(catalog: HostingCatalogDatabase): HostingCatalogDatabase {
  return {
    ...catalog,
    faculties: [...catalog.faculties].sort(
      (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    ),
    departments: [...catalog.departments].sort(
      (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    ),
  };
}

function writeHostingCatalog(catalog: HostingCatalogDatabase): HostingCatalogDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const normalized = sortCatalog({
    ...catalog,
    updatedAt: new Date().toISOString(),
  });
  const tmpFile = path.resolve(
    DATA_DIR,
    `college-database.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  if (!tmpFile.startsWith(DATA_DIR + path.sep) || !DATA_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  fs.writeFileSync(tmpFile, JSON.stringify(normalized, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
  return normalized;
}

function readHostingCatalog(): HostingCatalogDatabase {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return writeHostingCatalog(createDefaultCatalog());
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<HostingCatalogDatabase>;
    const defaults = createDefaultCatalog();
    return sortCatalog({
      faculties: Array.isArray(parsed.faculties) ? parsed.faculties : defaults.faculties,
      departments: Array.isArray(parsed.departments) ? parsed.departments : defaults.departments,
      academicSettings:
        parsed.academicSettings && typeof parsed.academicSettings === 'object'
          ? { ...defaults.academicSettings, ...parsed.academicSettings }
          : defaults.academicSettings,
      academicDocuments: Array.isArray(parsed.academicDocuments)
        ? parsed.academicDocuments
        : defaults.academicDocuments,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : defaults.updatedAt,
    });
  } catch (err) {
    console.error('Failed to read hosting catalog, reinitializing defaults:', err);
    return writeHostingCatalog(createDefaultCatalog());
  }
}

function detectVerifiedFileType(buf: Buffer): VerifiedUploadFile | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mimeType: 'image/jpeg', category: 'portrait' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: '.png', mimeType: 'image/png', category: 'portrait' };
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mimeType: 'image/webp', category: 'portrait' };
  }
  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { ext: '.pdf', mimeType: 'application/pdf', category: 'pdf' };
  }
  return null;
}

function requireAdminSession(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = verifySessionToken(token);
  if (!verified.valid) {
    res.status(401).json({ error: 'Admin session expired or unauthorized. Please sign in again.' });
    return;
  }
  next();
}

async function startServer() {
  // Ensure hosting database file exists on startup
  readHostingCatalog();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // ---------------------------------------------------------------------------
  // Public Hosting Catalog API (All website data served from hosting)
  // ---------------------------------------------------------------------------
  app.get('/api/catalog', (_req: Request, res: Response) => {
    const catalog = readHostingCatalog();
    res.json({ ...catalog, storage: 'hosting' });
  });

  // ---------------------------------------------------------------------------
  // Admin Authentication Endpoints
  // ---------------------------------------------------------------------------
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    if (hasEnvCredentials()) {
      res.json({ configured: true, mode: 'env' });
      return;
    }
    if (claimedCredentials) {
      res.json({ configured: true, mode: 'claimed' });
      return;
    }
    res.json({ configured: false, mode: 'setup' });
  });

  app.post('/api/admin/bootstrap', (req: Request, res: Response) => {
    if (hasEnvCredentials() || claimedCredentials) {
      res.status(409).json({ error: 'Administrative credentials are already configured.' });
      return;
    }
    const adminId = typeof req.body?.adminId === 'string' ? req.body.adminId.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (adminId.length < 4 || adminId.length > 120 || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Enter a valid ID (4+ chars) and password (8+ chars).' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    claimedCredentials = {
      salt,
      idHash: hashSecret(adminId.toLowerCase(), salt),
      passwordHash: hashSecret(password, salt),
    };

    const session = issueSessionToken('admin');
    res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(loginAttempts, clientIp, MAX_LOGIN_ATTEMPTS)) {
      res.status(429).json({ error: 'Too many attempts. Please try again later.' });
      return;
    }

    const adminId = typeof req.body?.adminId === 'string' ? req.body.adminId.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!adminId || !password) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    let authorized = false;

    if (hasEnvCredentials()) {
      const envId = (process.env.ADMIN_LOGIN_ID || '').trim().toLowerCase();
      const envPass = process.env.ADMIN_LOGIN_PASSWORD || '';
      const idMatch = timingSafeCompareStrings(adminId.toLowerCase(), envId);
      const passMatch = timingSafeCompareStrings(password, envPass);
      authorized = idMatch && passMatch;
    } else if (claimedCredentials) {
      const idBuf = hashSecret(adminId.toLowerCase(), claimedCredentials.salt);
      const passBuf = hashSecret(password, claimedCredentials.salt);
      const idMatch = crypto.timingSafeEqual(idBuf, claimedCredentials.idHash);
      const passMatch = crypto.timingSafeEqual(passBuf, claimedCredentials.passwordHash);
      authorized = idMatch && passMatch;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const session = issueSessionToken('admin');
    res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  });

  app.get('/api/admin/verify', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const result = verifySessionToken(token);
    if (!result.valid) {
      res.status(401).json({ valid: false });
      return;
    }
    res.json({ valid: true, expiresAt: result.expiresAt });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Authenticated Hosting Data Mutations (Faculties, Departments, Academics)
  // ---------------------------------------------------------------------------
  app.post('/api/admin/faculties', requireAdminSession, (req: Request, res: Response) => {
    const body = req.body ?? {};
    const rawId = typeof body.id === 'string' ? body.id.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const designation =
      typeof body.designation === 'string' ? body.designation.trim().slice(0, 120) : '';
    const department =
      typeof body.department === 'string' ? body.department.trim().slice(0, 100) : '';
    const qualification =
      typeof body.qualification === 'string' ? body.qualification.trim().slice(0, 100) : '';
    const experience =
      typeof body.experience === 'string' ? body.experience.trim().slice(0, 60) : '';
    const experienceYears = Math.min(80, Math.max(0, Number(body.experienceYears) || 0));
    const photo = typeof body.photo === 'string' ? body.photo.trim() : '';
    const pdfUrl = typeof body.pdfUrl === 'string' ? body.pdfUrl.trim() : '';
    const pdfLabel =
      typeof body.pdfLabel === 'string' && body.pdfLabel.trim().length >= 2
        ? body.pdfLabel.trim().slice(0, 120)
        : 'NCISM Faculty Document';
    const htmlProfileUrl =
      typeof body.htmlProfileUrl === 'string' ? body.htmlProfileUrl.trim() : '';
    const ncismVerified = Boolean(body.ncismVerified);
    const displayOrder = Math.min(1000, Math.max(0, Number(body.displayOrder) || 0));

    if (rawId && !VALID_ID_RE.test(rawId)) {
      res.status(400).json({ error: 'Invalid faculty record ID.' });
      return;
    }
    if (name.length < 2) {
      res.status(400).json({ error: 'Faculty name must be at least 2 characters.' });
      return;
    }
    if (designation.length < 2) {
      res.status(400).json({ error: 'Designation must be at least 2 characters.' });
      return;
    }
    if (department.length < 2) {
      res.status(400).json({ error: 'Department must be at least 2 characters.' });
      return;
    }
    if (qualification.length < 2) {
      res.status(400).json({ error: 'Qualification must be at least 2 characters.' });
      return;
    }
    if (experience.length < 1) {
      res.status(400).json({ error: 'Experience label is required.' });
      return;
    }
    if (!isSafeUrl(photo)) {
      res.status(400).json({ error: 'Portrait URL must start with "/" or "https://".' });
      return;
    }
    if (!isSafeUrl(pdfUrl)) {
      res.status(400).json({ error: 'PDF URL must start with "/" or "https://".' });
      return;
    }
    if (htmlProfileUrl && !isSafeUrl(htmlProfileUrl)) {
      res.status(400).json({ error: 'Web record URL must start with "/" or "https://".' });
      return;
    }

    const catalog = readHostingCatalog();
    const id = rawId || slugifyId(name, 'faculty');
    const record: FacultyMember = {
      id,
      name,
      designation,
      department,
      qualification,
      experience,
      experienceYears,
      photo,
      pdfUrl,
      pdfLabel,
      ...(htmlProfileUrl ? { htmlProfileUrl } : {}),
      ncismVerified,
      displayOrder,
    };

    const existingIdx = catalog.faculties.findIndex((f) => f.id === id);
    if (existingIdx >= 0) {
      catalog.faculties[existingIdx] = record;
    } else {
      catalog.faculties.push(record);
    }

    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, faculty: record, catalog: saved });
  });

  app.delete('/api/admin/faculties/:id', requireAdminSession, (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    if (!VALID_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid faculty ID.' });
      return;
    }
    const catalog = readHostingCatalog();
    const nextFaculties = catalog.faculties.filter((f) => f.id !== id);
    if (nextFaculties.length === catalog.faculties.length) {
      res.status(404).json({ error: 'Faculty member not found.' });
      return;
    }
    catalog.faculties = nextFaculties;
    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, catalog: saved });
  });

  app.post('/api/admin/departments', requireAdminSession, (req: Request, res: Response) => {
    const body = req.body ?? {};
    const rawId = typeof body.id === 'string' ? body.id.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
    const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 160) : '';
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 1000) : '';
    const displayOrder = Math.min(1000, Math.max(0, Number(body.displayOrder) || 0));

    if (rawId && !VALID_ID_RE.test(rawId)) {
      res.status(400).json({ error: 'Invalid department ID.' });
      return;
    }
    if (name.length < 2) {
      res.status(400).json({ error: 'Department name must be at least 2 characters.' });
      return;
    }
    if (subtitle.length < 2) {
      res.status(400).json({ error: 'Subtitle must be at least 2 characters.' });
      return;
    }
    if (description.length < 5) {
      res.status(400).json({ error: 'Description must be at least 5 characters.' });
      return;
    }

    const catalog = readHostingCatalog();
    const id = rawId || slugifyId(name, 'dept');
    const record: DepartmentRecord = { id, name, subtitle, description, displayOrder };

    const existingIdx = catalog.departments.findIndex((d) => d.id === id);
    if (existingIdx >= 0) {
      catalog.departments[existingIdx] = record;
    } else {
      catalog.departments.push(record);
    }

    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, department: record, catalog: saved });
  });

  app.delete('/api/admin/departments/:id', requireAdminSession, (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    if (!VALID_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid department ID.' });
      return;
    }
    const catalog = readHostingCatalog();
    const nextDepartments = catalog.departments.filter((d) => d.id !== id);
    if (nextDepartments.length === catalog.departments.length) {
      res.status(404).json({ error: 'Department not found.' });
      return;
    }
    catalog.departments = nextDepartments;
    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, catalog: saved });
  });

  app.put('/api/admin/academic-settings', requireAdminSession, (req: Request, res: Response) => {
    const body = req.body ?? {};
    const institutionId =
      typeof body.institutionId === 'string' ? body.institutionId.trim().slice(0, 40) : '';
    const trustName =
      typeof body.trustName === 'string' ? body.trustName.trim().slice(0, 160) : '';
    const affiliation =
      typeof body.affiliation === 'string' ? body.affiliation.trim().slice(0, 200) : '';
    const academicSession =
      typeof body.academicSession === 'string' ? body.academicSession.trim().slice(0, 60) : '';
    const intakeCapacity =
      typeof body.intakeCapacity === 'string' ? body.intakeCapacity.trim().slice(0, 80) : '';
    const hospitalBeds =
      typeof body.hospitalBeds === 'string' ? body.hospitalBeds.trim().slice(0, 80) : '';
    const masterStaffPdfUrl =
      typeof body.masterStaffPdfUrl === 'string' ? body.masterStaffPdfUrl.trim() : '';
    const academicNotice =
      typeof body.academicNotice === 'string' ? body.academicNotice.trim().slice(0, 600) : '';

    if (institutionId.length < 2) {
      res.status(400).json({ error: 'Institution ID is required.' });
      return;
    }
    if (trustName.length < 2) {
      res.status(400).json({ error: 'Trust name is required.' });
      return;
    }
    if (affiliation.length < 2) {
      res.status(400).json({ error: 'Affiliation details are required.' });
      return;
    }
    if (academicSession.length < 2) {
      res.status(400).json({ error: 'Academic session is required.' });
      return;
    }
    if (intakeCapacity.length < 1 || hospitalBeds.length < 1) {
      res.status(400).json({ error: 'Intake capacity and hospital details are required.' });
      return;
    }
    if (!isSafeUrl(masterStaffPdfUrl)) {
      res.status(400).json({ error: 'Master Staff PDF URL must start with "/" or "https://".' });
      return;
    }

    const catalog = readHostingCatalog();
    catalog.academicSettings = {
      institutionId,
      trustName,
      affiliation,
      academicSession,
      intakeCapacity,
      hospitalBeds,
      masterStaffPdfUrl,
      academicNotice,
    };

    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, academicSettings: saved.academicSettings, catalog: saved });
  });

  app.post('/api/admin/academic-documents', requireAdminSession, (req: Request, res: Response) => {
    const body = req.body ?? {};
    const rawId = typeof body.id === 'string' ? body.id.trim() : '';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : '';
    const category = body.category as AcademicDocumentCategory;
    const documentUrl = typeof body.documentUrl === 'string' ? body.documentUrl.trim() : '';
    const publishedDate =
      typeof body.publishedDate === 'string' ? body.publishedDate.trim().slice(0, 40) : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 400) : '';

    if (rawId && !VALID_ID_RE.test(rawId)) {
      res.status(400).json({ error: 'Invalid document ID.' });
      return;
    }
    if (title.length < 2) {
      res.status(400).json({ error: 'Document title must be at least 2 characters.' });
      return;
    }
    if (!ALLOWED_DOC_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Select a valid document category.' });
      return;
    }
    if (!isSafeUrl(documentUrl)) {
      res.status(400).json({ error: 'Document URL must start with "/" or "https://".' });
      return;
    }
    if (publishedDate.length < 4) {
      res.status(400).json({ error: 'Published date or session is required.' });
      return;
    }

    const catalog = readHostingCatalog();
    const id = rawId || slugifyId(title, 'doc');
    const record: AcademicDocumentRecord = {
      id,
      title,
      category,
      documentUrl,
      publishedDate,
      ...(notes ? { notes } : {}),
    };

    const existingIdx = catalog.academicDocuments.findIndex((d) => d.id === id);
    if (existingIdx >= 0) {
      catalog.academicDocuments[existingIdx] = record;
    } else {
      catalog.academicDocuments.unshift(record);
    }

    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, document: record, catalog: saved });
  });

  app.delete(
    '/api/admin/academic-documents/:id',
    requireAdminSession,
    (req: Request, res: Response) => {
      const id = String(req.params.id || '').trim();
      if (!VALID_ID_RE.test(id)) {
        res.status(400).json({ error: 'Invalid document ID.' });
        return;
      }
      const catalog = readHostingCatalog();
      const nextDocs = catalog.academicDocuments.filter((d) => d.id !== id);
      if (nextDocs.length === catalog.academicDocuments.length) {
        res.status(404).json({ error: 'Document not found.' });
        return;
      }
      catalog.academicDocuments = nextDocs;
      const saved = writeHostingCatalog(catalog);
      res.json({ ok: true, catalog: saved });
    }
  );

  // Authenticated faculty portrait & PDF upload on hosting
  app.post(
    '/api/admin/upload',
    requireAdminSession,
    (req: Request, res: Response, next: NextFunction) => {
      const clientIp = req.ip || 'unknown';
      if (!checkRateLimit(uploadAttempts, clientIp, MAX_UPLOAD_ATTEMPTS)) {
        res.status(429).json({ error: 'Too many uploads. Please wait a few minutes.' });
        return;
      }
      next();
    },
    express.raw({ limit: '10mb', type: () => true }),
    (req: Request, res: Response) => {
      const kind =
        req.query.kind === 'pdf' ? 'pdf' : req.query.kind === 'portrait' ? 'portrait' : null;
      if (!kind) {
        res.status(400).json({ error: 'Specify a valid upload type (portrait or pdf).' });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'Uploaded file is empty.' });
        return;
      }

      const maxBytes = kind === 'portrait' ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;
      if (req.body.length > maxBytes) {
        res.status(413).json({
          error:
            kind === 'portrait'
              ? 'Portrait image exceeds the 5 MB limit.'
              : 'PDF document exceeds the 10 MB limit.',
        });
        return;
      }

      const detected = detectVerifiedFileType(req.body);
      if (!detected || detected.category !== kind) {
        res.status(400).json({
          error:
            kind === 'portrait'
              ? 'Invalid image file. Upload a valid JPG, PNG, or WebP portrait.'
              : 'Invalid document file. Upload a valid PDF file.',
        });
        return;
      }

      try {
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        const filename = `${crypto.randomUUID()}${detected.ext}`;
        const resolvedTarget = path.resolve(UPLOAD_DIR, filename);
        if (!resolvedTarget.startsWith(UPLOAD_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid upload destination.' });
          return;
        }

        fs.writeFileSync(resolvedTarget, req.body, { flag: 'wx' });
        res.status(201).json({
          ok: true,
          url: `/uploads/faculty/${filename}`,
          mimeType: detected.mimeType,
          size: req.body.length,
        });
      } catch (err) {
        console.error('Failed to store uploaded faculty asset:', err);
        res.status(500).json({ error: 'Unable to save uploaded file. Please try again.' });
      }
    }
  );

  // Confined serving route for uploaded faculty portraits and PDFs
  app.get('/uploads/faculty/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!SAFE_UPLOAD_FILENAME_RE.test(filename)) {
      res.status(404).send('Not found');
      return;
    }

    const resolvedTarget = path.resolve(UPLOAD_DIR, filename);
    if (!resolvedTarget.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolvedTarget)) {
      res.status(404).send('Not found');
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = SERVED_MIME_BY_EXT[ext];
    if (!contentType) {
      res.status(404).send('Not found');
      return;
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolvedTarget);
  });

  // Authenticated download of the ready-to-upload Windows Plesk ZIP package
  app.get('/api/admin/plesk-package', requireAdminSession, (_req: Request, res: Response) => {
    const zipPath = path.resolve(BASE_DIR, 'plesk-deploy.zip');
    if (!zipPath.startsWith(BASE_DIR + path.sep) || !fs.existsSync(zipPath)) {
      res.status(404).json({
        error: 'Plesk deployment ZIP has not been generated yet. Run npm run build:plesk first.',
      });
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="dalia-ayurved-plesk-deploy.zip"'
    );
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(zipPath);
  });

  // Return JSON 404 for unknown API paths instead of SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(BASE_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build artifacts not found.');
      }
    });
  }

  if (IS_SOCKET_OR_PIPE) {
    app.listen(PORT, () => {
      console.log(`Server listening on socket/pipe ${PORT}`);
    });
  } else {
    app.listen(PORT as number, '0.0.0.0', () => {
      console.log(`Server listening on http://0.0.0.0:${PORT}`);
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
