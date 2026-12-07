import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  ASSETS,
  CAMPUS_HIGHLIGHTS,
  CHAIRMAN_MESSAGE_PARAGRAPHS,
  COLLEGE_INFO,
  PageId,
  VISION_MISSION,
} from '../data/collegeData';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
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
            <span className="text-[#1C241E] font-medium">About Us</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
              {COLLEGE_INFO.name}
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-[#1C241E] leading-tight">
              Dalia Campus, Kanera
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#4B554D] italic font-serif">
              Nestled within a sprawling 20-acre campus, adorned with meticulously landscaped
              gardens and shielded from the hustle and bustle of city life, the Dalia Education
              Campus is a beacon of educational excellence. Located strategically along the
              Ahmedabad–Kheda Highway, a mere 20 kilometers away from Ahmedabad, this campus offers
              a truly immersive learning experience for students of various disciplines.
            </p>
          </div>
        </div>
      </section>

      {/* Campus Facilities & Photos */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <figure>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E2DACD] bg-[#EBE4D8]">
                <img
                  src={ASSETS.campusBuilding}
                  alt="Dalia Campus main institutional entrance framed by trees"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <figcaption className="mt-2.5 text-xs font-serif italic text-[#6B736C]">
                Fig. 1 — Main entrance of Dalia Education Campus along NH8, Kanera.
              </figcaption>
            </figure>

            <figure>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E2DACD] bg-[#EBE4D8]">
                <img
                  src={ASSETS.campusAerial}
                  alt="Aerial view of Dalia Campus academic blocks and sports ground"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <figcaption className="mt-2.5 text-xs font-serif italic text-[#6B736C]">
                Fig. 2 — 20-acre landscaped estate with outdoor sports grounds and academic wings.
              </figcaption>
            </figure>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Campus Life &amp; Ecosystem
              </p>
              <h2 className="text-3xl font-semibold text-[#1C241E]">
                An Environment Built for Holistic Growth
              </h2>
              <p className="text-sm leading-relaxed text-[#525B54]">
                Every aspect of the campus—from practical laboratories and sports courts to
                nutritious dining and Ahmedabad–Nadiad transport—is designed to keep students
                focused, healthy, and inspired.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#E5DFD5] border-t border-b border-[#E5DFD5]">
              {CAMPUS_HIGHLIGHTS.map((item, index) => (
                <div key={item.title} className="py-6 flex gap-4">
                  <CheckCircle2
                    className="w-5 h-5 mt-0.5 text-[#7D9432] shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-semibold text-[#1C241E]">
                      0{index + 1}. {item.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#4B554D]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Chairman's Message */}
      <section className="py-16 lg:py-24 bg-[#F3EEE6]/80 border-y border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Portrait Column */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                Chairman’s Message
              </p>
              <div className="rounded-xl overflow-hidden border border-[#DFD8CA] bg-white p-2">
                <img
                  src={ASSETS.chairmanPortrait}
                  alt="Shri Yogeshkumar N. Patel, Chairman of Shri Dalia Education Foundation Trust"
                  className="w-full aspect-[4/4] object-cover object-top rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="pt-1">
                <h2 className="text-2xl font-semibold text-[#1C241E]">
                  Shri Yogeshkumar N. Patel
                </h2>
                <p className="text-xs uppercase tracking-[0.12em] text-[#6B736C] mt-1">
                  Chairman · {COLLEGE_INFO.trustName}
                </p>
              </div>
            </div>

            {/* Editorial Reading Column */}
            <div className="lg:col-span-8 max-w-2xl space-y-6">
              <h3 className="text-3xl sm:text-4xl font-semibold text-[#1C241E] leading-tight">
                Triumphing Over Challenges and Building a Legacy of Excellence
              </h3>

              <div className="space-y-5 text-[15px] sm:text-base leading-[1.8] text-[#353E38]">
                {CHAIRMAN_MESSAGE_PARAGRAPHS.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:text-[#5F7322] first-letter:float-left first-letter:mr-3 first-letter:leading-none'
                        : ''
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="pt-6 border-t border-[#DED6C8] text-right">
                <p className="text-xs uppercase tracking-[0.16em] text-[#6B736C]">Chairman</p>
                <p className="text-2xl font-serif font-semibold text-[#1C241E] mt-1">
                  Shri Yogeshkumar Patel
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
              Vision &amp; Mission
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C241E]">
              Guiding Purpose of Dalia Ayurved College &amp; Hospital
            </h2>
          </div>

          <div className="py-10 border-y border-[#E2DACD]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1B5683] mb-3">
              Our Vision
            </p>
            <blockquote className="text-2xl sm:text-3xl font-serif italic text-[#1C241E] leading-relaxed max-w-4xl">
              “{VISION_MISSION.vision}”
            </blockquote>
          </div>

          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1B5683]">
              Our Mission
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {VISION_MISSION.missionPillars.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="p-7 bg-white border border-[#E5DFD5] rounded-xl space-y-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D9432] tabular-nums">
                    0{idx + 1} · Pillar
                  </p>
                  <h3 className="text-2xl font-semibold text-[#1C241E]">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-[#525B54]">{pillar.text}</p>
                </div>
              ))}
            </div>
            <p className="text-base leading-relaxed text-[#4B554D] max-w-3xl pt-2">
              {VISION_MISSION.closing}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('faculties')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors"
            >
              <span>Meet Our Faculties</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1C241E] border border-[#D4CBB9] hover:border-[#7D9432] rounded-md transition-colors"
            >
              <span>Visit Campus</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
