import { ArrowRight, Check } from 'lucide-react';
import { COLLEGE_INFO, COURSES, CourseProgram, PageId } from '../data/collegeData';

interface CoursesPageProps {
  onNavigate: (page: PageId) => void;
  onSelectCourse: (course: CourseProgram) => void;
}

export function CoursesPage({ onNavigate, onSelectCourse }: CoursesPageProps) {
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
            <span className="text-[#1C241E] font-medium">Courses</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
              Academic Offerings · NCISM ID {COLLEGE_INFO.institutionId}
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-[#1C241E] leading-tight">
              Courses We Offer
            </h1>
            <p className="text-base leading-relaxed text-[#4B554D]">
              Integrating authentic classical Ayurvedic treatises with modern clinical sciences,
              dissection and physiology laboratories, and hands-on hospital mentorship at Dalia
              Ayurved College &amp; Hospital.
            </p>
          </div>
        </div>
      </section>

      {/* Detailed Course List */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {COURSES.map((course, idx) => (
            <article
              key={course.id}
              className="bg-white border border-[#E5DFD5] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div
                className={`lg:col-span-5 bg-[#EFE8DC] overflow-hidden ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <img
                  src={course.image}
                  alt={course.title}
                  className="w-full h-full min-h-[260px] object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-[#6B736C]">
                    {course.code} <span aria-hidden="true">·</span> {course.category}
                  </p>

                  <h2 className="text-3xl font-semibold text-[#1C241E] leading-snug">
                    {course.title}
                  </h2>

                  <p className="text-sm sm:text-base leading-relaxed text-[#525B54]">
                    {course.summary}
                  </p>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#ECE6DC] text-sm">
                    <div>
                      <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                        Duration
                      </dt>
                      <dd className="mt-1 font-medium text-[#1C241E]">{course.duration}</dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-[0.12em] text-[#6B736C]">
                        Eligibility
                      </dt>
                      <dd className="mt-1 font-medium text-[#1C241E]">{course.eligibility}</dd>
                    </div>
                  </dl>

                  <ul className="space-y-2 pt-1">
                    {course.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-[#3D4740]"
                      >
                        <Check
                          className="w-4 h-4 mt-0.5 text-[#7D9432] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCourse(course)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>View Curriculum Overview</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="px-5 py-2.5 text-xs font-semibold text-[#1C241E] border border-[#D4CBB9] hover:border-[#7D9432] rounded-md transition-colors whitespace-nowrap"
                  >
                    Enquire for Admission
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
