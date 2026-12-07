import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useCollegeData } from '../context/CollegeDataContext';
import {
  ASSETS,
  COLLEGE_INFO,
  COURSES,
  CourseProgram,
  DESK_QUOTES,
  FacultyMember,
  PageId,
} from '../data/collegeData';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onSelectCourse: (course: CourseProgram) => void;
  onSelectFaculty: (faculty: FacultyMember) => void;
}

export function HomePage({ onNavigate, onSelectCourse, onSelectFaculty }: HomePageProps) {
  const { faculties, departments, academicSettings } = useCollegeData();
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0);
  const featuredFaculty = faculties.slice(0, 4);

  const handleNextQuote = () => {
    setActiveQuoteIndex((prev) => (prev + 1) % DESK_QUOTES.length);
  };

  const handlePrevQuote = () => {
    setActiveQuoteIndex((prev) => (prev - 1 + DESK_QUOTES.length) % DESK_QUOTES.length);
  };

  return (
    <div>
      {/* Institutional Hero */}
      <section className="relative overflow-hidden border-b border-[#E5DFD5] bg-[#F2E9DF]">
        <img
          src={ASSETS.heroParchment}
          alt="Ayurvedic mortar, herbs, and Sanskrit manuscript parchment"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-95 pointer-events-none"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FBF9F5]/95 via-[#FBF9F5]/75 to-transparent"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5F7322]">
              {academicSettings.trustName} · NCISM ID {academicSettings.institutionId}
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C241E] leading-[1.08] tracking-tight">
              Welcome to Dalia Ayurved College and Hospital
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#3D4740] max-w-xl">
              Preserving and promoting the classical healing wisdom of Ayurveda through rigorous
              B.A.M.S. education, authentic hospital care, and community outreach at Dalia Campus,
              Kanera.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7D9432]"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('faculties')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1C241E] bg-[#FBF9F5]/90 hover:bg-white border border-[#D4CBB9] hover:border-[#7D9432] rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                <span>Meet Our Faculties</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Utility Strip (Full-Width 4-Column Row) */}
      <section aria-label="Institutional Summary" className="bg-white border-b border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE6DC]">
            <div className="py-5 sm:px-6 first:sm:pl-0">
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B736C]">
                NCISM Affiliation
              </dt>
              <dd className="mt-1 text-lg font-serif font-semibold text-[#1C241E] tabular-nums">
                Institution ID {academicSettings.institutionId}
              </dd>
            </div>
            <div className="py-5 sm:px-6">
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B736C]">
                Campus Estate
              </dt>
              <dd className="mt-1 text-lg font-serif font-semibold text-[#1C241E]">
                20 Acres · NH8, Kanera
              </dd>
            </div>
            <div className="py-5 sm:px-6">
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B736C]">
                Academic Faculty
              </dt>
              <dd className="mt-1 text-lg font-serif font-semibold text-[#1C241E] tabular-nums">
                {faculties.length} Scholars · {departments.length}{' '}
                {departments.length === 1 ? 'Dept' : 'Depts'}
              </dd>
            </div>
            <div className="py-5 sm:px-6 last:sm:pr-0">
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B736C]">
                Admissions Desk
              </dt>
              <dd className="mt-1 text-lg font-serif font-semibold text-[#1C241E] tabular-nums">
                <a
                  href={`tel:${COLLEGE_INFO.phone.replace(/\s+/g, '')}`}
                  className="hover:text-[#7D9432] transition-colors"
                >
                  {COLLEGE_INFO.phone}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Welcome & Philosophy Split */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                  Ayurvedic Ethos · Part of Dalia Campus
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E] leading-tight">
                  Harmony of Body, Mind &amp; Environment
                </h2>
              </div>

              <p className="text-base leading-relaxed text-[#3D4740]">
                {COLLEGE_INFO.welcomeExcerpt}
              </p>

              <p className="text-sm sm:text-base leading-relaxed text-[#525B54]">
                Located along the Ahmedabad–Kheda Highway (NH8) just 20 kilometers from Ahmedabad,
                Dalia Ayurved College and Hospital pairs classical Ayurvedic scholarship with modern
                laboratories, an attached hospital, and a tranquil 20-acre landscaped campus.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B5683] hover:text-[#7D9432] transition-colors group"
                >
                  <span>Read Full Institutional Story &amp; Chairman’s Message</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <figure className="flex-1 flex flex-col">
                <div className="flex-1 min-h-[280px] rounded-xl overflow-hidden border border-[#E2DACD] bg-[#EBE4D8]">
                  <img
                    src={ASSETS.campusAerial}
                    alt="Aerial view of Dalia Education Campus in Kanera, Gujarat"
                    className="w-full h-full lg:h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#6B736C]">
                  Fig. 1 — Aerial view of Dalia Education Campus, NH8, Kanera, Gujarat.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-16 lg:py-24 bg-[#F3EEE6]/70 border-y border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Courses We Offer
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
                Academic &amp; Clinical Curriculum
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C241E] hover:text-[#7D9432] transition-colors self-start md:self-auto whitespace-nowrap"
            >
              <span>View All Programs</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {COURSES.map((course) => (
              <article
                key={course.id}
                className="group bg-[#FBF9F5] border border-[#E2DACD] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#7D9432]"
              >
                <div className="aspect-[4/3] bg-[#EFE8DC] overflow-hidden border-b border-[#E5DFD5]">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-[#6B736C]">
                    {course.code} <span aria-hidden="true">·</span> {course.category}
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold text-[#1C241E] leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className="text-left hover:text-[#7D9432] transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {course.title}
                    </button>
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#525B54] flex-1">
                    {course.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#EAE3D7] flex items-center justify-between text-xs">
                    <span className="text-[#6B736C] truncate pr-2">{course.duration}</span>
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className="inline-flex items-center gap-1 font-semibold text-[#7D9432] hover:text-[#5F7322] whitespace-nowrap shrink-0"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Head Desk / Quotes Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Head Desk
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
                Leadership &amp; Guiding Words
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevQuote}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#DFD8CA] bg-white hover:border-[#7D9432] text-[#1C241E] transition-colors"
                aria-label="Previous desk quote"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextQuote}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#DFD8CA] bg-white hover:border-[#7D9432] text-[#1C241E] transition-colors"
                aria-label="Next desk quote"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {DESK_QUOTES.map((item, idx) => {
              const isHighlighted = idx === activeQuoteIndex;
              return (
                <article
                  key={item.id}
                  onClick={() => setActiveQuoteIndex(idx)}
                  className={`p-8 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-6 ${
                    isHighlighted
                      ? 'bg-white border-[#7D9432]/60 shadow-sm'
                      : 'bg-[#FBF9F5] border-[#E5DFD5] hover:border-[#CFC6B6]'
                  }`}
                >
                  <blockquote className="text-xl sm:text-2xl font-serif italic leading-relaxed text-[#1C241E]">
                    “{item.quote}”
                  </blockquote>

                  <div className="flex items-center gap-4 pt-5 border-t border-[#ECE6DC]">
                    <div className="w-14 h-14 rounded-full overflow-hidden border border-[#DFD8CA] bg-[#EBE4D8] shrink-0">
                      <img
                        src={item.photo}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-[#1C241E]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#6B736C] mt-0.5">{item.role}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Faculty Preview Strip */}
      <section className="py-16 lg:py-20 bg-white border-t border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Academic Mentors
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
                Our Esteemed Faculties
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('faculties')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5683] hover:text-[#7D9432] transition-colors whitespace-nowrap"
            >
              <span>View All {faculties.length} Faculty Members</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredFaculty.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => onSelectFaculty(member)}
                className="group text-left bg-[#FBF9F5] border border-[#E5DFD5] hover:border-[#7D9432] rounded-xl overflow-hidden transition-colors flex flex-col"
              >
                <div className="aspect-[4/4] bg-[#EBE4D8] overflow-hidden border-b border-[#E5DFD5]">
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <h3 className="text-xl font-semibold text-[#1C241E] group-hover:text-[#7D9432] transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-[#5F7322]">{member.designation}</p>
                  <p className="text-xs text-[#6B736C] pt-1 tabular-nums">
                    {member.department} · {member.qualification} · {member.experience}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
