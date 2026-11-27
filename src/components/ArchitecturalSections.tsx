import { useState } from 'react';
import { ArrowUpRight, Building2, Check, Layers, Sparkles } from 'lucide-react';
import {
  ARCHITECTURAL_ZONES,
  MATERIAL_PALETTE,
  PORTFOLIO_PROJECTS,
} from '../data/projectData';

interface ArchitecturalSectionsProps {
  onInspectZone: (presetId: string, hotspotId: string, sliceHeight: number) => void;
  onOpenFloorPlan: (floorNumber: number) => void;
  onOpenInquiry: (topic?: string) => void;
}

export function ArchitecturalSections({
  onInspectZone,
  onOpenFloorPlan,
  onOpenInquiry,
}: ArchitecturalSectionsProps) {
  const [selectedZoneId, setSelectedZoneId] = useState(ARCHITECTURAL_ZONES[2].id);
  const selectedZone =
    ARCHITECTURAL_ZONES.find((z) => z.id === selectedZoneId) ?? ARCHITECTURAL_ZONES[0];

  return (
    <div className="bg-[#F6F3EC] text-[#14171A]">
      {/* 1. Deep Obsidian Contrast Editorial Statement & Key Metrics */}
      <section
        id="architecture"
        className="scroll-mt-20 bg-[#0E1115] py-20 text-[#F6F3EC] sm:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="font-mono text-[11px] tracking-[0.26em] text-[#D4B483] uppercase">
                01 / Architectural Philosophy
              </div>
              <h2 className="mt-4 font-serif text-4xl leading-[1.08] font-normal tracking-tight text-white sm:text-5xl">
                Fifteen stories sculpted in{' '}
                <span className="italic text-[#D4B483]">photorealistic space.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-white/70 sm:text-base">
                Brigade BIFC spans a three-level arrival podium, nine curtain-wall tower stories, and three recessed colonnade & terrace crown levels—presented as an interactive 3D digital twin where every floor and commercial suite can be explored and reserved directly.
              </p>
            </div>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-[#0E1115] p-7">
              <div className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
                Total Built Area
              </div>
              <div className="mt-3 font-serif text-4xl font-normal text-white tabular-nums">
                214,000 <span className="text-lg text-[#D4B483]">sq ft</span>
              </div>
              <p className="mt-2 text-xs text-white/60">
                15 stories: 3 podium + 9 tower + 3 colonnade crown levels
              </p>
            </div>

            <div className="bg-[#0E1115] p-7">
              <div className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
                Structural Grid
              </div>
              <div className="mt-3 font-serif text-4xl font-normal text-white tabular-nums">
                10.8m <span className="text-lg text-[#D4B483]">Clear</span>
              </div>
              <p className="mt-2 text-xs text-white/60">
                Post-tensioned column-free floorplates at 3.95m slab height
              </p>
            </div>

            <div className="bg-[#0E1115] p-7">
              <div className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
                Digital Fidelity
              </div>
              <div className="mt-3 font-serif text-4xl font-normal text-white tabular-nums">
                1.07M <span className="text-lg text-[#D4B483]">Splats</span>
              </div>
              <p className="mt-2 text-xs text-white/60">
                Interactive floor selection & CAD suite acquisition in WebGL2
              </p>
            </div>

            <div className="bg-[#0E1115] p-7">
              <div className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
                Sustainability
              </div>
              <div className="mt-3 font-serif text-4xl font-normal text-white">
                IGBC <span className="text-lg italic text-[#D4B483]">Platinum</span>
              </div>
              <p className="mt-2 text-xs text-white/60">
                Solar shading fins, low-E glazing & 85 kWp rooftop array
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Floorplate Stack & 3D Section Launcher */}
      <section
        id="spaces"
        className="scroll-mt-20 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="font-mono text-[11px] tracking-[0.24em] text-[#8C6A36] uppercase">
              02 / 15-Story Vertical Anatomy
            </div>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[#14171A] sm:text-5xl">
              Select a Tier, Open <span className="italic">Floor Plans</span> & Buy
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#66635C]">
            Explore our four architectural tiers below or hover directly over any floor in the 3D building above to view its full CAD floor plan and available units.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Interactive Architectural Elevation Stack */}
          <div className="space-y-3 lg:col-span-5">
            {ARCHITECTURAL_ZONES.map((zone) => {
              const active = zone.id === selectedZone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#0E1115] bg-[#0E1115] text-white shadow-xl'
                      : 'border-[#14171A]/10 bg-white text-[#14171A] hover:border-[#B5925B]/60'
                  }`}
                >
                  <div>
                    <div
                      className={`font-mono text-[10px] tracking-[0.18em] uppercase ${
                        active ? 'text-[#D4B483]' : 'text-[#8C6A36]'
                      }`}
                    >
                      {zone.level}
                    </div>
                    <div className="mt-1 font-serif text-xl font-medium">
                      {zone.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        active
                          ? 'bg-white/12 text-[#E5C896]'
                          : 'bg-[#F6F3EC] text-[#66635C]'
                      }`}
                    >
                      {zone.status}
                    </span>
                    <div
                      className={`mt-1.5 font-mono text-[11px] ${
                        active ? 'text-white/70' : 'text-[#66635C]'
                      }`}
                    >
                      {zone.areaSqFt}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Level Architectural Dossier Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#14171A]/10 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14171A]/10 pb-5">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[#8C6A36] uppercase">
                    {selectedZone.level}
                  </span>
                  <h3 className="mt-1 font-serif text-3xl font-normal text-[#14171A]">
                    {selectedZone.name}
                  </h3>
                </div>
                <span className="rounded-full border border-[#B5925B]/35 bg-[#F6F3EC] px-3.5 py-1 font-mono text-xs text-[#8C6A36]">
                  {selectedZone.orientation}
                </span>
              </div>

              <p className="mt-5 text-base leading-relaxed text-[#4F4D47]">
                {selectedZone.description}
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-[#F6F3EC] p-4">
                  <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                    Floorplate Area
                  </div>
                  <div className="mt-1.5 font-serif text-2xl text-[#14171A]">
                    {selectedZone.areaSqFt}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F6F3EC] p-4">
                  <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                    3D Section Cut
                  </div>
                  <div className="mt-1.5 font-serif text-2xl text-[#14171A]">
                    {selectedZone.sliceHeight >= 5.4
                      ? 'Full Crown'
                      : `+${selectedZone.sliceHeight.toFixed(2)}m`}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F6F3EC] p-4">
                  <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                    Allocation
                  </div>
                  <div className="mt-1.5 font-serif text-2xl text-[#14171A]">
                    {selectedZone.status}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#66635C] uppercase">
                  Specified Assemblies
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {selectedZone.materials.map((mat) => (
                    <span
                      key={mat}
                      className="rounded-full border border-[#14171A]/12 bg-[#F6F3EC] px-3.5 py-1.5 text-xs font-medium text-[#14171A]"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#14171A]/10 pt-6">
              <button
                type="button"
                onClick={() => onOpenFloorPlan(selectedZone.defaultFloor)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0E1115] px-6 py-3 text-xs font-semibold tracking-wide text-white uppercase transition hover:bg-[#B5925B] cursor-pointer"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Open Floor {selectedZone.defaultFloor} Plan & Buy</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onInspectZone(
                    selectedZone.presetId,
                    selectedZone.hotspotId,
                    selectedZone.sliceHeight
                  )
                }
                className="inline-flex items-center gap-2 rounded-full border border-[#14171A]/20 px-6 py-3 text-xs font-semibold tracking-wide text-[#14171A] uppercase transition hover:border-[#0E1115] hover:bg-[#ECE7DC] cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Slice in 3D</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Materiality & Craftsmanship Swatches */}
      <section
        id="materials"
        className="scroll-mt-20 border-y border-[#14171A]/10 bg-[#ECE7DC]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-xl">
            <div className="font-mono text-[11px] tracking-[0.24em] text-[#8C6A36] uppercase">
              03 / Material Palette
            </div>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[#14171A] sm:text-5xl">
              Tactile Surfaces That Age with{' '}
              <span className="italic">Architectural Grace</span>
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {MATERIAL_PALETTE.map((mat) => (
              <div
                key={mat.id}
                className="group overflow-hidden rounded-2xl border border-[#14171A]/10 bg-white shadow-2xs transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className="relative h-40 w-full transition-transform duration-500 group-hover:scale-105"
                  style={{ background: mat.swatchStyle }}
                >
                  <span className="absolute top-3 left-3 rounded-full bg-[#0E1115]/75 px-2.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-md">
                    {mat.code}
                  </span>
                </div>
                <div className="p-5">
                  <div className="font-mono text-[10px] tracking-wider text-[#8C6A36] uppercase">
                    {mat.origin}
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-medium text-[#14171A]">
                    {mat.name}
                  </h3>
                  <p className="mt-2 text-xs text-[#66635C]">{mat.application}</p>
                  <div className="mt-3 border-t border-[#14171A]/8 pt-2.5 font-mono text-[10px] text-[#4F4D47]">
                    FINISH: {mat.finish}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Curated Builder Portfolio */}
      <section
        id="portfolio"
        className="scroll-mt-20 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-[11px] tracking-[0.24em] text-[#8C6A36] uppercase">
              04 / Delivered Landmarks
            </div>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[#14171A] sm:text-5xl">
              Builder Portfolio
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenInquiry('Institutional Build & Custom Development')}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#14171A]/20 bg-white px-5 py-2.5 text-xs font-medium tracking-wide text-[#14171A] transition hover:border-[#0E1115] hover:bg-[#0E1115] hover:text-white cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B5925B]" />
            <span>Inquire About Developments</span>
          </button>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PORTFOLIO_PROJECTS.map((project, idx) => {
            const isHero = idx === 0;
            return (
              <div
                key={project.id}
                className={`flex flex-col justify-between rounded-3xl border p-7 transition hover:-translate-y-1 hover:shadow-xl ${
                  isHero
                    ? 'border-[#0E1115] bg-[#0E1115] text-white'
                    : 'border-[#14171A]/10 bg-white text-[#14171A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-wider uppercase">
                    <span className={isHero ? 'text-white/60' : 'text-[#66635C]'}>
                      {project.year} · {project.location}
                    </span>
                    <span className={isHero ? 'text-[#D4B483]' : 'text-[#8C6A36]'}>
                      {project.status}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-normal">
                    {project.title}
                  </h3>
                  <p
                    className={`mt-1 font-mono text-[11px] ${
                      isHero ? 'text-white/60' : 'text-[#66635C]'
                    }`}
                  >
                    {project.typology} · {project.area}
                  </p>

                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      isHero ? 'text-white/75' : 'text-[#4F4D47]'
                    }`}
                  >
                    {project.summary}
                  </p>

                  <ul
                    className={`mt-6 space-y-2 border-t pt-4 ${
                      isHero ? 'border-white/10' : 'border-[#14171A]/8'
                    }`}
                  >
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs">
                        <Check
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isHero ? 'text-[#D4B483]' : 'text-[#8C6A36]'
                          }`}
                        />
                        <span className={isHero ? 'text-white/85' : 'text-[#14171A]'}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenInquiry(project.title)}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-medium tracking-wider uppercase transition cursor-pointer ${
                    isHero
                      ? 'bg-[#D4B483] text-[#0E1115] hover:bg-white'
                      : 'border border-[#14171A]/15 bg-[#F6F3EC] text-[#14171A] hover:bg-[#0E1115] hover:text-white'
                  }`}
                >
                  <span>Request Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Luxury Closing CTA & Footer */}
      <footer className="bg-[#0E1115] py-16 text-[#F6F3EC]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 pb-12 md:flex-row md:items-center">
            <div>
              <div className="font-mono text-[10px] tracking-[0.24em] text-[#D4B483] uppercase">
                Private Appointments
              </div>
              <h2 className="mt-2 font-serif text-3xl font-normal text-white sm:text-4xl">
                Experience Brigade BIFC in Person.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenInquiry('Private Architectural Walkthrough')}
              className="inline-flex items-center gap-2 rounded-full bg-[#D4B483] px-7 py-3.5 text-xs font-semibold tracking-wider text-[#0E1115] uppercase transition hover:bg-white cursor-pointer"
            >
              <span>Schedule Private Viewing</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-white/55 sm:flex-row sm:items-center">
            <div>
              © 2026 BRIGADE BIFC ARCHITECTURAL SHOWCASE · FINANCIAL DISTRICT SECTOR 04
            </div>
            <div className="flex items-center gap-6">
              <a href="#top" className="transition hover:text-[#D4B483]">
                Back to Top
              </a>
              <a href="#spaces" className="transition hover:text-[#D4B483]">
                Floorplates
              </a>
              <a href="#portfolio" className="transition hover:text-[#D4B483]">
                Portfolio
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
