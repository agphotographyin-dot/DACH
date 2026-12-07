import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { useCollegeData } from '../context/CollegeDataContext';
import { FacultyMember } from '../data/collegeData';
import { isSafeAssetUrl } from '../lib/firebase';

interface FacultyModalProps {
  faculty: FacultyMember | null;
  onClose: () => void;
}

export function FacultyModal({ faculty, onClose }: FacultyModalProps) {
  const { academicSettings } = useCollegeData();
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  useEffect(() => {
    setShowPdfPreview(false);
  }, [faculty?.id]);

  useEffect(() => {
    if (!faculty) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [faculty, onClose]);

  if (!faculty) return null;

  const safePdfUrl = isSafeAssetUrl(faculty.pdfUrl) ? faculty.pdfUrl : '';
  const safeHtmlUrl =
    faculty.htmlProfileUrl && isSafeAssetUrl(faculty.htmlProfileUrl)
      ? faculty.htmlProfileUrl
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#141A15]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faculty-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FBF9F5] border border-[#DFD8CA] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E5DFD5]">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B736C]">
            Faculty Academic Dossier · {academicSettings.institutionId}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#525B54] hover:text-[#1C241E] hover:bg-[#F3EEE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D9432]"
            aria-label="Close faculty profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="w-32 h-40 sm:w-36 sm:h-44 rounded-lg overflow-hidden bg-[#EBE4D8] border border-[#DFD8CA] shrink-0">
              <img
                src={faculty.photo}
                alt={faculty.name}
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <h2
                  id="faculty-modal-title"
                  className="text-3xl font-semibold text-[#1C241E] leading-tight"
                >
                  {faculty.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#7D9432]">{faculty.designation}</p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-3 border-t border-[#E5DFD5] text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">Department</dt>
                  <dd className="mt-0.5 font-medium text-[#1C241E]">{faculty.department}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                    Qualification
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#1C241E]">{faculty.qualification}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">Experience</dt>
                  <dd className="mt-0.5 font-medium text-[#1C241E] tabular-nums">
                    {faculty.experience}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">Institution</dt>
                  <dd className="mt-0.5 font-medium text-[#1C241E]">
                    Dalia Ayurved College &amp; Hospital
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* NCISM Document Controls */}
          {safePdfUrl && (
            <div className="pt-5 border-t border-[#E5DFD5] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-sans text-sm font-semibold text-[#1C241E]">
                    Official Verification Document
                  </h3>
                  <p className="text-xs text-[#6B736C] mt-0.5">
                    {faculty.pdfLabel} · National Commission for Indian System of Medicine (NCISM)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C241E] bg-[#F3EEE6] hover:bg-[#EBE4D8] border border-[#DDD5C7] rounded-md transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
                    <span>{showPdfPreview ? 'Hide Document Preview' : 'Preview PDF'}</span>
                  </button>

                  <a
                    href={safePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open PDF</span>
                  </a>

                  {safeHtmlUrl && (
                    <a
                      href={safeHtmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B5683] hover:text-[#133E60] border border-[#1B5683]/30 hover:border-[#1B5683] rounded-md transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Web Record</span>
                    </a>
                  )}
                </div>
              </div>

              {showPdfPreview && (
                <div className="rounded-lg overflow-hidden border border-[#DFD8CA] bg-white">
                  <iframe
                    src={safePdfUrl}
                    title={`${faculty.name} — ${faculty.pdfLabel}`}
                    className="w-full h-[460px]"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
