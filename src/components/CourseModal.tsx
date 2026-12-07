import { useEffect } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { CourseProgram, PageId } from '../data/collegeData';

interface CourseModalProps {
  course: CourseProgram | null;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
}

export function CourseModal({ course, onClose, onNavigate }: CourseModalProps) {
  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [course, onClose]);

  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#141A15]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FBF9F5] border border-[#DFD8CA] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E5DFD5]">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B736C]">
            {course.code} · {course.category}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#525B54] hover:text-[#1C241E] hover:bg-[#F3EEE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D9432]"
            aria-label="Close program details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-4 aspect-square rounded-lg overflow-hidden bg-[#F3EEE6] border border-[#E5DFD5]">
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="sm:col-span-8 space-y-3">
              <h2
                id="course-modal-title"
                className="text-3xl font-semibold text-[#1C241E] leading-tight"
              >
                {course.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#525B54]">{course.summary}</p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#E5DFD5] text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">Duration</dt>
              <dd className="mt-1 font-medium text-[#1C241E]">{course.duration}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">Eligibility</dt>
              <dd className="mt-1 font-medium text-[#1C241E]">{course.eligibility}</dd>
            </div>
          </dl>

          <div className="space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#525B54]">
              Academic &amp; Clinical Highlights
            </h3>
            <ul className="space-y-2.5">
              {course.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#3D4740]">
                  <Check
                    className="w-4 h-4 mt-0.5 text-[#7D9432] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#6B736C]">
              Departments:{' '}
              <span className="font-medium text-[#1C241E]">{course.departments.join(' · ')}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('faculties');
                }}
                className="px-4 py-2 text-xs font-semibold text-[#1C241E] border border-[#D8CFC0] hover:border-[#7D9432] rounded-md transition-colors whitespace-nowrap"
              >
                Meet Faculty
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('contact');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Admission Enquiry</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
