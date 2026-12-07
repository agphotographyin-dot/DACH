process.env.PLESK_STANDALONE = "true"; process.env.NODE_ENV = "production";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_crypto = __toESM(require("crypto"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_express = __toESM(require("express"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_path = __toESM(require("path"), 1);
var import_url = require("url");

// src/data/collegeData.ts
var ASSETS = {
  logoDach: "/assets/aistudio/dach_7f65ff8e.png",
  logoDaliaCampus: "/assets/aistudio/daliacampus3_1852e2d1.png",
  logoDaliaCampusAlt: "/assets/aistudio/daliacampus2_7a9d8908.png",
  favicon: "/assets/aistudio/favicon_d34a2ea7.png",
  heroParchment: "/assets/aistudio/hero-bg_623a1efb.jpg",
  campusAerial: "/assets/aistudio/hero-bg1_99c8978c.jpg",
  campusBuilding: "/assets/aistudio/hero-bg2_d7d44c28.jpg",
  chairmanPortrait: "/assets/aistudio/member-01_6bb4ab5a.jpg",
  chairmanCutout: "/assets/aistudio/member-03_7d70a736.png",
  mandelaPortrait: "/assets/aistudio/mandela_0c178f99.jpg",
  course1: "/assets/aistudio/course-1_d3297228.jpg",
  course2: "/assets/aistudio/course-2_94977fa3.jpg",
  course3: "/assets/aistudio/course-3_3d04e292.jpg",
  visionMissionGraphic: "/assets/aistudio/visionmission_83bb6733.png",
  masterStaffPdf: "/assets/aistudio/College_Teaching_Staff_Details_05ca7fad.pdf"
};
var COLLEGE_INFO = {
  name: "Dalia Ayurved College & Hospital",
  shortName: "DAC&H",
  trustName: "Shri Dalia Education Foundation Trust",
  campusName: "Dalia Campus",
  campusUrl: "https://daliacampus.in",
  institutionId: "AYU0850",
  addressLine1: "Dalia Campus,",
  addressLine2: "NH8, Kanera, Gujarat 387540",
  fullAddress: "Dalia Campus, NH8, Kanera, Gujarat 387540",
  phone: "+91 81540 11000",
  email: "info@dac.edu.in",
  mapEmbedUrl: "https://maps.google.com/maps?width=600&height=400&hl=en&q=dalia%20ayurved&t=&z=16&ie=UTF8&iwloc=B&output=embed",
  welcomeExcerpt: "This harmony has to be preserved for a person to be healthy and requires some basic factors like proper diet, proper balance of mental and physical rest and activity, adaptations to changes in the environment etc."
};
var DESK_QUOTES = [
  {
    id: "chairman",
    name: "Yogeshkumar N. Patel",
    role: "Chairman, Shri Dalia Education Foundation Trust",
    photo: ASSETS.chairmanPortrait,
    quote: "Our Institutes of higher learning have the major goal of enabling the learners to grab their present learning and embrace the uncertain future with confidence, enthusiasm, commitment and dynamic energy overflowing with impressive ideas."
  },
  {
    id: "mandela",
    name: "Nelson Mandela",
    role: "Former President of South Africa",
    photo: ASSETS.mandelaPortrait,
    quote: "Education is the most powerful weapon which you can use to change the world."
  }
];
var COURSES = [
  {
    id: "bams-undergraduate",
    code: "Program 01",
    category: "Undergraduate Degree \xB7 NCISM Affiliated",
    title: "B.A.M.S. (Bachelor of Ayurvedic Medicine & Surgery)",
    duration: "5.5 Years (4.5 Years Academic + 1 Year Internship)",
    eligibility: "10+2 (Physics, Chemistry, Biology) with NEET-UG Qualification",
    image: ASSETS.course1,
    summary: "A comprehensive professional degree uniting classical Ayurvedic medicinal science, Dravyaguna pharmacology, anatomy, physiology, and hands-on hospital training.",
    highlights: [
      "Structured across First, Second, and Final Professional terms under NCISM norms",
      "Direct clinical rotations at the attached Dalia Ayurved Hospital",
      "Botanical pharmacology and medicinal preparation laboratories",
      "One-year compulsory rotatory clinical internship across core specialties"
    ],
    departments: ["Dravyaguna", "Samhita & Siddhant", "Rachana Sharir", "Kriya Sharir"]
  },
  {
    id: "samhita-siddhanta",
    code: "Program 02",
    category: "Classical Foundations & Sanskrit",
    title: "Samhita, Siddhanta & Ayurvedic Literary Studies",
    duration: "Core Academic Curriculum \xB7 All Professional Phases",
    eligibility: "Integrated within B.A.M.S. & Scholarly Mentorship",
    image: ASSETS.course2,
    summary: "Deep textual and philosophical grounding in classical treatises including Charaka Samhita, Sushruta Samhita, Ashtanga Hridaya, and Sanskrit comprehension.",
    highlights: [
      "Guided Sanskrit instruction tailored to original Ayurvedic compendia",
      "Comparative study of Padartha Vigyana and Ayurveda Itihas",
      "Seminar mentorship by senior Professors and Vaidyas",
      "Research methodology bridging classical principles with contemporary science"
    ],
    departments: ["Samhita & Siddhant"]
  },
  {
    id: "clinical-panchakarma",
    code: "Program 03",
    category: "Hospital Care & Holistic Practice",
    title: "Clinical Ayurveda, Sharir Sciences & Panchakarma",
    duration: "Hospital & Laboratory Practical Training",
    eligibility: "Clinical Track \xB7 Outpatient & Inpatient Care",
    image: ASSETS.course3,
    summary: "Applied clinical training in Rachana Sharir (anatomy), Kriya Sharir (physiology), personalized Prakriti assessment, Panchakarma therapies, and rural community outreach.",
    highlights: [
      "Modern dissection, anatomical models, and physiology laboratories",
      "Authentic Panchakarma treatment rooms and outpatient consultation units",
      "Preventive dietetics, lifestyle balance, and holistic wellness counseling",
      "Community health camps serving Kanera and surrounding Gujarat villages"
    ],
    departments: ["Rachana Sharir", "Kriya Sharir"]
  }
];
var FACULTY_MEMBERS = [
  {
    id: "dr-nirajkumar-mehta",
    name: "Dr. Nirajkumar D. Mehta",
    designation: "Principal & Professor",
    department: "Dravyaguna",
    qualification: "MD (Ayu)",
    experience: "19 Years",
    experienceYears: 19,
    photo: "/assets/aistudio/nirajkumar_0db40f90.jpg",
    pdfUrl: ASSETS.masterStaffPdf,
    pdfLabel: "Teaching Staff Directory PDF",
    ncismVerified: true
  },
  {
    id: "dr-sangeeta-patil",
    name: "Dr. Sangeeta P. Patil",
    designation: "Professor",
    department: "Samhita & Siddhant",
    qualification: "MD (Ayu)",
    experience: "16 Years",
    experienceYears: 16,
    photo: "/assets/aistudio/sangeeta_51c66e67.jpg",
    pdfUrl: "/assets/aistudio/Sangeeta_Patil_bb7985a9.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    htmlProfileUrl: "/assets/aistudio/Sangeeta-Patil_fb8ac7d4.html",
    ncismVerified: true
  },
  {
    id: "dr-rakesh-changani",
    name: "Dr. Rakesh M. Changani",
    designation: "Associate Professor",
    department: "Samhita & Siddhant",
    qualification: "MD (Ayu)",
    experience: "8 Years",
    experienceYears: 8,
    photo: "/assets/aistudio/rakesh_020b6d26.jpg",
    pdfUrl: "/assets/aistudio/Rakesh_Changani_922c5529.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-madhuri-vitekar",
    name: "Dr. Madhuri B. Vitekar",
    designation: "Associate Professor",
    department: "Samhita & Siddhant",
    qualification: "MD (Ayu)",
    experience: "2 Years",
    experienceYears: 2,
    photo: "/assets/aistudio/madhuri_aa2d9bea.jpg",
    pdfUrl: "/assets/aistudio/Madhuri_Vitekar_c8cd5ac5.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-jayeshbhai-shiyani",
    name: "Dr. Jayeshbhai G. Shiyani",
    designation: "Associate Professor (Sanskrit)",
    department: "Samhita & Siddhant",
    qualification: "MD (Ayu)",
    experience: "2 Years",
    experienceYears: 2,
    photo: "/assets/aistudio/jayeshbhai_1bb6243d.jpg",
    pdfUrl: "/assets/aistudio/Jayesh_Shiyani_901656f0.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-suresh-hanmante",
    name: "Dr. Suresh S. Hanmante",
    designation: "Professor",
    department: "Rachana Sharir",
    qualification: "MD (Ayu)",
    experience: "23 Years",
    experienceYears: 23,
    photo: "/assets/aistudio/suresh_c675855e.jpg",
    pdfUrl: "/assets/aistudio/Suresh_Hanmante_009eab68.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-jayantibhai-vaghela",
    name: "Dr. Jayantibhai D. Vaghela",
    designation: "Professor",
    department: "Rachana Sharir",
    qualification: "MD (Ayu)",
    experience: "39 Years",
    experienceYears: 39,
    photo: "/assets/aistudio/jayantibhai_86a4d34a.jpg",
    pdfUrl: "/assets/aistudio/J_D_Vaghela_977b2111.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-vijay-patel",
    name: "Dr. Vijay A. Patel",
    designation: "Professor",
    department: "Rachana Sharir",
    qualification: "MD (Ayu)",
    experience: "10 Years",
    experienceYears: 10,
    photo: "/assets/aistudio/vijay_46443065.jpg",
    pdfUrl: "/assets/aistudio/Vijay_Patel_cf707b49.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-vrunda-hirpara",
    name: "Dr. Vrunda G. Hirpara",
    designation: "Assistant Professor",
    department: "Rachana Sharir",
    qualification: "MD (Ayu)",
    experience: "Academic Faculty",
    experienceYears: 0,
    photo: "/assets/aistudio/Vrunda_1dc1cb4f.jpg",
    pdfUrl: ASSETS.masterStaffPdf,
    pdfLabel: "Teaching Staff Directory PDF",
    ncismVerified: true
  },
  {
    id: "dr-sampada-korde",
    name: "Dr. Sampada R. Korde",
    designation: "Assistant Professor",
    department: "Rachana Sharir",
    qualification: "MD (Ayu)",
    experience: "3.5 Years",
    experienceYears: 3.5,
    photo: "/assets/aistudio/Sampada_1d8c3f63.jpg",
    pdfUrl: "/assets/aistudio/Sampada_Korde_f69c092d.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-vikram-shah",
    name: "Dr. Vikram A. Shah",
    designation: "Professor",
    department: "Kriya Sharir",
    qualification: "MD (Ayu)",
    experience: "18 Years",
    experienceYears: 18,
    photo: "/assets/aistudio/Vikram_41e24246.jpg",
    pdfUrl: "/assets/aistudio/Vikram_shah_4463f8d4.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-priya-thakur",
    name: "Dr. Priya C. Thakur",
    designation: "Professor",
    department: "Kriya Sharir",
    qualification: "MD (Ayu)",
    experience: "14 Years",
    experienceYears: 14,
    photo: "/assets/aistudio/Priya_bbd75595.jpg",
    pdfUrl: "/assets/aistudio/Priya_Thakur_-_Patil_b4c87050.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  },
  {
    id: "dr-chirag-chand",
    name: "Dr. Chirag P. Chand",
    designation: "Assistant Professor",
    department: "Kriya Sharir",
    qualification: "MD (Ayu)",
    experience: "3 Years",
    experienceYears: 3,
    photo: "/assets/aistudio/Chirag_97795e8f.jpg",
    pdfUrl: "/assets/aistudio/Chirag_Popat_Chand_46e37710.pdf",
    pdfLabel: "NCISM Faculty Registration PDF",
    ncismVerified: true
  }
];
var DEPARTMENTS = [
  {
    id: "dept-dravyaguna",
    name: "Dravyaguna",
    subtitle: "Ayurvedic Pharmacology & Materia Medica",
    description: "Study of medicinal plants, botanical identification, pharmacodynamics (Rasa, Guna, Virya, Vipaka), and therapeutic formulation led by Principal Dr. Nirajkumar D. Mehta.",
    displayOrder: 1
  },
  {
    id: "dept-samhita-siddhant",
    name: "Samhita & Siddhant",
    subtitle: "Classical Treatises, Philosophy & Sanskrit",
    description: "Mastery of foundational Ayurvedic compendia, philosophical tenets, history of Ayurveda, and Sanskrit linguistic precision for authentic textual interpretation.",
    displayOrder: 2
  },
  {
    id: "dept-rachana-sharir",
    name: "Rachana Sharir",
    subtitle: "Human Anatomy & Structural Sciences",
    description: "Comprehensive anatomical education combining classical Ayurvedic Sharir descriptions with modern anatomical dissection, histology, and museum specimens.",
    displayOrder: 3
  },
  {
    id: "dept-kriya-sharir",
    name: "Kriya Sharir",
    subtitle: "Ayurvedic & Modern Human Physiology",
    description: "Exploration of Dosha, Dhatu, Mala, Prakriti assessment, and systemic human physiology supported by dedicated diagnostic and experimental laboratories.",
    displayOrder: 4
  }
];
var DEFAULT_ACADEMIC_SETTINGS = {
  institutionId: COLLEGE_INFO.institutionId,
  trustName: COLLEGE_INFO.trustName,
  affiliation: "National Commission for Indian System of Medicine (NCISM) \xB7 Gujarat Ayurved University",
  academicSession: "2025\u20132026",
  intakeCapacity: "60 B.A.M.S. Seats",
  hospitalBeds: "60-Bed Attached Ayurved Hospital",
  masterStaffPdfUrl: ASSETS.masterStaffPdf,
  academicNotice: ""
};
var DEFAULT_ACADEMIC_DOCUMENTS = [
  {
    id: "doc-ncism-teaching-staff",
    title: "NCISM College Teaching Staff Directory & Verification Record",
    category: "NCISM Disclosure",
    documentUrl: ASSETS.masterStaffPdf,
    publishedDate: "2025\u20132026",
    notes: "Master register of NCISM-verified teaching faculty across Dravyaguna, Samhita & Siddhant, Rachana Sharir, and Kriya Sharir."
  }
];

// server.ts
var import_meta = {};
import_dotenv.default.config();
var BASE_DIR = typeof __dirname === "string" && __dirname.length > 0 ? __dirname : import_path.default.dirname((0, import_url.fileURLToPath)(import_meta.url));
var RAW_PORT = process.env.PORT;
var IS_SOCKET_OR_PIPE = typeof RAW_PORT === "string" && RAW_PORT.trim().length > 0 && Number.isNaN(Number(RAW_PORT));
var PORT = IS_SOCKET_OR_PIPE ? RAW_PORT : Number(RAW_PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production" || Boolean(process.env.IISNODE_VERSION) || process.env.PLESK_STANDALONE === "true" || !import_fs.default.existsSync(import_path.default.resolve(BASE_DIR, "src"));
var SESSION_SECRET = process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16 ? process.env.ADMIN_SESSION_SECRET : import_crypto.default.randomBytes(32).toString("hex");
var SESSION_TTL_MS = 2 * 60 * 60 * 1e3;
var MAX_LOGIN_ATTEMPTS = 10;
var MAX_UPLOAD_ATTEMPTS = 40;
var RATE_WINDOW_MS = 15 * 60 * 1e3;
var MAX_IMAGE_BYTES = 5 * 1024 * 1024;
var MAX_PDF_BYTES = 10 * 1024 * 1024;
var DATA_DIR = import_path.default.resolve(BASE_DIR, "data");
var DATA_FILE = import_path.default.resolve(DATA_DIR, "college-database.json");
var UPLOAD_DIR = import_path.default.resolve(BASE_DIR, "public", "uploads", "faculty");
var SERVED_MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf"
};
var ALLOWED_DOC_CATEGORIES = [
  "NCISM Disclosure",
  "Academic Calendar",
  "Curriculum",
  "Hospital & Clinical",
  "Admissions",
  "Circular"
];
var SAFE_UPLOAD_FILENAME_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/i;
var VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
var claimedCredentials = null;
var revokedTokens = /* @__PURE__ */ new Set();
var loginAttempts = /* @__PURE__ */ new Map();
var uploadAttempts = /* @__PURE__ */ new Map();
function hashSecret(value, salt) {
  return import_crypto.default.scryptSync(value, salt, 64);
}
function timingSafeCompareStrings(a, b) {
  const hashA = import_crypto.default.createHash("sha256").update(a).digest();
  const hashB = import_crypto.default.createHash("sha256").update(b).digest();
  return import_crypto.default.timingSafeEqual(hashA, hashB);
}
function hasEnvCredentials() {
  return Boolean(
    process.env.ADMIN_LOGIN_ID && process.env.ADMIN_LOGIN_ID.trim().length > 0 && process.env.ADMIN_LOGIN_PASSWORD && process.env.ADMIN_LOGIN_PASSWORD.length > 0
  );
}
function issueSessionToken(subject) {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = import_crypto.default.randomBytes(16).toString("hex");
  const payload = Buffer.from(JSON.stringify({ sub: subject, exp: expiresAt, jti: nonce })).toString(
    "base64url"
  );
  const sig = import_crypto.default.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return { token: `${payload}.${sig}`, expiresAt };
}
function verifySessionToken(token) {
  if (!token || revokedTokens.has(token)) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expectedSig = import_crypto.default.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !import_crypto.default.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof decoded.exp !== "number" || Date.now() > decoded.exp) {
      return { valid: false };
    }
    return { valid: true, expiresAt: decoded.exp };
  } catch {
    return { valid: false };
  }
}
function checkRateLimit(store, ip, maxAttempts) {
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
function isSafeUrl(url) {
  const trimmed = url.trim();
  if (trimmed.length < 1 || trimmed.length > 500) return false;
  return /^(\/|https:\/\/)/.test(trimmed);
}
function slugifyId(input, fallbackPrefix) {
  const base = input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  const suffix = import_crypto.default.randomBytes(3).toString("hex");
  const candidate = base ? `${base}-${suffix}` : `${fallbackPrefix}-${Date.now()}`;
  return candidate.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
}
function createDefaultCatalog() {
  return {
    faculties: FACULTY_MEMBERS.map((member, idx) => ({
      ...member,
      displayOrder: member.displayOrder ?? idx + 1
    })),
    departments: DEPARTMENTS.map((dept, idx) => ({
      ...dept,
      displayOrder: dept.displayOrder ?? idx + 1
    })),
    academicSettings: { ...DEFAULT_ACADEMIC_SETTINGS },
    academicDocuments: DEFAULT_ACADEMIC_DOCUMENTS.map((d) => ({ ...d })),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function sortCatalog(catalog) {
  return {
    ...catalog,
    faculties: [...catalog.faculties].sort(
      (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    ),
    departments: [...catalog.departments].sort(
      (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    )
  };
}
function writeHostingCatalog(catalog) {
  import_fs.default.mkdirSync(DATA_DIR, { recursive: true });
  const normalized = sortCatalog({
    ...catalog,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  const tmpFile = import_path.default.resolve(
    DATA_DIR,
    `college-database.${import_crypto.default.randomBytes(6).toString("hex")}.tmp`
  );
  if (!tmpFile.startsWith(DATA_DIR + import_path.default.sep) || !DATA_FILE.startsWith(DATA_DIR + import_path.default.sep)) {
    throw new Error("Invalid storage path");
  }
  import_fs.default.writeFileSync(tmpFile, JSON.stringify(normalized, null, 2), "utf8");
  import_fs.default.renameSync(tmpFile, DATA_FILE);
  return normalized;
}
function readHostingCatalog() {
  try {
    if (!import_fs.default.existsSync(DATA_FILE)) {
      return writeHostingCatalog(createDefaultCatalog());
    }
    const raw = import_fs.default.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const defaults = createDefaultCatalog();
    return sortCatalog({
      faculties: Array.isArray(parsed.faculties) ? parsed.faculties : defaults.faculties,
      departments: Array.isArray(parsed.departments) ? parsed.departments : defaults.departments,
      academicSettings: parsed.academicSettings && typeof parsed.academicSettings === "object" ? { ...defaults.academicSettings, ...parsed.academicSettings } : defaults.academicSettings,
      academicDocuments: Array.isArray(parsed.academicDocuments) ? parsed.academicDocuments : defaults.academicDocuments,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : defaults.updatedAt
    });
  } catch (err) {
    console.error("Failed to read hosting catalog, reinitializing defaults:", err);
    return writeHostingCatalog(createDefaultCatalog());
  }
}
function detectVerifiedFileType(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) {
    return { ext: ".jpg", mimeType: "image/jpeg", category: "portrait" };
  }
  if (buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71 && buf[4] === 13 && buf[5] === 10 && buf[6] === 26 && buf[7] === 10) {
    return { ext: ".png", mimeType: "image/png", category: "portrait" };
  }
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return { ext: ".webp", mimeType: "image/webp", category: "portrait" };
  }
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { ext: ".pdf", mimeType: "application/pdf", category: "pdf" };
  }
  return null;
}
function requireAdminSession(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const verified = verifySessionToken(token);
  if (!verified.valid) {
    res.status(401).json({ error: "Admin session expired or unauthorized. Please sign in again." });
    return;
  }
  next();
}
async function startServer() {
  readHostingCatalog();
  const app = (0, import_express.default)();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(import_express.default.json({ limit: "256kb" }));
  app.get("/api/catalog", (_req, res) => {
    const catalog = readHostingCatalog();
    res.json({ ...catalog, storage: "hosting" });
  });
  app.get("/api/admin/status", (_req, res) => {
    if (hasEnvCredentials()) {
      res.json({ configured: true, mode: "env" });
      return;
    }
    if (claimedCredentials) {
      res.json({ configured: true, mode: "claimed" });
      return;
    }
    res.json({ configured: false, mode: "setup" });
  });
  app.post("/api/admin/bootstrap", (req, res) => {
    if (hasEnvCredentials() || claimedCredentials) {
      res.status(409).json({ error: "Administrative credentials are already configured." });
      return;
    }
    const adminId = typeof req.body?.adminId === "string" ? req.body.adminId.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (adminId.length < 4 || adminId.length > 120 || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: "Enter a valid ID (4+ chars) and password (8+ chars)." });
      return;
    }
    const salt = import_crypto.default.randomBytes(16).toString("hex");
    claimedCredentials = {
      salt,
      idHash: hashSecret(adminId.toLowerCase(), salt),
      passwordHash: hashSecret(password, salt)
    };
    const session = issueSessionToken("admin");
    res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  });
  app.post("/api/admin/login", (req, res) => {
    const clientIp = req.ip || "unknown";
    if (!checkRateLimit(loginAttempts, clientIp, MAX_LOGIN_ATTEMPTS)) {
      res.status(429).json({ error: "Too many attempts. Please try again later." });
      return;
    }
    const adminId = typeof req.body?.adminId === "string" ? req.body.adminId.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!adminId || !password) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    let authorized = false;
    if (hasEnvCredentials()) {
      const envId = (process.env.ADMIN_LOGIN_ID || "").trim().toLowerCase();
      const envPass = process.env.ADMIN_LOGIN_PASSWORD || "";
      const idMatch = timingSafeCompareStrings(adminId.toLowerCase(), envId);
      const passMatch = timingSafeCompareStrings(password, envPass);
      authorized = idMatch && passMatch;
    } else if (claimedCredentials) {
      const idBuf = hashSecret(adminId.toLowerCase(), claimedCredentials.salt);
      const passBuf = hashSecret(password, claimedCredentials.salt);
      const idMatch = import_crypto.default.timingSafeEqual(idBuf, claimedCredentials.idHash);
      const passMatch = import_crypto.default.timingSafeEqual(passBuf, claimedCredentials.passwordHash);
      authorized = idMatch && passMatch;
    }
    if (!authorized) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    loginAttempts.delete(clientIp);
    const session = issueSessionToken("admin");
    res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  });
  app.get("/api/admin/verify", (req, res) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const result = verifySessionToken(token);
    if (!result.valid) {
      res.status(401).json({ valid: false });
      return;
    }
    res.json({ valid: true, expiresAt: result.expiresAt });
  });
  app.post("/api/admin/logout", (req, res) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });
  app.post("/api/admin/faculties", requireAdminSession, (req, res) => {
    const body = req.body ?? {};
    const rawId = typeof body.id === "string" ? body.id.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const designation = typeof body.designation === "string" ? body.designation.trim().slice(0, 120) : "";
    const department = typeof body.department === "string" ? body.department.trim().slice(0, 100) : "";
    const qualification = typeof body.qualification === "string" ? body.qualification.trim().slice(0, 100) : "";
    const experience = typeof body.experience === "string" ? body.experience.trim().slice(0, 60) : "";
    const experienceYears = Math.min(80, Math.max(0, Number(body.experienceYears) || 0));
    const photo = typeof body.photo === "string" ? body.photo.trim() : "";
    const pdfUrl = typeof body.pdfUrl === "string" ? body.pdfUrl.trim() : "";
    const pdfLabel = typeof body.pdfLabel === "string" && body.pdfLabel.trim().length >= 2 ? body.pdfLabel.trim().slice(0, 120) : "NCISM Faculty Document";
    const htmlProfileUrl = typeof body.htmlProfileUrl === "string" ? body.htmlProfileUrl.trim() : "";
    const ncismVerified = Boolean(body.ncismVerified);
    const displayOrder = Math.min(1e3, Math.max(0, Number(body.displayOrder) || 0));
    if (rawId && !VALID_ID_RE.test(rawId)) {
      res.status(400).json({ error: "Invalid faculty record ID." });
      return;
    }
    if (name.length < 2) {
      res.status(400).json({ error: "Faculty name must be at least 2 characters." });
      return;
    }
    if (designation.length < 2) {
      res.status(400).json({ error: "Designation must be at least 2 characters." });
      return;
    }
    if (department.length < 2) {
      res.status(400).json({ error: "Department must be at least 2 characters." });
      return;
    }
    if (qualification.length < 2) {
      res.status(400).json({ error: "Qualification must be at least 2 characters." });
      return;
    }
    if (experience.length < 1) {
      res.status(400).json({ error: "Experience label is required." });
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
    const id = rawId || slugifyId(name, "faculty");
    const record = {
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
      ...htmlProfileUrl ? { htmlProfileUrl } : {},
      ncismVerified,
      displayOrder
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
  app.delete("/api/admin/faculties/:id", requireAdminSession, (req, res) => {
    const id = String(req.params.id || "").trim();
    if (!VALID_ID_RE.test(id)) {
      res.status(400).json({ error: "Invalid faculty ID." });
      return;
    }
    const catalog = readHostingCatalog();
    const nextFaculties = catalog.faculties.filter((f) => f.id !== id);
    if (nextFaculties.length === catalog.faculties.length) {
      res.status(404).json({ error: "Faculty member not found." });
      return;
    }
    catalog.faculties = nextFaculties;
    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, catalog: saved });
  });
  app.post("/api/admin/departments", requireAdminSession, (req, res) => {
    const body = req.body ?? {};
    const rawId = typeof body.id === "string" ? body.id.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim().slice(0, 160) : "";
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 1e3) : "";
    const displayOrder = Math.min(1e3, Math.max(0, Number(body.displayOrder) || 0));
    if (rawId && !VALID_ID_RE.test(rawId)) {
      res.status(400).json({ error: "Invalid department ID." });
      return;
    }
    if (name.length < 2) {
      res.status(400).json({ error: "Department name must be at least 2 characters." });
      return;
    }
    if (subtitle.length < 2) {
      res.status(400).json({ error: "Subtitle must be at least 2 characters." });
      return;
    }
    if (description.length < 5) {
      res.status(400).json({ error: "Description must be at least 5 characters." });
      return;
    }
    const catalog = readHostingCatalog();
    const id = rawId || slugifyId(name, "dept");
    const record = { id, name, subtitle, description, displayOrder };
    const existingIdx = catalog.departments.findIndex((d) => d.id === id);
    if (existingIdx >= 0) {
      catalog.departments[existingIdx] = record;
    } else {
      catalog.departments.push(record);
    }
    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, department: record, catalog: saved });
  });
  app.delete("/api/admin/departments/:id", requireAdminSession, (req, res) => {
    const id = String(req.params.id || "").trim();
    if (!VALID_ID_RE.test(id)) {
      res.status(400).json({ error: "Invalid department ID." });
      return;
    }
    const catalog = readHostingCatalog();
    const nextDepartments = catalog.departments.filter((d) => d.id !== id);
    if (nextDepartments.length === catalog.departments.length) {
      res.status(404).json({ error: "Department not found." });
      return;
    }
    catalog.departments = nextDepartments;
    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, catalog: saved });
  });
  app.put("/api/admin/academic-settings", requireAdminSession, (req, res) => {
    const body = req.body ?? {};
    const institutionId = typeof body.institutionId === "string" ? body.institutionId.trim().slice(0, 40) : "";
    const trustName = typeof body.trustName === "string" ? body.trustName.trim().slice(0, 160) : "";
    const affiliation = typeof body.affiliation === "string" ? body.affiliation.trim().slice(0, 200) : "";
    const academicSession = typeof body.academicSession === "string" ? body.academicSession.trim().slice(0, 60) : "";
    const intakeCapacity = typeof body.intakeCapacity === "string" ? body.intakeCapacity.trim().slice(0, 80) : "";
    const hospitalBeds = typeof body.hospitalBeds === "string" ? body.hospitalBeds.trim().slice(0, 80) : "";
    const masterStaffPdfUrl = typeof body.masterStaffPdfUrl === "string" ? body.masterStaffPdfUrl.trim() : "";
    const academicNotice = typeof body.academicNotice === "string" ? body.academicNotice.trim().slice(0, 600) : "";
    if (institutionId.length < 2) {
      res.status(400).json({ error: "Institution ID is required." });
      return;
    }
    if (trustName.length < 2) {
      res.status(400).json({ error: "Trust name is required." });
      return;
    }
    if (affiliation.length < 2) {
      res.status(400).json({ error: "Affiliation details are required." });
      return;
    }
    if (academicSession.length < 2) {
      res.status(400).json({ error: "Academic session is required." });
      return;
    }
    if (intakeCapacity.length < 1 || hospitalBeds.length < 1) {
      res.status(400).json({ error: "Intake capacity and hospital details are required." });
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
      academicNotice
    };
    const saved = writeHostingCatalog(catalog);
    res.json({ ok: true, academicSettings: saved.academicSettings, catalog: saved });
  });
  app.post("/api/admin/academic-documents", requireAdminSession, (req, res) => {
    const body = req.body ?? {};
    const rawId = typeof body.id === "string" ? body.id.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
    const category = body.category;
    const documentUrl = typeof body.documentUrl === "string" ? body.documentUrl.trim() : "";
    const publishedDate = typeof body.publishedDate === "string" ? body.publishedDate.trim().slice(0, 40) : "";
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 400) : "";
    if (rawId && !VALID_ID_RE.test(rawId)) {
      res.status(400).json({ error: "Invalid document ID." });
      return;
    }
    if (title.length < 2) {
      res.status(400).json({ error: "Document title must be at least 2 characters." });
      return;
    }
    if (!ALLOWED_DOC_CATEGORIES.includes(category)) {
      res.status(400).json({ error: "Select a valid document category." });
      return;
    }
    if (!isSafeUrl(documentUrl)) {
      res.status(400).json({ error: 'Document URL must start with "/" or "https://".' });
      return;
    }
    if (publishedDate.length < 4) {
      res.status(400).json({ error: "Published date or session is required." });
      return;
    }
    const catalog = readHostingCatalog();
    const id = rawId || slugifyId(title, "doc");
    const record = {
      id,
      title,
      category,
      documentUrl,
      publishedDate,
      ...notes ? { notes } : {}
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
    "/api/admin/academic-documents/:id",
    requireAdminSession,
    (req, res) => {
      const id = String(req.params.id || "").trim();
      if (!VALID_ID_RE.test(id)) {
        res.status(400).json({ error: "Invalid document ID." });
        return;
      }
      const catalog = readHostingCatalog();
      const nextDocs = catalog.academicDocuments.filter((d) => d.id !== id);
      if (nextDocs.length === catalog.academicDocuments.length) {
        res.status(404).json({ error: "Document not found." });
        return;
      }
      catalog.academicDocuments = nextDocs;
      const saved = writeHostingCatalog(catalog);
      res.json({ ok: true, catalog: saved });
    }
  );
  app.post(
    "/api/admin/upload",
    requireAdminSession,
    (req, res, next) => {
      const clientIp = req.ip || "unknown";
      if (!checkRateLimit(uploadAttempts, clientIp, MAX_UPLOAD_ATTEMPTS)) {
        res.status(429).json({ error: "Too many uploads. Please wait a few minutes." });
        return;
      }
      next();
    },
    import_express.default.raw({ limit: "10mb", type: () => true }),
    (req, res) => {
      const kind = req.query.kind === "pdf" ? "pdf" : req.query.kind === "portrait" ? "portrait" : null;
      if (!kind) {
        res.status(400).json({ error: "Specify a valid upload type (portrait or pdf)." });
        return;
      }
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: "Uploaded file is empty." });
        return;
      }
      const maxBytes = kind === "portrait" ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;
      if (req.body.length > maxBytes) {
        res.status(413).json({
          error: kind === "portrait" ? "Portrait image exceeds the 5 MB limit." : "PDF document exceeds the 10 MB limit."
        });
        return;
      }
      const detected = detectVerifiedFileType(req.body);
      if (!detected || detected.category !== kind) {
        res.status(400).json({
          error: kind === "portrait" ? "Invalid image file. Upload a valid JPG, PNG, or WebP portrait." : "Invalid document file. Upload a valid PDF file."
        });
        return;
      }
      try {
        import_fs.default.mkdirSync(UPLOAD_DIR, { recursive: true });
        const filename = `${import_crypto.default.randomUUID()}${detected.ext}`;
        const resolvedTarget = import_path.default.resolve(UPLOAD_DIR, filename);
        if (!resolvedTarget.startsWith(UPLOAD_DIR + import_path.default.sep)) {
          res.status(400).json({ error: "Invalid upload destination." });
          return;
        }
        import_fs.default.writeFileSync(resolvedTarget, req.body, { flag: "wx" });
        res.status(201).json({
          ok: true,
          url: `/uploads/faculty/${filename}`,
          mimeType: detected.mimeType,
          size: req.body.length
        });
      } catch (err) {
        console.error("Failed to store uploaded faculty asset:", err);
        res.status(500).json({ error: "Unable to save uploaded file. Please try again." });
      }
    }
  );
  app.get("/uploads/faculty/:filename", (req, res) => {
    const filename = String(req.params.filename || "");
    if (!SAFE_UPLOAD_FILENAME_RE.test(filename)) {
      res.status(404).send("Not found");
      return;
    }
    const resolvedTarget = import_path.default.resolve(UPLOAD_DIR, filename);
    if (!resolvedTarget.startsWith(UPLOAD_DIR + import_path.default.sep) || !import_fs.default.existsSync(resolvedTarget)) {
      res.status(404).send("Not found");
      return;
    }
    const ext = import_path.default.extname(filename).toLowerCase();
    const contentType = SERVED_MIME_BY_EXT[ext];
    if (!contentType) {
      res.status(404).send("Not found");
      return;
    }
    res.setHeader("Content-Type", contentType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.sendFile(resolvedTarget);
  });
  app.get("/api/admin/plesk-package", requireAdminSession, (_req, res) => {
    const zipPath = import_path.default.resolve(BASE_DIR, "plesk-deploy.zip");
    if (!zipPath.startsWith(BASE_DIR + import_path.default.sep) || !import_fs.default.existsSync(zipPath)) {
      res.status(404).json({
        error: "Plesk deployment ZIP has not been generated yet. Run npm run build:plesk first."
      });
      return;
    }
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="dalia-ayurved-plesk-deploy.zip"'
    );
    res.setHeader("Cache-Control", "no-store");
    res.sendFile(zipPath);
  });
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = import_path.default.resolve(BASE_DIR, "dist");
    app.use(import_express.default.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = import_path.default.join(distDir, "index.html");
      if (import_fs.default.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }
  if (IS_SOCKET_OR_PIPE) {
    app.listen(PORT, () => {
      console.log(`Server listening on socket/pipe ${PORT}`);
    });
  } else {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server listening on http://0.0.0.0:${PORT}`);
    });
  }
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
