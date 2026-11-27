import { useState, type FormEvent } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Layers, MapPin, X } from 'lucide-react';

interface InquiryDrawerProps {
  isOpen: boolean;
  initialTopic?: string;
  onClose: () => void;
}

export function InquiryDrawer({ isOpen, initialTopic, onClose }: InquiryDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [visitType, setVisitType] = useState('Private Architectural Walkthrough');
  const [preferredDate, setPreferredDate] = useState('2026-12-05');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const refId = `BIFC-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refId);
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0E1115]/55 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={resetAndClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#14171A]/10 bg-[#F6F3EC] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#14171A]/10 bg-[#0E1115] px-7 py-6 text-[#F6F3EC]">
          <div>
            <div className="font-mono text-[10px] tracking-[0.22em] text-[#D4B483] uppercase">
              Private Advisory · Brigade BIFC
            </div>
            <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-tight">
              Arrange a Private Viewing
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-full border border-white/15 p-2 text-white/75 transition hover:border-white/40 hover:text-white cursor-pointer"
            aria-label="Close viewing inquiry drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-7 py-6">
          {submittedRef ? (
            <div className="rounded-2xl border border-[#14171A]/10 bg-white p-7 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#B5925B]/15 text-[#8C6A36]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-serif text-2xl font-medium text-[#14171A]">
                Private Briefing Confirmed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635C]">
                Thank you{name ? `, ${name}` : ''}. Our senior project director will prepare your bespoke floorplate dossier and confirm arrival credentials shortly.
              </p>
              <div className="mt-6 space-y-2 rounded-xl border border-[#14171A]/8 bg-[#F6F3EC] p-4 font-mono text-xs text-[#14171A]">
                <div className="flex justify-between py-0.5">
                  <span className="text-[#66635C]">RESERVATION REF</span>
                  <span className="font-semibold text-[#8C6A36]">{submittedRef}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-[#66635C]">EXPERIENCE</span>
                  <span>{visitType}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-[#66635C]">PREFERRED DATE</span>
                  <span>{preferredDate}</span>
                </div>
                {initialTopic && (
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#66635C]">FOCUS AREA</span>
                    <span className="text-right">{initialTopic}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-6 w-full rounded-full bg-[#0E1115] px-5 py-3 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-[#B5925B] cursor-pointer"
              >
                Return to Showcase
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {initialTopic && (
                <div className="flex items-center gap-2.5 rounded-xl border border-[#B5925B]/35 bg-white px-4 py-3 text-xs text-[#14171A]">
                  <Layers className="h-4 w-4 shrink-0 text-[#B5925B]" />
                  <span>
                    Selected Focus: <strong className="font-semibold">{initialTopic}</strong>
                  </span>
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="mt-1.5 w-full rounded-xl border border-[#14171A]/15 bg-white px-4 py-3 text-sm text-[#14171A] outline-none transition focus:border-[#B5925B]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@firm.com"
                    className="mt-1.5 w-full rounded-xl border border-[#14171A]/15 bg-white px-4 py-3 text-sm text-[#14171A] outline-none transition focus:border-[#B5925B]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                    Direct Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98250 00000"
                    className="mt-1.5 w-full rounded-xl border border-[#14171A]/15 bg-white px-4 py-3 text-sm text-[#14171A] outline-none transition focus:border-[#B5925B]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                    Appointment Format
                  </label>
                  <select
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#14171A]/15 bg-white px-3.5 py-3 text-sm text-[#14171A] outline-none transition focus:border-[#B5925B]"
                  >
                    <option>Private Architectural Walkthrough</option>
                    <option>Executive Floorplate Briefing</option>
                    <option>Engineering & MEP Inspection</option>
                    <option>Institutional Portfolio Review</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#14171A]/15 bg-white px-3.5 py-3 text-sm text-[#14171A] outline-none transition focus:border-[#B5925B]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                  Spatial Requirements & Notes
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred floor levels, square footage requirements, or structural dossier requests..."
                  className="mt-1.5 w-full rounded-xl border border-[#14171A]/15 bg-white px-4 py-3 text-sm text-[#14171A] outline-none transition focus:border-[#B5925B]"
                />
              </div>

              <div className="rounded-xl border border-[#14171A]/10 bg-white/80 p-4 text-xs text-[#66635C]">
                <div className="flex items-center gap-2 font-medium text-[#14171A]">
                  <MapPin className="h-3.5 w-3.5 text-[#B5925B]" />
                  BIFC Private Gallery · Financial District Sector 04
                </div>
                <p className="mt-1.5 flex items-center gap-2 text-[11px]">
                  <Calendar className="h-3 w-3" />
                  Private tours scheduled daily from 10:00 AM to 6:30 PM
                </p>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E1115] px-5 py-3.5 text-xs font-medium tracking-wider text-white uppercase shadow-md transition hover:bg-[#B5925B] cursor-pointer"
              >
                <span>Request Private Appointment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
