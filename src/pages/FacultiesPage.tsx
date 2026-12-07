import { useMemo, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { useCollegeData } from '../context/CollegeDataContext';
import { FacultyMember, PageId } from '../data/collegeData';
import { isSafeAssetUrl } from '../lib/firebase';

interface FacultiesPageProps {
  onNavigate: (page: PageId) => void;
  onSelectFaculty: (faculty: FacultyMember) => void;
}

export function FacultiesPage({ onNavigate, onSelectFaculty }: FacultiesPageProps) {
  const { faculties, departments, academicSettings } = useCollegeData();
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filterTabs = useMemo(() => {
    const names = new Set<string>(departments.map((d) => d.name));
    faculties.forEach((f) => {
      if (f.department.trim()) names.add(f.department.trim());
    });
    return ['All', ...Array.from(names)];
  }, [departments, faculties]);

  const effectiveSelectedDept = filterTabs.includes(selectedDept) ? selectedDept : 'All';

  const filteredFaculty = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faculties.filter((member) => {
      const matchesDept =
        effectiveSelectedDept === 'All' || member.department === effectiveSelectedDept;
      const matchesQuery =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.qualification.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [faculties, effectiveSelectedDept, searchQuery]);

  const departmentSummaryList = useMemo(() => {
    const names = departments.map((d) => d.name);
    if (names.length === 0) return 'classical Ayurvedic disciplines';
    if (names.length === 1) return names[0];
    return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  }, [departments]);

  const safeMasterPdfUrl = isSafeAssetUrl(academicSettings.masterStaffPdfUrl)
    ? academicSettings.masterStaffPdfUrl
    : '';

  return (
    <div>
      {/* Editorial Page Header */}
      <section className="bg-[#F3EEE6] border-b border-[#E5DFD5] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-[#6B736C] mb-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#7D9432] transition-colors"
            >
              Home
            </button>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            <span className="text-[#1C241E] font-medium">Faculties</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Vaidyas, Scholars &amp; Clinicians
              </p>
              <h1 className="text-4xl sm:text-5xl font-semibold text-[#1C241E] leading-tight">
                Our Esteemed Faculties
              </h1>
              <p className="text-base leading-relaxed text-[#3D4740]">
                At Dalia Ayurved College and Hospital, we are proud to have a team of highly
                qualified, passionate, and experienced faculty members who are dedicated to
                preserving the ancient wisdom of Ayurveda while guiding students toward a bright
                future in holistic healthcare.
              </p>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#525B54]">
                Our faculty includes distinguished Vaidyas, scholars, clinicians, and researchers
                who bring a rich blend of classical Ayurvedic knowledge and modern scientific
                understanding. Covering disciplines such as{' '}
                <strong className="font-semibold text-[#1C241E]">{departmentSummaryList}</strong>,
                each department is led by experts deeply invested in shaping the next generation of
                Ayurvedic practitioners.
              </p>
            </div>

            <div className="lg:col-span-4 p-6 bg-white border border-[#E2DACD] rounded-xl space-y-4">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#5F7322]">
                We Provide Our Students With
              </h2>
              <ul className="space-y-2.5 text-sm text-[#3D4740] list-disc pl-4">
                <li>Interactive and personalized learning experiences</li>
                <li>Research opportunities and academic support</li>
                <li>A balanced education rooted in tradition and relevant to modern times</li>
              </ul>
              {safeMasterPdfUrl && (
                <div className="pt-3 border-t border-[#ECE6DC]">
                  <a
                    href={safeMasterPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1C241E] bg-[#F3EEE6] hover:bg-[#EBE4D8] border border-[#DDD5C7] rounded-md transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#7D9432]" aria-hidden="true" />
                    <span>Full Teaching Staff Details PDF</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Directory Grid */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Controls Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E5DFD5]">
            <div
              role="tablist"
              aria-label="Filter faculty by department"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F3EEE6] rounded-lg border border-[#E5DFD5]"
            >
              {filterTabs.map((dept) => {
                const isActive = effectiveSelectedDept === dept;
                const count =
                  dept === 'All'
                    ? faculties.length
                    : faculties.filter((m) => m.department === dept).length;
                return (
                  <button
                    key={dept}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedDept(dept)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      isActive
                        ? 'bg-white text-[#1C241E] font-semibold shadow-xs'
                        : 'text-[#525B54] hover:text-[#1C241E]'
                    }`}
                  >
                    {dept} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-[#6B736C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search faculty by name or role..."
                aria-label="Search faculty"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DFD8CA] rounded-md text-[#1C241E] placeholder:text-[#8A928B] focus:outline-none focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
              />
            </div>
          </div>

          {/* Faculty Cards */}
          {filteredFaculty.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E5DFD5] rounded-xl space-y-3">
              <p className="text-lg font-serif font-semibold text-[#1C241E]">
                No faculty members match your search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDept('All');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#7D9432] hover:text-[#5F7322]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredFaculty.map((member) => {
                const safePdfUrl = isSafeAssetUrl(member.pdfUrl) ? member.pdfUrl : '';
                return (
                  <article
                    key={member.id}
                    className="group bg-white border border-[#E5DFD5] hover:border-[#7D9432] rounded-xl overflow-hidden transition-colors flex flex-col"
                  >
                    <div className="aspect-[4/4] bg-[#EBE4D8] overflow-hidden border-b border-[#ECE6DC]">
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-2xl font-semibold text-[#1C241E] leading-snug">
                            {member.name}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-[#5F7322]">
                            {member.designation}
                          </p>
                        </div>

                        <dl className="grid grid-cols-3 gap-2 pt-3 border-t border-[#EFEAE0] text-xs">
                          <div>
                            <dt className="text-[#78817A]">Department</dt>
                            <dd className="mt-0.5 font-medium text-[#1C241E]">
                              {member.department}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#78817A]">Qualification</dt>
                            <dd className="mt-0.5 font-medium text-[#1C241E]">
                              {member.qualification}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#78817A]">Experience</dt>
                            <dd className="mt-0.5 font-medium text-[#1C241E] tabular-nums">
                              {member.experience}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="pt-3 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectFaculty(member)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5683] hover:text-[#7D9432] transition-colors whitespace-nowrap"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View Profile &amp; NCISM Record</span>
                        </button>

                        {safePdfUrl && (
                          <a
                            href={safePdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-[#6B736C] hover:text-[#1C241E] transition-colors whitespace-nowrap"
                          >
                            PDF
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
