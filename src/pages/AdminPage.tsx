import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  DepartmentInput,
  FacultyInput,
  useCollegeData,
} from '../context/CollegeDataContext';
import {
  AcademicDocumentCategory,
  AcademicSettingsRecord,
  ASSETS,
  DepartmentRecord,
  FacultyMember,
  PageId,
} from '../data/collegeData';
import { isSafeAssetUrl } from '../lib/firebase';

interface AdminPageProps {
  onNavigate: (page: PageId) => void;
}

type AdminTab = 'faculties' | 'departments' | 'academics' | 'admins';

const DOCUMENT_CATEGORIES: AcademicDocumentCategory[] = [
  'NCISM Disclosure',
  'Academic Calendar',
  'Curriculum',
  'Hospital & Clinical',
  'Admissions',
  'Circular',
];

const EMPTY_FACULTY_FORM: FacultyInput = {
  name: '',
  designation: '',
  department: 'Dravyaguna',
  qualification: 'MD (Ayu)',
  experience: '',
  experienceYears: 0,
  photo: '/assets/aistudio/nirajkumar_0db40f90.jpg',
  pdfUrl: ASSETS.masterStaffPdf,
  pdfLabel: 'NCISM Faculty Registration PDF',
  htmlProfileUrl: '',
  ncismVerified: true,
  displayOrder: 1,
};

const EMPTY_DEPT_FORM: DepartmentInput = {
  name: '',
  subtitle: '',
  description: '',
  displayOrder: 1,
};

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    faculties,
    departments,
    academicSettings,
    academicDocuments,
    firebaseUser,
    firebaseAdmins,
    adminsLoading,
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
  } = useCollegeData();

  // Server-verified session token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [gateMode, setGateMode] = useState<'loading' | 'login' | 'setup'>('loading');
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Admin workspace state
  const [activeTab, setActiveTab] = useState<AdminTab>('faculties');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  // Faculty editor state
  const [facultySearch, setFacultySearch] = useState('');
  const [showFacultyModal, setShowFacultyModal] = useState(false);
  const [facultyForm, setFacultyForm] = useState<FacultyInput>(EMPTY_FACULTY_FORM);
  const [uploadingField, setUploadingField] = useState<
    'portrait' | 'pdf' | 'masterPdf' | 'academicDoc' | null
  >(null);
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const portraitInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const masterPdfInputRef = useRef<HTMLInputElement | null>(null);
  const academicDocInputRef = useRef<HTMLInputElement | null>(null);

  // Department editor state
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [deptForm, setDeptForm] = useState<DepartmentInput>(EMPTY_DEPT_FORM);

  // Academic settings form state
  const [settingsForm, setSettingsForm] = useState<AcademicSettingsRecord>(academicSettings);

  // Academic document form state
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<AcademicDocumentCategory>('NCISM Disclosure');
  const [docUrl, setDocUrl] = useState(ASSETS.masterStaffPdf);
  const [docDate, setDocDate] = useState('2026–27');
  const [docNotes, setDocNotes] = useState('');

  // Firebase Admin management form state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  // Confirm deletion state
  const [pendingDelete, setPendingDelete] = useState<{
    kind: 'faculty' | 'department' | 'document' | 'admin';
    id: string;
    label: string;
  } | null>(null);

  useEffect(() => {
    setSettingsForm(academicSettings);
  }, [academicSettings]);

  useEffect(() => {
    let active = true;
    async function fetchGateStatus() {
      try {
        const res = await fetch('/api/admin/status');
        if (!res.ok) throw new Error('Status unavailable');
        const data = (await res.json()) as { configured: boolean; mode: string };
        if (active) {
          setGateMode(data.configured ? 'login' : 'setup');
        }
      } catch {
        if (active) setGateMode('login');
      }
    }
    void fetchGateStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (adminToken && firebaseUser && activeTab === 'admins') {
      void refreshFirebaseAdmins().catch(() => {
        // Handled cleanly inside Admins tab action feedback if permission denied
      });
    }
  }, [adminToken, firebaseUser, activeTab, refreshFirebaseAdmins]);

  const filteredFaculties = useMemo(() => {
    const q = facultySearch.trim().toLowerCase();
    if (!q) return faculties;
    return faculties.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q)
    );
  }, [faculties, facultySearch]);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
  };

  const formatActionError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed.error) {
        if (parsed.error.toLowerCase().includes('permission')) {
          return 'Firestore write denied. Sign in with the authorized Google admin account to update live records.';
        }
        return parsed.error;
      }
    } catch {
      // Plain error string
    }
    return raw;
  };

  const handleGateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);

    try {
      if (gateMode === 'setup') {
        if (loginPassword !== confirmPassword) {
          setAuthError('Passwords do not match.');
          setAuthBusy(false);
          return;
        }
        const res = await fetch('/api/admin/bootstrap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminId: loginId, password: loginPassword }),
        });
        const data = (await res.json()) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setAuthError(data.error || 'Unable to initialize credentials.');
          return;
        }
        setAdminToken(data.token);
        setLoginPassword('');
        setConfirmPassword('');
      } else {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminId: loginId, password: loginPassword }),
        });
        const data = (await res.json()) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setAuthError(data.error || 'Invalid credentials.');
          return;
        }
        setAdminToken(data.token);
        setLoginPassword('');
      }
    } catch {
      setAuthError('Authentication request failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogout = async () => {
    const token = adminToken;
    setAdminToken(null);
    setLoginId('');
    setLoginPassword('');
    setStatusMessage(null);
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
  };

  const handleConnectGoogle = async () => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const user = await signInFirebaseAdmin();
      showFeedback('success', `Connected Firebase admin account: ${user.email || user.uid}`);
      try {
        await refreshFirebaseAdmins();
      } catch {
        // Non-admin Google accounts will see permission guidance when viewing the Admins list
      }
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddFirebaseAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await addFirebaseAdmin({
        uid: newAdminUid,
        email: newAdminEmail,
        displayName: newAdminName,
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      showFeedback('success', 'Administrator added to Firebase.');
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleDownloadPleskZip = async () => {
    if (!adminToken) {
      showFeedback('error', 'Admin session required to download the Plesk deployment package.');
      return;
    }
    setDownloadingZip(true);
    setStatusMessage(null);
    try {
      const response = await fetch('/api/admin/plesk-package', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      if (!response.ok) {
        let errorMessage = 'Failed to download Plesk deployment ZIP.';
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload?.error) errorMessage = payload.error;
        } catch {
          // Non-JSON error response
        }
        throw new Error(errorMessage);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'dalia-ayurved-plesk-deploy.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showFeedback(
        'success',
        'Downloaded dalia-ayurved-plesk-deploy.zip — upload and extract directly inside your Plesk Application Root (e.g. /DAC-H.daliacampus.in or /httpdocs).'
      );
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setDownloadingZip(false);
    }
  };

  const openAddFaculty = () => {
    setUploadFeedback(null);
    setFacultyForm({
      ...EMPTY_FACULTY_FORM,
      department: departments[0]?.name || 'Dravyaguna',
      displayOrder: faculties.length + 1,
    });
    setShowFacultyModal(true);
  };

  const openEditFaculty = (member: FacultyMember) => {
    setUploadFeedback(null);
    setFacultyForm({
      id: member.id,
      name: member.name,
      designation: member.designation,
      department: member.department,
      qualification: member.qualification,
      experience: member.experience,
      experienceYears: member.experienceYears,
      photo: member.photo,
      pdfUrl: member.pdfUrl,
      pdfLabel: member.pdfLabel,
      htmlProfileUrl: member.htmlProfileUrl || '',
      ncismVerified: member.ncismVerified,
      displayOrder: member.displayOrder ?? 1,
    });
    setShowFacultyModal(true);
  };

  const handleFacultyFileUpload = async (
    kind: 'portrait' | 'pdf',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadFeedback(null);

    if (!adminToken) {
      setUploadFeedback({
        type: 'error',
        text: 'Admin session is missing. Please sign in again to upload files.',
      });
      return;
    }

    if (kind === 'portrait') {
      const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedImageTypes.includes(file.type)) {
        setUploadFeedback({
          type: 'error',
          text: 'Please choose a JPG, PNG, or WebP portrait image.',
        });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadFeedback({
          type: 'error',
          text: 'Portrait image must be 5 MB or smaller.',
        });
        return;
      }
    } else {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        setUploadFeedback({
          type: 'error',
          text: 'Please choose a PDF file.',
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setUploadFeedback({
          type: 'error',
          text: 'PDF document must be 10 MB or smaller.',
        });
        return;
      }
    }

    setUploadingField(kind);
    try {
      const res = await fetch(`/api/admin/upload?kind=${kind}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': file.type || 'application/octet-stream',
        },
        body: file,
      });

      let data: { ok?: boolean; url?: string; error?: string } = {};
      try {
        data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      } catch {
        data = {};
      }
      if (!res.ok || !data.url) {
        setUploadFeedback({
          type: 'error',
          text:
            data.error ||
            (res.status === 413
              ? 'File is too large for upload.'
              : 'Upload failed. Please try again.'),
        });
        return;
      }

      if (kind === 'portrait') {
        setFacultyForm((prev) => ({ ...prev, photo: data.url! }));
        setUploadFeedback({
          type: 'success',
          text: `Portrait uploaded (${file.name}). Click Save Faculty to publish.`,
        });
      } else {
        setFacultyForm((prev) => ({
          ...prev,
          pdfUrl: data.url!,
          pdfLabel: prev.pdfLabel.trim() || 'NCISM Faculty Registration PDF',
        }));
        setUploadFeedback({
          type: 'success',
          text: `PDF uploaded (${file.name}). Click Save Faculty to publish.`,
        });
      }
    } catch {
      setUploadFeedback({
        type: 'error',
        text: 'Upload request failed. Please check your connection and retry.',
      });
    } finally {
      setUploadingField(null);
    }
  };

  const handleAcademicPdfUpload = async (
    target: 'masterPdf' | 'academicDoc',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusMessage(null);

    if (!adminToken) {
      showFeedback('error', 'Admin session is missing. Please sign in again to upload files.');
      return;
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      showFeedback('error', 'Please choose a valid PDF file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showFeedback('error', 'PDF document must be 10 MB or smaller.');
      return;
    }

    setUploadingField(target);
    try {
      const res = await fetch('/api/admin/upload?kind=pdf', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': file.type || 'application/pdf',
        },
        body: file,
      });

      let data: { ok?: boolean; url?: string; error?: string } = {};
      try {
        data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      } catch {
        data = {};
      }

      if (!res.ok || !data.url) {
        showFeedback(
          'error',
          data.error ||
            (res.status === 413
              ? 'PDF document exceeds the 10 MB limit.'
              : 'PDF upload failed. Please try again.')
        );
        return;
      }

      if (target === 'masterPdf') {
        setSettingsForm((prev) => ({ ...prev, masterStaffPdfUrl: data.url! }));
        showFeedback(
          'success',
          `Master Teaching Staff PDF uploaded (${file.name}). Click Save Academic Details to publish.`
        );
      } else {
        setDocUrl(data.url);
        setDocTitle((prev) => {
          if (prev.trim().length > 0) return prev;
          return file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 160);
        });
        showFeedback(
          'success',
          `Document PDF uploaded (${file.name}). Click Add Document to publish.`
        );
      }
    } catch {
      showFeedback('error', 'Upload request failed. Please check your connection and retry.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveFaculty = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveFaculty(facultyForm, adminToken);
      setShowFacultyModal(false);
      showFeedback(
        'success',
        facultyForm.id ? `Updated ${facultyForm.name}.` : `Added ${facultyForm.name}.`
      );
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  const openAddDepartment = () => {
    setDeptForm({
      ...EMPTY_DEPT_FORM,
      displayOrder: departments.length + 1,
    });
    setShowDeptModal(true);
  };

  const openEditDepartment = (dept: DepartmentRecord) => {
    setDeptForm({
      id: dept.id,
      name: dept.name,
      subtitle: dept.subtitle,
      description: dept.description,
      displayOrder: dept.displayOrder ?? 1,
    });
    setShowDeptModal(true);
  };

  const handleSaveDepartment = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveDepartment(deptForm, adminToken);
      setShowDeptModal(false);
      showFeedback(
        'success',
        deptForm.id ? `Updated ${deptForm.name} department.` : `Added ${deptForm.name} department.`
      );
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveAcademicSettings(settingsForm, adminToken);
      showFeedback('success', 'Institutional academic details saved on hosting.');
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddDocument = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveAcademicDocument(
        {
          title: docTitle,
          category: docCategory,
          documentUrl: docUrl,
          publishedDate: docDate,
          notes: docNotes,
        },
        adminToken
      );
      setDocTitle('');
      setDocNotes('');
      showFeedback('success', 'Official academic document saved on hosting.');
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setBusyAction(true);
    setStatusMessage(null);
    try {
      if (pendingDelete.kind === 'admin') {
        await removeFirebaseAdmin(pendingDelete.id);
        showFeedback('success', `Removed administrator "${pendingDelete.label}" from Firebase.`);
      } else {
        if (!adminToken) throw new Error('Admin session expired. Please sign in again.');
        if (pendingDelete.kind === 'faculty') {
          await deleteFaculty(pendingDelete.id, adminToken);
        } else if (pendingDelete.kind === 'department') {
          await deleteDepartment(pendingDelete.id, adminToken);
        } else {
          await deleteAcademicDocument(pendingDelete.id, adminToken);
        }
        showFeedback('success', `Removed "${pendingDelete.label}" from hosting storage.`);
      }
      setPendingDelete(null);
    } catch (err) {
      showFeedback('error', formatActionError(err));
    } finally {
      setBusyAction(false);
    }
  };

  // Gate View (Zero hints of login ID or password)
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#FBF9F5] flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#E2DACD] rounded-xl p-8 sm:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-lg bg-[#F3EEE6] border border-[#E2DACD] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[#1C241E]" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-serif font-semibold text-[#1C241E]">
              {gateMode === 'setup' ? 'Initialize Access' : 'Administration'}
            </h1>
            <p className="text-xs text-[#6B736C]">
              {gateMode === 'setup'
                ? 'Set administrative credentials for this workspace session.'
                : 'Authorized personnel only.'}
            </p>
          </div>

          {gateMode === 'loading' ? (
            <div className="py-8 text-center text-sm text-[#6B736C]">Verifying...</div>
          ) : (
            <form onSubmit={handleGateSubmit} className="space-y-4" autoComplete="off">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-id"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                >
                  Login ID
                </label>
                <input
                  id="admin-id"
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
                />
              </div>

              {gateMode === 'setup' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#B42318]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1C241E] hover:bg-[#2F3A32] disabled:opacity-60 rounded-md transition-colors"
              >
                {authBusy
                  ? 'Signing in...'
                  : gateMode === 'setup'
                    ? 'Save & Enter'
                    : 'Sign In'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#EFEAE0] text-center">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B736C] hover:text-[#1C241E] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Console
  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C241E]">
      {/* Console Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={ASSETS.logoDach}
              alt="DAC&H"
              className="h-8 w-auto object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="text-[#D4CBB9]" aria-hidden="true">
              /
            </span>
            <h1 className="font-sans text-sm font-semibold text-[#1C241E] truncate">
              Faculties &amp; Academics Console
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {firebaseUser ? (
              <div className="hidden md:flex items-center gap-2 text-xs text-[#525B54]">
                <ShieldCheck className="w-4 h-4 text-[#7D9432]" aria-hidden="true" />
                <span className="truncate max-w-[180px]">{firebaseUser.email}</span>
                <button
                  type="button"
                  onClick={() => void signOutFirebaseAdmin()}
                  className="text-[#6B736C] hover:text-[#1C241E] underline ml-1"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={busyAction}
                onClick={handleConnectGoogle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1B5683] hover:bg-[#133E60] rounded-md transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Connect Firebase Admin</span>
              </button>
            )}

            <button
              type="button"
              disabled={downloadingZip}
              onClick={() => void handleDownloadPleskZip()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C241E] bg-[#F3EEE6] hover:bg-[#EBE4D8] border border-[#D4CBB9] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
              <span>{downloadingZip ? 'Preparing ZIP...' : 'Download Plesk ZIP'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('faculties')}
              className="px-3.5 py-2 text-xs font-medium text-[#3D4740] border border-[#DFD8CA] hover:border-[#7D9432] rounded-md transition-colors whitespace-nowrap"
            >
              View Site
            </button>

            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#525B54] hover:text-[#B42318] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Feedback Banner */}
        {statusMessage && (
          <div
            role="status"
            className={`px-4 py-3 rounded-lg border text-sm flex items-center justify-between gap-4 ${
              statusMessage.type === 'success'
                ? 'bg-[#F4F8EC] border-[#C9D9A3] text-[#354612]'
                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {statusMessage.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss notification"
              className="p-1 opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5DFD5] pb-4">
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EEE6] border border-[#E5DFD5] rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'faculties'}
              onClick={() => setActiveTab('faculties')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'faculties'
                  ? 'bg-white text-[#1C241E] font-semibold shadow-xs'
                  : 'text-[#525B54] hover:text-[#1C241E]'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">Faculties ({faculties.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'departments'}
              onClick={() => setActiveTab('departments')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'departments'
                  ? 'bg-white text-[#1C241E] font-semibold shadow-xs'
                  : 'text-[#525B54] hover:text-[#1C241E]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">Departments ({departments.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'academics'}
              onClick={() => setActiveTab('academics')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'academics'
                  ? 'bg-white text-[#1C241E] font-semibold shadow-xs'
                  : 'text-[#525B54] hover:text-[#1C241E]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Academics &amp; Documents</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'admins'}
              onClick={() => setActiveTab('admins')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'admins'
                  ? 'bg-white text-[#1C241E] font-semibold shadow-xs'
                  : 'text-[#525B54] hover:text-[#1C241E]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admins (Firebase)</span>
            </button>
          </div>

          <p className="text-xs text-[#6B736C] inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
            <span>
              Content Storage: <strong className="text-[#1C241E]">Hosting Server</strong> · Admin
              Directory: <strong className="text-[#1C241E]">Firebase</strong>
            </span>
          </p>
        </div>

        {/* TAB 1: FACULTIES */}
        {activeTab === 'faculties' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search
                  className="w-4 h-4 text-[#6B736C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={facultySearch}
                  onChange={(e) => setFacultySearch(e.target.value)}
                  placeholder="Filter faculty by name, role, department..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DFD8CA] rounded-md text-[#1C241E] focus:outline-none focus:border-[#7D9432]"
                />
              </div>

              <button
                type="button"
                onClick={openAddFaculty}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Faculty Member</span>
              </button>
            </div>

            <div className="bg-white border border-[#E5DFD5] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E5DFD5] bg-[#FBF9F5] text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                      <th className="py-3.5 px-5 font-semibold">Faculty</th>
                      <th className="py-3.5 px-5 font-semibold">Designation</th>
                      <th className="py-3.5 px-5 font-semibold">Department</th>
                      <th className="py-3.5 px-5 font-semibold">Qualification</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Experience</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE0]">
                    {filteredFaculties.map((member) => (
                      <tr key={member.id} className="hover:bg-[#FBF9F5]/80 transition-colors">
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <img
                              src={member.photo}
                              alt={member.name}
                              className="w-9 h-9 rounded-full object-cover object-top border border-[#E2DACD] bg-[#EBE4D8] shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <span className="font-medium text-[#1C241E]">{member.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-[#525B54] whitespace-nowrap">
                          {member.designation}
                        </td>
                        <td className="py-3.5 px-5 text-[#525B54] whitespace-nowrap">
                          {member.department}
                        </td>
                        <td className="py-3.5 px-5 text-[#525B54] whitespace-nowrap">
                          {member.qualification}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[#1C241E] tabular-nums whitespace-nowrap">
                          {member.experience}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditFaculty(member)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B5683] hover:bg-[#F3EEE6] rounded transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  kind: 'faculty',
                                  id: member.id,
                                  label: member.name,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2] rounded transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: DEPARTMENTS */}
        {activeTab === 'departments' && (
          <section className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                  Academic Departments
                </h2>
                <p className="text-xs text-[#6B736C] mt-0.5">
                  Departments appear on both the Faculties filter bar and the Academics page.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddDepartment}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Department</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {departments.map((dept) => {
                const count = faculties.filter((f) => f.department === dept.name).length;
                return (
                  <div
                    key={dept.id}
                    className="p-6 bg-white border border-[#E5DFD5] rounded-xl flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#6B736C] tabular-nums">
                        {count} Assigned {count === 1 ? 'Faculty Member' : 'Faculty Members'}
                      </p>
                      <h3 className="text-2xl font-semibold text-[#1C241E]">{dept.name}</h3>
                      <p className="text-xs font-medium text-[#5F7322]">{dept.subtitle}</p>
                      <p className="text-sm text-[#525B54] leading-relaxed">{dept.description}</p>
                    </div>
                    <div className="pt-4 border-t border-[#EFEAE0] flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditDepartment(dept)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#1B5683] hover:bg-[#F3EEE6] rounded transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            kind: 'department',
                            id: dept.id,
                            label: dept.name,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2] rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: ACADEMICS & DOCUMENTS */}
        {activeTab === 'academics' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Institutional Academic Metadata */}
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-6 p-6 sm:p-8 bg-white border border-[#E5DFD5] rounded-xl space-y-5"
            >
              <div className="space-y-1">
                <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                  Institutional &amp; Academic Details
                </h2>
                <p className="text-xs text-[#6B736C]">
                  Published across the Academics disclosure page and institutional summary strips.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    NCISM Institution ID
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={settingsForm.institutionId}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, institutionId: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Academic Session
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={settingsForm.academicSession}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, academicSession: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">
                  Managing Trust Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={settingsForm.trustName}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, trustName: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">
                  Commission / University Affiliation
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={settingsForm.affiliation}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, affiliation: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Program / Intake Summary
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={settingsForm.intakeCapacity}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, intakeCapacity: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Hospital / Clinical Facility
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={settingsForm.hospitalBeds}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, hospitalBeds: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                  />
                </div>
              </div>

              <div className="p-4 bg-[#FBF9F5] border border-[#E5DFD5] rounded-lg space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#1C241E]">
                      Master Teaching Staff PDF
                    </p>
                    <p className="text-[11px] text-[#6B736C]">
                      Upload a PDF file (max 10 MB) or enter an existing PDF URL.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isSafeAssetUrl(settingsForm.masterStaffPdfUrl) && (
                      <a
                        href={settingsForm.masterStaffPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B5683] hover:text-[#7D9432] bg-white border border-[#DFD8CA] rounded-md transition-colors whitespace-nowrap"
                      >
                        <span>View PDF</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                    <input
                      ref={masterPdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => void handleAcademicPdfUpload('masterPdf', e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingField !== null}
                      onClick={() => masterPdfInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C241E] bg-white hover:bg-[#F3EEE6] border border-[#D4CBB9] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
                      <span>
                        {uploadingField === 'masterPdf' ? 'Uploading...' : 'Upload PDF'}
                      </span>
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  required
                  maxLength={500}
                  value={settingsForm.masterStaffPdfUrl}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, masterStaffPdfUrl: e.target.value }))
                  }
                  placeholder="/uploads/faculty/... or /assets/..."
                  aria-label="Master Teaching Staff PDF URL"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#DFD8CA] rounded-md text-[#1C241E]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">
                  Public Academic Notice / Circular Banner (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={600}
                  value={settingsForm.academicNotice}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, academicNotice: e.target.value }))
                  }
                  placeholder="Leave blank to hide notice banner on the Academics page..."
                  className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                />
              </div>

              <button
                type="submit"
                disabled={busyAction || uploadingField === 'masterPdf'}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] disabled:opacity-60 rounded-md transition-colors"
              >
                {busyAction
                  ? 'Saving...'
                  : uploadingField === 'masterPdf'
                    ? 'Uploading PDF...'
                    : 'Save Academic Details'}
              </button>
            </form>

            {/* Official Academic Documents Manager */}
            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={handleAddDocument}
                className="p-6 sm:p-8 bg-white border border-[#E5DFD5] rounded-xl space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                    Add Statutory / Academic Document
                  </h2>
                  <p className="text-xs text-[#6B736C]">
                    Publish NCISM disclosures, academic calendars, syllabi, or official circulars.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Document Title
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g., B.A.M.S. Academic Calendar 2026-27"
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#525B54]">Category</label>
                    <select
                      value={docCategory}
                      onChange={(e) =>
                        setDocCategory(e.target.value as AcademicDocumentCategory)
                      }
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                    >
                      {DOCUMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#525B54]">
                      Published / Session
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={docDate}
                      onChange={(e) => setDocDate(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                    />
                  </div>
                </div>

                <div className="p-4 bg-[#FBF9F5] border border-[#E5DFD5] rounded-lg space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1C241E]">Document (PDF)</p>
                      <p className="text-[11px] text-[#6B736C]">
                        Upload a PDF document (max 10 MB) or enter a relative/HTTPS URL.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isSafeAssetUrl(docUrl) && (
                        <a
                          href={docUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B5683] hover:text-[#7D9432] bg-white border border-[#DFD8CA] rounded-md transition-colors whitespace-nowrap"
                        >
                          <span>View PDF</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                      <input
                        ref={academicDocInputRef}
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(e) => void handleAcademicPdfUpload('academicDoc', e)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingField !== null}
                        onClick={() => academicDocInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C241E] bg-white hover:bg-[#F3EEE6] border border-[#D4CBB9] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
                        <span>
                          {uploadingField === 'academicDoc' ? 'Uploading...' : 'Upload PDF'}
                        </span>
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    placeholder="/uploads/faculty/... or https://..."
                    aria-label="Document URL"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#DFD8CA] rounded-md text-[#1C241E]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Short Notes (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={400}
                    value={docNotes}
                    onChange={(e) => setDocNotes(e.target.value)}
                    placeholder="Brief description for students and inspectors"
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busyAction || uploadingField === 'academicDoc'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] disabled:opacity-60 rounded-md transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {uploadingField === 'academicDoc' ? 'Uploading PDF...' : 'Add Document'}
                  </span>
                </button>
              </form>

              <div className="p-6 bg-white border border-[#E5DFD5] rounded-xl space-y-4">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#525B54]">
                  Published Documents ({academicDocuments.length})
                </h3>
                <ul className="divide-y divide-[#EFEAE0]">
                  {academicDocuments.map((item) => (
                    <li
                      key={item.id}
                      className="py-3.5 flex items-start justify-between gap-4 text-sm"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="font-medium text-[#1C241E]">{item.title}</p>
                        <p className="text-xs text-[#6B736C]">
                          {item.category} · {item.publishedDate}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            kind: 'document',
                            id: item.id,
                            label: item.title,
                          })
                        }
                        className="text-xs font-medium text-[#B42318] hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: FIREBASE ADMIN MANAGEMENT */}
        {activeTab === 'admins' && (
          <section className="space-y-6">
            <div className="p-6 sm:p-8 bg-white border border-[#E5DFD5] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                  Firebase Administrator Management
                </h2>
                <p className="text-xs text-[#525B54] leading-relaxed max-w-2xl">
                  Firebase is dedicated exclusively to administrator authentication and access
                  records. All faculties, departments, academic details, portraits, and PDFs remain
                  stored directly on your hosting server.
                </p>
                {firebaseUser && (
                  <p className="text-xs text-[#5F7322] pt-1">
                    Signed in as <strong className="font-semibold">{firebaseUser.email}</strong> ·
                    UID: <code className="font-mono text-[#1C241E]">{firebaseUser.uid}</code>
                  </p>
                )}
              </div>

              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => void signOutFirebaseAdmin()}
                  className="px-4 py-2.5 text-xs font-semibold text-[#525B54] hover:text-[#B42318] border border-[#DFD8CA] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Disconnect Firebase Account
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleConnectGoogle}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5683] hover:bg-[#133E60] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Connect Firebase Admin</span>
                </button>
              )}
            </div>

            {firebaseUser && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleAddFirebaseAdmin}
                  className="lg:col-span-5 p-6 sm:p-8 bg-white border border-[#E5DFD5] rounded-xl space-y-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-xl font-serif font-semibold text-[#1C241E]">
                      Authorize Admin Account
                    </h3>
                    <p className="text-xs text-[#6B736C]">
                      Register an administrator UID and Google email in Firebase.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#525B54]">
                      Firebase User UID
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={128}
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      placeholder="Paste user Firebase UID"
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#525B54]">
                      Admin Google Email
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={200}
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="e.g., registrar@dac.edu.in"
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#525B54]">
                      Name / Designation (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="e.g., Academic Coordinator"
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] disabled:opacity-60 rounded-md transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{busyAction ? 'Saving...' : 'Add Admin in Firebase'}</span>
                  </button>
                </form>

                <div className="lg:col-span-7 p-6 sm:p-8 bg-white border border-[#E5DFD5] rounded-xl space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#525B54]">
                      Registered Firebase Admins ({firebaseAdmins.length})
                    </h3>
                    <button
                      type="button"
                      disabled={adminsLoading}
                      onClick={() => void refreshFirebaseAdmins()}
                      className="text-xs font-semibold text-[#1B5683] hover:text-[#7D9432]"
                    >
                      {adminsLoading ? 'Refreshing...' : 'Refresh'}
                    </button>
                  </div>

                  {firebaseAdmins.length === 0 ? (
                    <p className="text-sm text-[#6B736C] py-6">
                      No additional administrators registered yet. The primary owner account remains
                      authorized by default.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#EFEAE0]">
                      {firebaseAdmins.map((admin) => {
                        const isSelf = firebaseUser.uid === admin.uid;
                        return (
                          <li
                            key={admin.uid}
                            className="py-3.5 flex items-start justify-between gap-4 text-sm"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <p className="font-medium text-[#1C241E]">
                                {admin.displayName || admin.email}
                              </p>
                              <p className="text-xs text-[#6B736C] break-all">
                                {admin.email} · UID: {admin.uid}
                              </p>
                            </div>
                            {isSelf ? (
                              <span className="text-xs text-[#6B736C] shrink-0">Current</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({
                                    kind: 'admin',
                                    id: admin.uid,
                                    label: admin.email,
                                  })
                                }
                                className="text-xs font-medium text-[#B42318] hover:underline shrink-0"
                              >
                                Revoke
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Add / Edit Faculty Modal */}
      {showFacultyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141A15]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowFacultyModal(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FBF9F5] border border-[#DFD8CA] rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 bg-[#FBF9F5] border-b border-[#E5DFD5]">
              <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                {facultyForm.id ? 'Edit Faculty Member' : 'Add Faculty Member'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFacultyModal(false)}
                className="p-1.5 text-[#525B54] hover:text-[#1C241E]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFaculty} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">Full Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={facultyForm.name}
                    onChange={(e) => setFacultyForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g., Dr. Asha K. Patel"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">Designation</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={facultyForm.designation}
                    onChange={(e) =>
                      setFacultyForm((f) => ({ ...f, designation: e.target.value }))
                    }
                    placeholder="e.g., Professor / Assistant Professor"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">Department</label>
                  <select
                    value={facultyForm.department}
                    onChange={(e) => setFacultyForm((f) => ({ ...f, department: e.target.value }))}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                    {!departments.some((d) => d.name === facultyForm.department) && (
                      <option value={facultyForm.department}>{facultyForm.department}</option>
                    )}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Qualification
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={facultyForm.qualification}
                    onChange={(e) =>
                      setFacultyForm((f) => ({ ...f, qualification: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Experience Label
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={facultyForm.experience}
                    onChange={(e) => setFacultyForm((f) => ({ ...f, experience: e.target.value }))}
                    placeholder="e.g., 12 Years"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Years (Numeric)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    step={0.5}
                    required
                    value={facultyForm.experienceYears}
                    onChange={(e) =>
                      setFacultyForm((f) => ({
                        ...f,
                        experienceYears: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#525B54]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    required
                    value={facultyForm.displayOrder}
                    onChange={(e) =>
                      setFacultyForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md tabular-nums"
                  />
                </div>
              </div>

              {uploadFeedback && (
                <div
                  role={uploadFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`px-3.5 py-2.5 rounded-md border text-xs font-medium flex items-center justify-between gap-2 ${
                    uploadFeedback.type === 'success'
                      ? 'bg-white border-[#7D9432]/50 text-[#3F4E16]'
                      : 'bg-white border-[#B42318]/40 text-[#B42318]'
                  }`}
                >
                  <span>{uploadFeedback.text}</span>
                  <button
                    type="button"
                    onClick={() => setUploadFeedback(null)}
                    className="text-current opacity-70 hover:opacity-100"
                    aria-label="Dismiss upload message"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Portrait Image Upload + URL */}
              <div className="p-4 bg-white border border-[#E5DFD5] rounded-lg space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-16 h-20 rounded-md overflow-hidden bg-[#EBE4D8] border border-[#DFD8CA] shrink-0 flex items-center justify-center">
                    {isSafeAssetUrl(facultyForm.photo) ? (
                      <img
                        src={facultyForm.photo}
                        alt={facultyForm.name || 'Faculty portrait preview'}
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-[#8A928B]" aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#1C241E]">Portrait Image</p>
                        <p className="text-[11px] text-[#6B736C]">
                          Upload a JPG, PNG, or WebP photo (max 5 MB) or paste an image URL below.
                        </p>
                      </div>
                      <input
                        ref={portraitInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleFacultyFileUpload('portrait', e)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingField !== null}
                        onClick={() => portraitInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C241E] bg-[#F3EEE6] hover:bg-[#EBE4D8] border border-[#D4CBB9] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
                        <span>
                          {uploadingField === 'portrait' ? 'Uploading...' : 'Upload Portrait'}
                        </span>
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={facultyForm.photo}
                      onChange={(e) => setFacultyForm((f) => ({ ...f, photo: e.target.value }))}
                      placeholder="/assets/... or https://..."
                      aria-label="Portrait Image URL"
                      className="w-full px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E]"
                    />
                  </div>
                </div>
              </div>

              {/* NCISM PDF Upload + URL & Label */}
              <div className="p-4 bg-white border border-[#E5DFD5] rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#1C241E]">
                      NCISM Faculty Document (PDF)
                    </p>
                    <p className="text-[11px] text-[#6B736C]">
                      Upload a PDF dossier (max 10 MB) or enter an existing PDF path/URL.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isSafeAssetUrl(facultyForm.pdfUrl) && (
                      <a
                        href={facultyForm.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B5683] hover:text-[#7D9432] border border-[#DFD8CA] rounded-md transition-colors whitespace-nowrap"
                      >
                        <span>View PDF</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => void handleFacultyFileUpload('pdf', e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingField !== null}
                      onClick={() => pdfInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C241E] bg-[#F3EEE6] hover:bg-[#EBE4D8] border border-[#D4CBB9] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
                      <span>{uploadingField === 'pdf' ? 'Uploading...' : 'Upload PDF'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-[#525B54]">
                      PDF URL
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={facultyForm.pdfUrl}
                      onChange={(e) => setFacultyForm((f) => ({ ...f, pdfUrl: e.target.value }))}
                      placeholder="/uploads/faculty/... or /assets/..."
                      className="w-full px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-[#525B54]">
                      Document Label
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={facultyForm.pdfLabel}
                      onChange={(e) => setFacultyForm((f) => ({ ...f, pdfLabel: e.target.value }))}
                      className="w-full px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E]"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#3D4740] pt-1">
                <input
                  type="checkbox"
                  checked={facultyForm.ncismVerified}
                  onChange={(e) =>
                    setFacultyForm((f) => ({ ...f, ncismVerified: e.target.checked }))
                  }
                  className="rounded border-[#DFD8CA] accent-[#7D9432]"
                />
                <span>NCISM Verified Faculty Registration</span>
              </label>

              <div className="pt-4 border-t border-[#E5DFD5] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowFacultyModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#525B54] border border-[#DFD8CA] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction || uploadingField !== null}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] disabled:opacity-60 rounded-md"
                >
                  {busyAction
                    ? 'Saving...'
                    : uploadingField !== null
                      ? 'Uploading file...'
                      : 'Save Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Department Modal */}
      {showDeptModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141A15]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowDeptModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#FBF9F5] border border-[#DFD8CA] rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DFD5]">
              <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                {deptForm.id ? 'Edit Department' : 'Add Department'}
              </h2>
              <button
                type="button"
                onClick={() => setShowDeptModal(false)}
                className="p-1.5 text-[#525B54] hover:text-[#1C241E]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDepartment} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={deptForm.name}
                  onChange={(e) => setDeptForm((d) => ({ ...d, name: e.target.value }))}
                  placeholder="e.g., Panchakarma"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">Subtitle</label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={deptForm.subtitle}
                  onChange={(e) => setDeptForm((d) => ({ ...d, subtitle: e.target.value }))}
                  placeholder="e.g., Therapeutic Purification & Clinical Care"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">Description</label>
                <textarea
                  rows={4}
                  required
                  maxLength={1000}
                  value={deptForm.description}
                  onChange={(e) => setDeptForm((d) => ({ ...d, description: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#525B54]">Display Order</label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  required
                  value={deptForm.displayOrder}
                  onChange={(e) =>
                    setDeptForm((d) => ({ ...d, displayOrder: Number(e.target.value) }))
                  }
                  className="w-28 px-3.5 py-2 text-sm bg-white border border-[#DFD8CA] rounded-md tabular-nums"
                />
              </div>

              <div className="pt-4 border-t border-[#E5DFD5] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeptModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#525B54] border border-[#DFD8CA] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] disabled:opacity-60 rounded-md"
                >
                  {busyAction ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141A15]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#E2DACD] rounded-xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-semibold text-[#1C241E]">
                Confirm Removal
              </h2>
              <p className="text-sm text-[#525B54] leading-relaxed">
                Are you sure you want to permanently remove{' '}
                <strong className="text-[#1C241E]">{pendingDelete.label}</strong> from{' '}
                {pendingDelete.kind === 'admin' ? 'Firebase admin access' : 'hosting storage'}?
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-[#525B54] border border-[#DFD8CA] rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#B42318] hover:bg-[#912018] disabled:opacity-60 rounded-md"
              >
                {busyAction ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
