import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Sofa,
  BedDouble,
  Utensils,
  Home,
  Bath,
  Phone,
  MessageCircle,
  FileText,
  Calculator,
  Download,
} from 'lucide-react';
import { usePageMeta } from '../utils/usePageMeta';
import { openWhatsApp } from '../utils/whatsapp';
import RoomCanvas from '../components/showroom/RoomCanvas';
import ColorStudio from '../components/showroom/ColorStudio';
import PaintCalculatorModal from '../components/showroom/PaintCalculatorModal';
import PaletteSnapshotModal from '../components/showroom/PaletteSnapshotModal';
import DigitalColorChart from '../components/DigitalColorChart';
import {
  ROOM_TYPES,
  DESIGNER_HARMONIES,
  type RoomTypeId,
  type SurfaceKey,
  type LightingMode,
  type FinishType,
  type ColorHarmony,
} from '../data/showroomData';
import { findClosestSandtexColor } from '../utils/colorTheory';

export default function ShowroomPage() {
  usePageMeta({
    title: 'Digital Showroom & Room Visualizer | Test Sandtex Paints & Colors',
    description:
      "Select, test, and visualize Sandtex paint colors in your living room, bedroom, kitchen, exterior facade, and bathroom in Micmag's interactive 3D digital showroom.",
    ogTitle: 'Micmag Digital Showroom — Interactive Room Color Visualizer',
  });

  // Active room state
  const [activeRoomId, setActiveRoomId] = useState<RoomTypeId>('living-room');
  const activeRoom = ROOM_TYPES.find((r) => r.id === activeRoomId) || ROOM_TYPES[0];

  // Room surface colors
  const [colors, setColors] = useState<Record<SurfaceKey, string>>(activeRoom.defaultColors);
  const [activeSurface, setActiveSurface] = useState<SurfaceKey>('mainWall');

  // History stack for Undo / Redo
  const [history, setHistory] = useState<Record<SurfaceKey, string>[]>([activeRoom.defaultColors]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Lighting and Finish modes
  const [lighting, setLighting] = useState<LightingMode>('daylight');
  const [finish, setFinish] = useState<FinishType>('matt');

  // Modals
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isSnapshotOpen, setIsSnapshotOpen] = useState(false);

  const canvasSectionRef = useRef<HTMLDivElement | null>(null);

  // Switch Room Type
  const handleRoomChange = (roomId: RoomTypeId) => {
    setActiveRoomId(roomId);
    const room = ROOM_TYPES.find((r) => r.id === roomId);
    if (room) {
      setColors(room.defaultColors);
      setHistory([room.defaultColors]);
      setHistoryIndex(0);
    }
  };

  // Push to history when color changes
  const updateColorsWithHistory = useCallback(
    (newColors: Record<SurfaceKey, string>) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newColors);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setColors(newColors);
    },
    [history, historyIndex]
  );

  // Live preview without creating Undo history entries (used during mixer slider drag)
  const handlePreviewColor = useCallback((surface: SurfaceKey, hex: string) => {
    setColors((prev) => ({
      ...prev,
      [surface]: hex,
    }));
  }, []);

  // Apply single color to active surface
  const handleApplyColor = (surface: SurfaceKey, hex: string) => {
    const updated = {
      ...colors,
      [surface]: hex,
    };
    updateColorsWithHistory(updated);
  };

  // Apply full designer harmony (60-30-10)
  const handleApplyHarmony = (harmony: ColorHarmony) => {
    const updated = {
      mainWall: harmony.mainWall,
      accentWall: harmony.accentWall,
      ceiling: harmony.ceiling,
      trim: harmony.trim,
      accents: harmony.accents,
    };
    updateColorsWithHistory(updated);
  };

  // Undo / Redo handlers
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = useCallback(() => {
    if (canUndo) {
      const newIdx = historyIndex - 1;
      setHistoryIndex(newIdx);
      setColors(history[newIdx]);
    }
  }, [canUndo, historyIndex, history]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      const newIdx = historyIndex + 1;
      setHistoryIndex(newIdx);
      setColors(history[newIdx]);
    }
  }, [canRedo, historyIndex, history]);

  // Keyboard shortcut listener (Ctrl+Z / Ctrl+Y)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Reset to room defaults
  const handleReset = () => {
    updateColorsWithHistory(activeRoom.defaultColors);
  };

  // Randomize / Inspire
  const handleRandomize = () => {
    const randomHarmony = DESIGNER_HARMONIES[Math.floor(Math.random() * DESIGNER_HARMONIES.length)];
    handleApplyHarmony(randomHarmony);
  };

  // Active swatch name for calculator
  const activeSwatchName = findClosestSandtexColor(colors[activeSurface]).name;

  return (
    <div className="min-h-screen bg-[#070c18] text-white pt-24 pb-20 selection:bg-amber-500/20 selection:text-amber-300 font-sans">
      {/* ── Top Hero & Intro ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center sm:text-left">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-widest mb-3">
              <Sparkles size={13} />
              Interactive Digital Showroom
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Test Colors & Finishes in Your Space
            </h1>
            <p className="text-sm sm:text-base text-white/70 mt-2 max-w-2xl leading-relaxed">
              Experience authentic Sandtex paints and Caplux prep systems. Click any wall, trim, or ceiling surface to
              test colors, try designer palettes, and preview lighting.
            </p>
          </div>

          {/* Quick CTA button */}
          <div className="flex items-center justify-center sm:justify-start gap-2.5 sm:gap-3 self-center sm:self-start lg:self-end flex-wrap">
            <a
              href="/Sandtex_Colour_Chart.pdf"
              download="Sandtex_Colour_Chart_Micmag.pdf"
              className="flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-2xl text-xs font-bold uppercase tracking-wider bg-amber-500 hover:bg-amber-400 text-neutral-950 transition-all shadow-md cursor-pointer shrink-0"
              title="Download official Sandtex Colour Chart (PDF)"
            >
              <Download size={14} aria-hidden="true" /> Download PDF Chart
            </a>
            <button
              type="button"
              onClick={() => setIsSnapshotOpen(true)}
              aria-label="Open Room Palette Specification Card"
              className="flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-2xl text-xs font-bold uppercase tracking-wider bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-all shadow-md cursor-pointer"
            >
              <FileText size={14} aria-hidden="true" /> Spec Card
            </button>
            <Link
              to="/calculator"
              className="flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-2xl text-xs font-bold uppercase tracking-wider bg-[#1a2c5b] hover:bg-[#253d7a] border border-amber-400/30 text-amber-300 transition-all shadow-md shrink-0"
            >
              <Calculator size={14} aria-hidden="true" /> Full Duplex Estimator
            </Link>
            <button
              type="button"
              onClick={() =>
                openWhatsApp(
                  '2347052940445',
                  `Hi Micmag! I am testing colors in the Digital Showroom and would like to request a free physical color chart or on-site paint consultation.`
                )
              }
              className="flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-2xl text-xs font-bold uppercase tracking-widest text-white shadow-lg transition-all hover:scale-105 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #c9a84c 0%, #966e25 100%)' }}
            >
              <MessageCircle size={15} aria-hidden="true" /> Request Free Color Chart
            </button>
          </div>
        </div>

        {/* ── Room Type Navigation Pills ── */}
        <div className="flex items-center gap-2.5 overflow-x-auto pt-6 pb-2 no-scrollbar">
          {ROOM_TYPES.map((room) => {
            const isSelected = activeRoomId === room.id;
            const Icon =
              room.id === 'living-room'
                ? Sofa
                : room.id === 'master-bedroom'
                ? BedDouble
                : room.id === 'dining-kitchen'
                ? Utensils
                : room.id === 'exterior-facade'
                ? Home
                : Bath;

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => handleRoomChange(room.id)}
                aria-pressed={isSelected}
                className={`flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-2xl border text-xs font-bold tracking-wide transition-all flex-shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/20 scale-[1.02]'
                    : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{room.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Main Visualizer & Color Studio Workspace ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left / Main Column: Room Canvas */}
          <div ref={canvasSectionRef} className="lg:col-span-7 xl:col-span-8 space-y-4 scroll-mt-24">
            <RoomCanvas
              roomType={activeRoomId}
              colors={colors}
              activeSurface={activeSurface}
              onSelectSurface={setActiveSurface}
              lighting={lighting}
              onLightingChange={setLighting}
              finish={finish}
              onFinishChange={setFinish}
              onReset={handleReset}
              onRandomize={handleRandomize}
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={handleUndo}
              onRedo={handleRedo}
            />

            {/* Room Info & Tips */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/75">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300">
                  <Sparkles size={14} />
                </span>
                <span>
                  <strong>Tip:</strong> Click any room surface to paint it, or press <kbd className="px-1.5 py-0.5 rounded bg-black/40 border border-white/20 font-mono text-[10px]">Ctrl+Z</kbd> to undo.
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsSnapshotOpen(true)}
                  className="min-h-[44px] px-2 text-amber-300 font-bold hover:underline flex-shrink-0 flex items-center gap-1 cursor-pointer"
                >
                  <FileText size={13} aria-hidden="true" />
                  <span>Spec Card</span>
                </button>
                <span className="text-white/40">•</span>
                <button
                  type="button"
                  onClick={() => setIsCalcOpen(true)}
                  className="min-h-[44px] px-2 text-amber-300 font-bold hover:underline flex-shrink-0 flex items-center gap-1 cursor-pointer"
                >
                  <Calculator size={13} aria-hidden="true" />
                  <span>Yield Calc →</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Color Studio, Swatches & Mixer */}
          <div className="lg:col-span-5 xl:col-span-4 min-h-[580px] h-full">
            <ColorStudio
              activeSurface={activeSurface}
              onSelectSurface={setActiveSurface}
              colors={colors}
              onApplyColor={handleApplyColor}
              onPreviewColor={handlePreviewColor}
              onApplyHarmony={handleApplyHarmony}
              onApplyPalette={updateColorsWithHistory}
              roomName={activeRoom.name}
              onOpenCalculator={() => setIsCalcOpen(true)}
              onOpenSnapshot={() => setIsSnapshotOpen(true)}
            />
          </div>
        </div>
      </section>

      {/* ── Official Sandtex 120-Colour Interactive Chart ── */}
      <section id="sandtex-color-chart" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <DigitalColorChart
          onSelectColorForShowroom={(hex) => {
            handleApplyColor(activeSurface, hex);
            canvasSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />
      </section>

      {/* ── 3-Step Professional Painting Process ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">
            The Micmag Quality Standard
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-white font-bold">
            The 3-Step Surface System for 10+ Year Durability
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 relative overflow-hidden">
            <div className="text-3xl font-serif font-bold text-amber-400/60 mb-3">01</div>
            <h3 className="text-base font-bold text-white mb-2">Preparation & Priming</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-4">
              Apply <strong>Caplux Alkali Resisting Primer</strong> or <strong>Plaster Primer</strong> to seal porous walls and eliminate efflorescence salts.
            </p>
            <span className="text-[11px] font-mono text-amber-300">Caplux Surface Systems</span>
          </div>

          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 relative overflow-hidden">
            <div className="text-3xl font-serif font-bold text-amber-400/60 mb-3">02</div>
            <h3 className="text-base font-bold text-white mb-2">Screeding & Leveling</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-4">
              Smooth surface imperfections using <strong>Caplux Screeding Filler</strong> for glass-smooth, crack-free finish before topcoats.
            </p>
            <span className="text-[11px] font-mono text-amber-300">Caplux Screeding System</span>
          </div>

          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 relative overflow-hidden">
            <div className="text-3xl font-serif font-bold text-amber-400/60 mb-3">03</div>
            <h3 className="text-base font-bold text-white mb-2">Sandtex Luxury Topcoats</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-4">
              Apply 2 coats of <strong>Sandtex Matt</strong>, <strong>Silk Vinyl</strong>, or <strong>FineBuild</strong> for vibrant, washable, long-lasting color.
            </p>
            <span className="text-[11px] font-mono text-amber-300">Sandtex Premium Paints</span>
          </div>
        </div>
      </section>

      {/* ── Consultation CTA Banner ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div
          className="rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden border border-amber-500/30"
          style={{
            background: 'linear-gradient(135deg, #101c38 0%, #0d1526 50%, #1a0808 100%)',
          }}
        >
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="font-serif text-2xl sm:text-4xl text-white font-bold">
              Need Professional Painting & On-Site Color Matching?
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Our certified paint specialists visit your residential or commercial site in Lagos and nationwide.
              We provide free surface diagnosis, exact paint estimation, and physical color swatches.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <a
                href="https://wa.me/2347052940445?text=Hi%20Micmag!%20I%20tested%20colors%20on%20your%20Digital%20Showroom%20and%20would%20like%20to%20book%20a%20site%20visit."
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  openWhatsApp(
                    '2347052940445',
                    'Hi Micmag! I tested colors on your Digital Showroom and would like to book a site visit.'
                  );
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-xs uppercase tracking-widest text-white shadow-xl transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #25d366 0%, #128c7e 100%)' }}
              >
                <MessageCircle size={16} /> Book Site Visit on WhatsApp
              </a>
              <a
                href="tel:+2347052940445"
                className="min-h-[44px] flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-xs uppercase tracking-widest border border-white/20 text-white hover:bg-white/10 transition-all"
              >
                <Phone size={16} /> Call +234 705 294 0445
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Paint Calculator Modal ── */}
      <PaintCalculatorModal
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
        selectedColorName={activeSwatchName}
        roomName={activeRoom.name}
      />

      {/* ── Palette Snapshot & Spec Card Modal ── */}
      <PaletteSnapshotModal
        isOpen={isSnapshotOpen}
        onClose={() => setIsSnapshotOpen(false)}
        room={activeRoom}
        colors={colors}
        lighting={lighting}
        finish={finish}
      />
    </div>
  );
}
