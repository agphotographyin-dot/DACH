import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { ASSETS, COLLEGE_INFO, PageId } from '../data/collegeData';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'courses', label: 'Courses' },
  { id: 'faculties', label: 'Faculties' },
  { id: 'academics', label: 'Academics' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E5DFD5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D9432] rounded-md py-1"
            aria-label="Dalia Ayurved College & Hospital — Home"
          >
            <img
              src={ASSETS.logoDach}
              alt="Dalia Ayurved College & Hospital"
              className="h-9 sm:h-10 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#3D4740]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D9432] rounded-sm ${
                    isActive
                      ? 'text-[#1C241E] font-semibold'
                      : 'text-[#525B54] hover:text-[#1C241E]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#7D9432]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={COLLEGE_INFO.campusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7D9432]"
            >
              <span>Dalia Campus</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#1C241E] hover:bg-[#F3EEE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D9432]"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5DFD5] bg-[#FBF9F5]">
          <nav
            aria-label="Mobile Navigation"
            className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors ${
                activePage === 'home'
                  ? 'bg-[#F3EEE6] text-[#1C241E] font-semibold'
                  : 'text-[#525B54] hover:bg-[#F3EEE6]/60'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-[#F3EEE6] text-[#1C241E] font-semibold'
                      : 'text-[#525B54] hover:bg-[#F3EEE6]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-3 mt-2 border-t border-[#E5DFD5]">
              <a
                href={COLLEGE_INFO.campusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors"
              >
                <span>Visit Dalia Campus Portal</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
