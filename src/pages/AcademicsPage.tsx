import { Download, ExternalLink, FileText } from 'lucide-react';
import { useCollegeData } from '../context/CollegeDataContext';
import { FacultyMember, PageId } from '../data/collegeData';
import { isSafeAssetUrl } from '../lib/firebase';

interface AcademicsPageProps {
  onNavigate: (page: PageId) => void;
  onSelectFaculty: (faculty: FacultyMember) => void;
}

export function AcademicsPage({ onNavigate, onSelectFaculty }: AcademicsPageProps) {
  const { faculties, departments, academicSettings, academicDocuments } = useCollegeData();
  const totalExperienceYears = faculties.reduce((sum, f) => sum + (f.experienceYears || 0), 0);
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
            <span className="text-[#1C241E] font-medium">Academics</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
              NCISM Institutional Disclosure · {academicSettings.institutionId} · Session{' '}
              {academicSettings.academicSession}
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-[#1C241E] leading-tight">
              Academic Departments &amp; Statutory Records
            </h1>
            <p className="text-base leading-relaxed text-[#4B554D]">
              Official departmental structure, faculty strength, and NCISM teacher registration
              documents published by Dalia Ayurved College &amp; Hospital, managed by{' '}
              {academicSettings.trustName}.
            </p>
            <p className="text-sm text-[#525B54]">
              Affiliation: <strong className="font-medium text-[#1C241E]">{academicSettings.affiliation}</strong>
              {academicSettings.intakeCapacity ? ` · ${academicSettings.intakeCapacity}` : ''}
              {academicSettings.hospitalBeds ? ` · ${academicSettings.hospitalBeds}` : ''}
            </p>
          </div>

          {academicSettings.academicNotice.trim().length > 0 && (
            <div className="mt-8 p-5 bg-white border border-[#D8CEBC] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5F7322]">
                  Academic Announcement
                </p>
                <p className="text-sm text-[#1C241E] leading-relaxed">
                  {academicSettings.academicNotice}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Institutional Credentials Summary */}
      <section className="bg-white border-b border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE6DC]">
            <div className="py-6 sm:px-6 first:sm:pl-0">
              <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                NCISM Institution ID
              </dt>
              <dd className="mt-1 text-2xl font-serif font-semibold text-[#1C241E] tabular-nums">
                {academicSettings.institutionId}
              </dd>
            </div>
            <div className="py-6 sm:px-6">
              <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                Core Departments
              </dt>
              <dd className="mt-1 text-2xl font-serif font-semibold text-[#1C241E] tabular-nums">
                {departments.length} Active {departments.length === 1 ? 'Unit' : 'Units'}
              </dd>
            </div>
            <div className="py-6 sm:px-6">
              <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                Registered Faculty
              </dt>
              <dd className="mt-1 text-2xl font-serif font-semibold text-[#1C241E] tabular-nums">
                {faculties.length} MD (Ayu)
              </dd>
            </div>
            <div className="py-6 sm:px-6 last:sm:pr-0">
              <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                Combined Experience
              </dt>
              <dd className="mt-1 text-2xl font-serif font-semibold text-[#1C241E] tabular-nums">
                {Math.round(totalExperienceYears)}+ Years
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Academic Departments */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
              Departmental Architecture
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
              Core Ayurvedic Departments
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {departments.map((dept, index) => {
              const members = faculties.filter((m) => m.department === dept.name);
              return (
                <div
                  key={dept.id || dept.name}
                  className="p-7 bg-white border border-[#E5DFD5] rounded-xl flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#6B736C] tabular-nums">
                      {String(index + 1).padStart(2, '0')} · {members.length} Faculty{' '}
                      {members.length === 1 ? 'Member' : 'Members'}
                    </p>
                    <div>
                      <h3 className="text-2xl font-semibold text-[#1C241E]">{dept.name}</h3>
                      <p className="text-xs font-medium text-[#5F7322] mt-0.5">{dept.subtitle}</p>
                    </div>
                    <p className="text-sm leading-relaxed text-[#525B54]">{dept.description}</p>
                  </div>

                  <div className="pt-4 border-t border-[#EFEAE0] space-y-2">
                    <p className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                      Department Faculty
                    </p>
                    {members.length === 0 ? (
                      <p className="text-xs text-[#78817A] italic">
                        Faculty assignments updated through the academic office.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {members.map((member) => (
                          <li
                            key={member.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <button
                              type="button"
                              onClick={() => onSelectFaculty(member)}
                              className="text-[#1C241E] hover:text-[#7D9432] font-medium text-left transition-colors"
                            >
                              {member.name}
                            </button>
                            <span className="text-xs text-[#6B736C] shrink-0">
                              {member.designation}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Published Academic Documents & Statutory Disclosures */}
      {academicDocuments.length > 0 && (
        <section className="py-14 lg:py-16 bg-white border-t border-[#E5DFD5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Academic Registry
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
                Disclosures, Calendars &amp; Circulars
              </h2>
            </div>

            <div className="divide-y divide-[#ECE6DC] border border-[#E5DFD5] rounded-xl bg-[#FBF9F5] overflow-hidden">
              {academicDocuments.map((item) => {
                const safeUrl = isSafeAssetUrl(item.documentUrl) ? item.documentUrl : '';
                return (
                  <div
                    key={item.id}
                    className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-medium text-[#6B736C] tabular-nums">
                        {item.category} · {item.publishedDate}
                      </p>
                      <h3 className="text-lg font-serif font-semibold text-[#1C241E]">
                        {item.title}
                      </h3>
                      {item.notes && (
                        <p className="text-xs text-[#525B54] leading-relaxed">{item.notes}</p>
                      )}
                    </div>

                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B5683] hover:text-white bg-white hover:bg-[#1B5683] border border-[#1B5683]/30 rounded-md transition-colors whitespace-nowrap self-start sm:self-center shrink-0"
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open Document</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Official NCISM Teaching Staff Records Table */}
      <section className="py-16 lg:py-20 bg-[#F3EEE6]/70 border-t border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Statutory Archive
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
                NCISM Teaching Staff Documents
              </h2>
            </div>

            {safeMasterPdfUrl && (
              <a
                href={safeMasterPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors whitespace-nowrap self-start md:self-auto"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Master Staff Directory (PDF)</span>
              </a>
            )}
          </div>

          <div className="bg-white border border-[#E5DFD5] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E5DFD5] bg-[#FBF9F5] text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                    <th className="py-3.5 px-5 font-semibold">Faculty Name</th>
                    <th className="py-3.5 px-5 font-semibold">Designation</th>
                    <th className="py-3.5 px-5 font-semibold">Department</th>
                    <th className="py-3.5 px-5 font-semibold">Qualification</th>
                    <th className="py-3.5 px-5 font-semibold text-right">Experience</th>
                    <th className="py-3.5 px-5 font-semibold text-right">Official Record</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE0]">
                  {faculties.map((member) => {
                    const safePdfUrl = isSafeAssetUrl(member.pdfUrl) ? member.pdfUrl : '';
                    return (
                      <tr key={member.id} className="hover:bg-[#FBF9F5]/80 transition-colors">
                        <td className="py-3.5 px-5 font-medium text-[#1C241E] whitespace-nowrap">
                          {member.name}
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
                        <td className="py-3.5 px-5 text-[#1C241E] text-right tabular-nums whitespace-nowrap">
                          {member.experience}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onSelectFaculty(member)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5683] hover:text-[#7D9432] transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Inspect</span>
                            </button>
                            {safePdfUrl && (
                              <a
                                href={safePdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#6B736C] hover:text-[#1C241E] transition-colors"
                              >
                                <span>PDF</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
