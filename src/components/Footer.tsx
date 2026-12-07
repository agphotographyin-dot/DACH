import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useCollegeData } from '../context/CollegeDataContext';
import { ASSETS, COLLEGE_INFO, PageId } from '../data/collegeData';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { academicSettings } = useCollegeData();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#F3EEE6] border-t border-[#E2DACD] text-[#2B332D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Institutional Identity & Contact */}
          <div className="lg:col-span-5 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D9432] rounded"
            >
              <img
                src={ASSETS.logoDach}
                alt="Dalia Ayurved College & Hospital"
                className="h-11 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </button>

            <p className="text-sm leading-relaxed text-[#525B54] max-w-md">
              Preserving and advancing the classical science of Ayurveda through rigorous academic
              instruction, hospital care, and rural community outreach in Gujarat.
            </p>

            <div className="space-y-2.5 text-sm text-[#3D4740]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-[#7D9432] shrink-0" aria-hidden="true" />
                <span>{COLLEGE_INFO.fullAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#7D9432] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${COLLEGE_INFO.phone.replace(/\s+/g, '')}`}
                  className="hover:text-[#1C241E] transition-colors tabular-nums"
                >
                  {COLLEGE_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#7D9432] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${COLLEGE_INFO.email}`}
                  className="hover:text-[#1C241E] transition-colors"
                >
                  {COLLEGE_INFO.email}
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#525B54]">
              Institution
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About & Chairman’s Message' },
                  { id: 'courses', label: 'Academic Programs' },
                  { id: 'faculties', label: 'Faculty Directory' },
                  { id: 'academics', label: 'Departments & NCISM Records' },
                  { id: 'contact', label: 'Contact & Campus Map' },
                ] as Array<{ id: PageId; label: string }>
              ).map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-[#3D4740] hover:text-[#7D9432] transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Parent Campus */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#525B54]">
              Dalia Campus
            </h3>
            <p className="text-sm leading-relaxed text-[#525B54]">
              Dalia Ayurved College &amp; Hospital is managed by{' '}
              <strong className="font-semibold text-[#1C241E]">
                {academicSettings.trustName}
              </strong>{' '}
              (NCISM Institution ID:{' '}
              <span className="tabular-nums font-medium text-[#1C241E]">
                {academicSettings.institutionId}
              </span>
              ).
            </p>
            <div className="pt-2">
              <p className="text-xs uppercase tracking-[0.14em] text-[#6B736C] mb-3">Part of</p>
              <a
                href={COLLEGE_INFO.campusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 p-3.5 bg-white border border-[#E2DACD] rounded-lg hover:border-[#7D9432] transition-colors group"
              >
                <img
                  src={ASSETS.logoDaliaCampus}
                  alt="Dalia Campus — Engineering, Nursing, Ayurved"
                  className="h-9 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
                <ArrowUpRight
                  className="w-4 h-4 text-[#6B736C] group-hover:text-[#7D9432] shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-[#DED6C8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B736C]">
          <p>
            © {new Date().getFullYear()} <strong className="text-[#1C241E]">Dalia Campus</strong> ·
            Dalia Ayurved College &amp; Hospital. All Rights Reserved.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-[#3D4740] hover:text-[#7D9432] font-medium transition-colors whitespace-nowrap"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
