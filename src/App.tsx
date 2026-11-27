import { useCallback, useState } from 'react';
import { ArchitecturalSections } from './components/ArchitecturalSections';
import { FloorPlanModal } from './components/FloorPlanModal';
import { InquiryDrawer } from './components/InquiryDrawer';
import { Navbar } from './components/Navbar';
import { SplatStage } from './components/SplatStage';
import type { FloorData } from './data/projectData';

export default function App() {
  const [activePresetId, setActivePresetId] = useState('hero');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [requestedSliceHeight, setRequestedSliceHeight] = useState<number | null>(null);
  const [floorPlanNumber, setFloorPlanNumber] = useState<number | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryTopic, setInquiryTopic] = useState<string | undefined>(undefined);

  const handleOpenInquiry = useCallback((topic?: string) => {
    setInquiryTopic(topic);
    setInquiryOpen(true);
  }, []);

  const handleInspectZone = useCallback(
    (presetId: string, hotspotId: string, sliceHeight: number) => {
      setActivePresetId(presetId);
      setActiveHotspotId(hotspotId);
      setRequestedSliceHeight(sliceHeight);
      const viewerEl = document.getElementById('viewer');
      if (viewerEl) {
        viewerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    []
  );

  const handleSliceFloorIn3D = useCallback((floor: FloorData) => {
    setFloorPlanNumber(null);
    setActiveHotspotId(null);
    setActivePresetId(floor.floorNumber >= 14 ? 'rooftop' : floor.floorNumber <= 3 ? 'courtyard' : 'hero');
    setRequestedSliceHeight(floor.yMax);
    const viewerEl = document.getElementById('viewer');
    if (viewerEl) {
      viewerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleClearRequestedSlice = useCallback(() => {
    setRequestedSliceHeight(null);
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#F6F3EC] text-[#14171A]">
      <Navbar onOpenInquiry={() => handleOpenInquiry('Brigade BIFC Tower')} />

      <main>
        <SplatStage
          activePresetId={activePresetId}
          activeHotspotId={activeHotspotId}
          requestedSliceHeight={requestedSliceHeight}
          selectedFloorNumber={floorPlanNumber}
          onSelectPreset={setActivePresetId}
          onSelectHotspot={setActiveHotspotId}
          onOpenFloorPlan={setFloorPlanNumber}
          onClearRequestedSlice={handleClearRequestedSlice}
          onOpenInquiry={handleOpenInquiry}
        />

        <ArchitecturalSections
          onInspectZone={handleInspectZone}
          onOpenFloorPlan={setFloorPlanNumber}
          onOpenInquiry={handleOpenInquiry}
        />
      </main>

      <FloorPlanModal
        floorNumber={floorPlanNumber}
        onClose={() => setFloorPlanNumber(null)}
        onChangeFloor={setFloorPlanNumber}
        onSliceFloorIn3D={handleSliceFloorIn3D}
      />

      <InquiryDrawer
        isOpen={inquiryOpen}
        initialTopic={inquiryTopic}
        onClose={() => setInquiryOpen(false)}
      />
    </div>
  );
}
