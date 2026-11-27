import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  onOpenInquiry: () => void;
}

export function Navbar({ onOpenInquiry }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#14171A]/10 bg-[#F6F3EC]/92 shadow-xs backdrop-blur-xl'
          : 'bg-gradient-to-b from-[#0E1115]/68 via-[#0E1115]/32 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Luxury Architectural Wordmark */}
        <a href="#top" className="group flex items-center gap-3.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              scrolled
                ? 'border-[#14171A]/20 bg-[#0E1115] text-[#D4B483]'
                : 'border-white/25 bg-white/10 text-[#E5C896] backdrop-blur-md'
            }`}
          >
            <span className="font-serif text-base font-semibold tracking-wider">B</span>
          </div>
          <div className="flex flex-col">
            <span
              className={`font-sans text-xs font-semibold tracking-[0.26em] uppercase transition-colors ${
                scrolled ? 'text-[#14171A]' : 'text-white'
              }`}
            >
              BRIGADE BIFC
            </span>
            <span
              className={`text-[10px] tracking-[0.16em] uppercase transition-colors ${
                scrolled ? 'text-[#66635C]' : 'text-white/70'
              }`}
            >
              Architectural Showcase
            </span>
          </div>
        </a>

        {/* Spacious Editorial Navigation */}
        <nav
          className={`hidden items-center gap-9 text-xs font-medium tracking-[0.08em] uppercase transition-colors md:flex ${
            scrolled ? 'text-[#44484E]' : 'text-white/85'
          }`}
        >
          <a href="#viewer" className="transition-opacity hover:opacity-65">
            3D Twin
          </a>
          <a href="#architecture" className="transition-opacity hover:opacity-65">
            Architecture
          </a>
          <a href="#spaces" className="transition-opacity hover:opacity-65">
            Floorplates
          </a>
          <a href="#materials" className="transition-opacity hover:opacity-65">
            Materials
          </a>
          <a href="#portfolio" className="transition-opacity hover:opacity-65">
            Portfolio
          </a>
        </nav>

        {/* Primary Action */}
        <button
          type="button"
          onClick={onOpenInquiry}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-wide transition-all cursor-pointer ${
            scrolled
              ? 'bg-[#0E1115] text-[#F6F3EC] hover:bg-[#B5925B] hover:text-white'
              : 'border border-white/25 bg-white/95 text-[#0E1115] shadow-md hover:bg-[#D4B483] hover:border-[#D4B483]'
          }`}
        >
          <span>Private Viewing</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
