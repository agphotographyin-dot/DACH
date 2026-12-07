import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  AcademicDocumentCategory,
  AcademicDocumentRecord,
  AcademicSettingsRecord,
  DEFAULT_ACADEMIC_DOCUMENTS,
  DEFAULT_ACADEMIC_SETTINGS,
  DepartmentRecord,
  DEPARTMENTS,
  FACULTY_MEMBERS,
  FacultyMember,
} from '../data/collegeData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isSafeAssetUrl,
  OperationType,
} from '../lib/firebase';

export interface FacultyInput {
  id?: string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  experience: string;
  experienceYears: number;
  photo: string;
  pdfUrl: string;
  pdfLabel: string;
  htmlProfileUrl?: string;
  ncismVerified: boolean;
  displayOrder: number;
}

export interface DepartmentInput {
  id?: string;
  name: string;
  subtitle: string;
  description: string;
  displayOrder: number;
}

export interface AcademicDocumentInput {
  id?: string;
  title: string;
  category: AcademicDocumentCategory;
  documentUrl: string;
  publishedDate: string;
  notes?: string;
}

export interface FirebaseAdminRecord {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin';
  addedBy?: string;
}

export interface FirebaseAdminInput {
  uid: string;
  email: string;
  displayName?: string;
}

interface HostingCatalogPayload {
  faculties: FacultyMember[];
  departments: DepartmentRecord[];
  academicSettings: AcademicSettingsRecord;
  academicDocuments: AcademicDocumentRecord[];
  updatedAt?: string;
}

interface CollegeDataContextValue {
  faculties: FacultyMember[];
  departments: DepartmentRecord[];
  academicSettings: AcademicSettingsRecord;
  academicDocuments: AcademicDocumentRecord[];
  loading: boolean;
  lastUpdatedAt: string | null;
  firebaseUser: User | null;
  authReady: boolean;
  firebaseAdmins: FirebaseAdminRecord[];
  adminsLoading: boolean;
  refreshData: () => Promise<void>;
  refreshFirebaseAdmins: () => Promise<void>;
  signInFirebaseAdmin: () => Promise<User>;
  signOutFirebaseAdmin: () => Promise<void>;
  addFirebaseAdmin: (input: FirebaseAdminInput) => Promise<void>;
  removeFirebaseAdmin: (adminUid: string) => Promise<void>;
  saveFaculty: (input: FacultyInput, adminToken: string) => Promise<void>;
  deleteFaculty: (facultyId: string, adminToken: string) => Promise<void>;
  saveDepartment: (input: DepartmentInput, adminToken: string) => Promise<void>;
  deleteDepartment: (departmentId: string, adminToken: string) => Promise<void>;
  saveAcademicSettings: (input: AcademicSettingsRecord, adminToken: string) => Promise<void>;
  saveAcademicDocument: (input: AcademicDocumentInput, adminToken: string) => Promise<void>;
  deleteAcademicDocument: (documentId: string, adminToken: string) => Promise<void>;
}

const CollegeDataContext = createContext<CollegeDataContextValue | null>(null);

const ALLOWED_DOC_CATEGORIES: AcademicDocumentCategory[] = [
  'NCISM Disclosure',
  'Academic Calendar',
  'Curriculum',
  'Hospital & Clinical',
  'Admissions',
  'Circular',
];

const VALID_UID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function requireAdminToken(adminToken: string): string {
  const token = adminToken.trim();
  if (!token) {
    throw new Error('Admin session expired. Please sign in again.');
  }
  return token;
}

function requireSignedInFirebaseUid(): string {
  const user = auth.currentUser;
  if (!user || !user.uid) {
    throw new Error('Connect your authorized Firebase Google admin account first.');
  }
  return user.uid;
}

export function CollegeDataProvider({ children }: { children: ReactNode }) {
  const [faculties, setFaculties] = useState<FacultyMember[]>(FACULTY_MEMBERS);
  const [departments, setDepartments] = useState<DepartmentRecord[]>(DEPARTMENTS);
  const [academicSettings, setAcademicSettings] =
    useState<AcademicSettingsRecord>(DEFAULT_ACADEMIC_SETTINGS);
  const [academicDocuments, setAcademicDocuments] = useState<AcademicDocumentRecord[]>(
    DEFAULT_ACADEMIC_DOCUMENTS
  );
  const [loading, setLoading] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  // Firebase Auth & Firestore /admins management state (Firebase used exclusively for admin management)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseAdmins, setFirebaseAdmins] = useState<FirebaseAdminRecord[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);

  const applyCatalog = useCallback((catalog?: HostingCatalogPayload) => {
    if (!catalog) return;
    if (Array.isArray(catalog.faculties)) setFaculties(catalog.faculties);
    if (Array.isArray(catalog.departments)) setDepartments(catalog.departments);
    if (catalog.academicSettings) setAcademicSettings(catalog.academicSettings);
    if (Array.isArray(catalog.academicDocuments)) setAcademicDocuments(catalog.academicDocuments);
    if (catalog.updatedAt) setLastUpdatedAt(catalog.updatedAt);
  }, []);

  // Load all college data directly from hosting server
  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/catalog', { cache: 'no-store' });
      if (!res.ok) throw new Error('Unable to load hosting catalog');
      const data = (await res.json()) as HostingCatalogPayload;
      applyCatalog(data);
    } catch (error) {
      console.error('Failed to fetch hosting catalog, displaying bundled defaults:', error);
    } finally {
      setLoading(false);
    }
  }, [applyCatalog]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  // Listen to Firebase Auth state (used exclusively for admin management)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setFirebaseAdmins([]);
      }
    });
    return unsubscribe;
  }, []);

  // Fetch registered Firebase Admins from Firestore /admins when signed in
  const refreshFirebaseAdmins = useCallback(async () => {
    if (!auth.currentUser) {
      setFirebaseAdmins([]);
      return;
    }
    setAdminsLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
      const list: FirebaseAdminRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          email: String(data.email ?? ''),
          displayName: data.displayName ? String(data.displayName) : undefined,
          role: 'admin',
          addedBy: data.addedBy ? String(data.addedBy) : undefined,
        };
      });
      setFirebaseAdmins(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admins');
    } finally {
      setAdminsLoading(false);
    }
  }, []);

  const signInFirebaseAdmin = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const signOutFirebaseAdmin = useCallback(async () => {
    await signOut(auth);
    setFirebaseAdmins([]);
  }, []);

  const addFirebaseAdmin = useCallback(
    async (input: FirebaseAdminInput) => {
      const actorUid = requireSignedInFirebaseUid();
      const targetUid = input.uid.trim();
      const email = input.email.trim().toLowerCase().slice(0, 200);
      const displayName = (input.displayName || '').trim().slice(0, 120);

      if (!VALID_UID_RE.test(targetUid)) {
        throw new Error('Firebase UID must be 1–128 alphanumeric, dash, or underscore characters.');
      }
      if (email.length < 3 || !email.includes('@')) {
        throw new Error('Enter a valid administrator email address.');
      }

      const path = `admins/${targetUid}`;
      try {
        const payload: Record<string, unknown> = {
          email,
          role: 'admin',
          addedBy: actorUid,
          createdAt: serverTimestamp(),
        };
        if (displayName) {
          payload.displayName = displayName;
        }
        await setDoc(doc(db, 'admins', targetUid), payload);
        await refreshFirebaseAdmins();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [refreshFirebaseAdmins]
  );

  const removeFirebaseAdmin = useCallback(
    async (adminUid: string) => {
      const actorUid = requireSignedInFirebaseUid();
      const targetUid = adminUid.trim();
      if (!VALID_UID_RE.test(targetUid)) {
        throw new Error('Invalid administrator UID.');
      }
      if (targetUid === actorUid) {
        throw new Error('You cannot remove your own active administrator record.');
      }
      const path = `admins/${targetUid}`;
      try {
        await deleteDoc(doc(db, 'admins', targetUid));
        await refreshFirebaseAdmins();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [refreshFirebaseAdmins]
  );

  // ---------------------------------------------------------------------------
  // Hosting-Backed Data Mutations (All content stored on hosting only)
  // ---------------------------------------------------------------------------
  const sendHostingMutation = useCallback(
    async (
      url: string,
      method: 'POST' | 'PUT' | 'DELETE',
      adminToken: string,
      body?: unknown
    ) => {
      const token = requireAdminToken(adminToken);
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });

      let payload: { ok?: boolean; error?: string; catalog?: HostingCatalogPayload } = {};
      try {
        payload = (await res.json()) as {
          ok?: boolean;
          error?: string;
          catalog?: HostingCatalogPayload;
        };
      } catch {
        payload = {};
      }

      if (!res.ok) {
        throw new Error(payload.error || 'Hosting server rejected the update.');
      }

      if (payload.catalog) {
        applyCatalog(payload.catalog);
      } else {
        await refreshData();
      }
    },
    [applyCatalog, refreshData]
  );

  const saveFaculty = useCallback(
    async (input: FacultyInput, adminToken: string) => {
      const name = input.name.trim().slice(0, 120);
      const designation = input.designation.trim().slice(0, 120);
      const department = input.department.trim().slice(0, 100);
      const qualification = input.qualification.trim().slice(0, 100);
      const experience = input.experience.trim().slice(0, 60);
      const photo = input.photo.trim();
      const pdfUrl = input.pdfUrl.trim();
      const htmlProfileUrl = (input.htmlProfileUrl || '').trim();

      if (name.length < 2) throw new Error('Faculty name must be at least 2 characters.');
      if (designation.length < 2) throw new Error('Designation must be at least 2 characters.');
      if (department.length < 2) throw new Error('Department must be at least 2 characters.');
      if (qualification.length < 2) throw new Error('Qualification must be at least 2 characters.');
      if (experience.length < 1) throw new Error('Experience label is required.');
      if (!isSafeAssetUrl(photo)) {
        throw new Error('Portrait URL must start with "/" or "https://".');
      }
      if (!isSafeAssetUrl(pdfUrl)) {
        throw new Error('PDF URL must start with "/" or "https://".');
      }
      if (htmlProfileUrl && !isSafeAssetUrl(htmlProfileUrl)) {
        throw new Error('Web record URL must start with "/" or "https://".');
      }

      await sendHostingMutation('/api/admin/faculties', 'POST', adminToken, {
        ...input,
        name,
        designation,
        department,
        qualification,
        experience,
        photo,
        pdfUrl,
        htmlProfileUrl,
      });
    },
    [sendHostingMutation]
  );

  const deleteFaculty = useCallback(
    async (facultyId: string, adminToken: string) => {
      await sendHostingMutation(
        `/api/admin/faculties/${encodeURIComponent(facultyId)}`,
        'DELETE',
        adminToken
      );
    },
    [sendHostingMutation]
  );

  const saveDepartment = useCallback(
    async (input: DepartmentInput, adminToken: string) => {
      const name = input.name.trim().slice(0, 100);
      const subtitle = input.subtitle.trim().slice(0, 160);
      const description = input.description.trim().slice(0, 1000);

      if (name.length < 2) throw new Error('Department name must be at least 2 characters.');
      if (subtitle.length < 2) throw new Error('Subtitle must be at least 2 characters.');
      if (description.length < 5) throw new Error('Description must be at least 5 characters.');

      await sendHostingMutation('/api/admin/departments', 'POST', adminToken, {
        ...input,
        name,
        subtitle,
        description,
      });
    },
    [sendHostingMutation]
  );

  const deleteDepartment = useCallback(
    async (departmentId: string, adminToken: string) => {
      await sendHostingMutation(
        `/api/admin/departments/${encodeURIComponent(departmentId)}`,
        'DELETE',
        adminToken
      );
    },
    [sendHostingMutation]
  );

  const saveAcademicSettings = useCallback(
    async (input: AcademicSettingsRecord, adminToken: string) => {
      if (input.institutionId.trim().length < 2) throw new Error('Institution ID is required.');
      if (input.trustName.trim().length < 2) throw new Error('Trust name is required.');
      if (input.affiliation.trim().length < 2) throw new Error('Affiliation details are required.');
      if (input.academicSession.trim().length < 2) throw new Error('Academic session is required.');
      if (!isSafeAssetUrl(input.masterStaffPdfUrl)) {
        throw new Error('Master Staff PDF URL must start with "/" or "https://".');
      }

      await sendHostingMutation('/api/admin/academic-settings', 'PUT', adminToken, input);
    },
    [sendHostingMutation]
  );

  const saveAcademicDocument = useCallback(
    async (input: AcademicDocumentInput, adminToken: string) => {
      if (input.title.trim().length < 2) {
        throw new Error('Document title must be at least 2 characters.');
      }
      if (!ALLOWED_DOC_CATEGORIES.includes(input.category)) {
        throw new Error('Select a valid document category.');
      }
      if (!isSafeAssetUrl(input.documentUrl)) {
        throw new Error('Document URL must start with "/" or "https://".');
      }
      if (input.publishedDate.trim().length < 4) {
        throw new Error('Published date or session is required.');
      }

      await sendHostingMutation('/api/admin/academic-documents', 'POST', adminToken, input);
    },
    [sendHostingMutation]
  );

  const deleteAcademicDocument = useCallback(
    async (documentId: string, adminToken: string) => {
      await sendHostingMutation(
        `/api/admin/academic-documents/${encodeURIComponent(documentId)}`,
        'DELETE',
        adminToken
      );
    },
    [sendHostingMutation]
  );

  return (
    <CollegeDataContext.Provider
      value={{
        faculties,
        departments,
        academicSettings,
        academicDocuments,
        loading,
        lastUpdatedAt,
        firebaseUser,
        authReady,
        firebaseAdmins,
        adminsLoading,
        refreshData,
        refreshFirebaseAdmins,
        signInFirebaseAdmin,
        signOutFirebaseAdmin,
        addFirebaseAdmin,
        removeFirebaseAdmin,
        saveFaculty,
        deleteFaculty,
        saveDepartment,
        deleteDepartment,
        saveAcademicSettings,
        saveAcademicDocument,
        deleteAcademicDocument,
      }}
    >
      {children}
    </CollegeDataContext.Provider>
  );
}

export function useCollegeData() {
  const ctx = useContext(CollegeDataContext);
  if (!ctx) {
    throw new Error('useCollegeData must be used inside CollegeDataProvider');
  }
  return ctx;
}
