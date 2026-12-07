import { FormEvent, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { COLLEGE_INFO, PageId } from '../data/collegeData';

interface ContactPageProps {
  onNavigate: (page: PageId) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSubmitted(false);
  };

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
            <span className="text-[#1C241E] font-medium">Contact</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
              {COLLEGE_INFO.name}
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-[#1C241E] leading-tight">
              Contact &amp; Campus Location
            </h1>
            <p className="text-base leading-relaxed text-[#4B554D]">
              Reach our admissions office, academic administration, or hospital desk at Dalia
              Campus along National Highway 8, Kanera, Gujarat.
            </p>
          </div>
        </div>
      </section>

      {/* Google Map Embed */}
      <section className="border-b border-[#E5DFD5] bg-[#EBE4D8]">
        <iframe
          title="Dalia Ayurved College & Hospital Map Location"
          src={COLLEGE_INFO.mapEmbedUrl}
          className="w-full h-[340px] sm:h-[400px] border-0 block"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>

      {/* Contact Details & Inquiry Form */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Info Column */}
            <div className="lg:col-span-4 space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F7322]">
                  Direct Reach
                </p>
                <h2 className="text-3xl font-semibold text-[#1C241E]">Visit or Call Campus</h2>
              </div>

              <div className="divide-y divide-[#E5DFD5] border-y border-[#E5DFD5]">
                <div className="py-5 flex items-start gap-4">
                  <MapPin
                    className="w-5 h-5 mt-0.5 text-[#7D9432] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#1C241E]">Address</h3>
                    <p className="mt-1 text-sm text-[#525B54] leading-relaxed">
                      {COLLEGE_INFO.addressLine1}
                      <br />
                      {COLLEGE_INFO.addressLine2}
                    </p>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <Phone
                    className="w-5 h-5 mt-0.5 text-[#7D9432] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#1C241E]">Call Us</h3>
                    <p className="mt-1 text-sm text-[#525B54] tabular-nums">
                      <a
                        href={`tel:${COLLEGE_INFO.phone.replace(/\s+/g, '')}`}
                        className="hover:text-[#7D9432] transition-colors"
                      >
                        {COLLEGE_INFO.phone}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <Mail
                    className="w-5 h-5 mt-0.5 text-[#7D9432] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#1C241E]">Email Us</h3>
                    <p className="mt-1 text-sm text-[#525B54]">
                      <a
                        href={`mailto:${COLLEGE_INFO.email}`}
                        className="hover:text-[#7D9432] transition-colors"
                      >
                        {COLLEGE_INFO.email}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <Clock
                    className="w-5 h-5 mt-0.5 text-[#7D9432] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#1C241E]">
                      Campus Hours
                    </h3>
                    <p className="mt-1 text-sm text-[#525B54] tabular-nums">
                      Monday – Saturday · 09:00 AM – 05:00 PM IST
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Inquiry Form */}
            <div className="lg:col-span-8">
              <div className="p-7 sm:p-10 bg-white border border-[#E5DFD5] rounded-xl">
                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <CheckCircle2
                      className="w-11 h-11 text-[#7D9432] mx-auto"
                      aria-hidden="true"
                    />
                    <h3 className="text-3xl font-semibold text-[#1C241E]">
                      Thank You, {name}
                    </h3>
                    <p className="text-sm sm:text-base text-[#525B54] max-w-md mx-auto leading-relaxed">
                      Your message regarding <strong className="text-[#1C241E]">{subject}</strong>{' '}
                      has been recorded. For immediate assistance, you may also reach our campus
                      office directly at{' '}
                      <a
                        href={`mailto:${COLLEGE_INFO.email}`}
                        className="text-[#1B5683] font-medium hover:underline"
                      >
                        {COLLEGE_INFO.email}
                      </a>{' '}
                      or <span className="tabular-nums font-medium">{COLLEGE_INFO.phone}</span>.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-5 py-2.5 text-xs font-semibold text-[#1C241E] border border-[#D4CBB9] hover:border-[#7D9432] rounded-md transition-colors"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-1.5">
                      <h3 className="text-2xl font-semibold text-[#1C241E]">Send a Message</h3>
                      <p className="text-sm text-[#525B54]">
                        Questions regarding B.A.M.S. admissions, hospital consultations, or campus
                        visits? Write to our desk below.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-4 py-3 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] placeholder:text-[#8A928B] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                        >
                          Your Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full px-4 py-3 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] placeholder:text-[#8A928B] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Admission enquiry, Hospital OPD, or Academic query"
                        className="w-full px-4 py-3 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] placeholder:text-[#8A928B] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#525B54]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message here..."
                        className="w-full px-4 py-3 text-sm bg-[#FBF9F5] border border-[#DFD8CA] rounded-md text-[#1C241E] placeholder:text-[#8A928B] focus:outline-none focus:bg-white focus:border-[#7D9432] focus:ring-1 focus:ring-[#7D9432] resize-y"
                      />
                    </div>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs text-[#6B736C]">
                        Or email directly at{' '}
                        <a
                          href={`mailto:${COLLEGE_INFO.email}`}
                          className="text-[#1B5683] font-medium hover:underline"
                        >
                          {COLLEGE_INFO.email}
                        </a>
                      </p>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7D9432] hover:bg-[#5F7322] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7D9432]"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>Send Message</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
