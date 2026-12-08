import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sofa,
  BedDouble,
  Utensils,
  Home,
  Bath,
  Phone,
  MessageCircle,
  Calculator,
  Download,
  ChevronDown,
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
  ROOM_STYLE_COMBINATIONS,
  type RoomTypeId,
  type SurfaceKey,
  type LightingMode,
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

  // Lighting mode
  const [lighting, setLighting] = useState<LightingMode>('daylight');

  // Modals & Progressive Disclosure
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isSnapshotOpen, setIsSnapshotOpen] = useState(false);
  const [isChartExpanded, setIsChartExpanded] = useState(false);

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

  // Apply single color to active surface
  const handleApplyColor = (surface: SurfaceKey, hex: string) => {
    const updated = {
      ...colors,
      [surface]: hex,
    };
    updateColorsWithHistory(updated);
  };

  // Swap Main Wall (60%) and Accent Wall (30%)
  const handleSwapWalls = useCallback(() => {
    updateColorsWithHistory({
      ...colors,
      mainWall: colors.accentWall,
      accentWall: colors.mainWall,
    });
  }, [colors, updateColorsWithHistory]);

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

  // Room style combinations for the active room
  const roomCombinations = ROOM_STYLE_COMBINATIONS[activeRoomId] || [];

  const isComboActive = (combo: ColorHarmony) =>
    colors.mainWall.toLowerCase() === combo.mainWall.toLowerCase() &&
    colors.accentWall.toLowerCase() === combo.accentWall.toLowerCase() &&
    colors.ceiling.toLowerCase() === combo.ceiling.toLowerCase() &&
    colors.trim.toLowerCase() === combo.trim.toLowerCase() &&
    colors.accents.toLowerCase() === combo.accents.toLowerCase();

  // Cycle cleanly through the active room's 4 curated style combinations
  const handleNextStyle = () => {
    if (roomCombinations.length === 0) return;
    const currentIdx = roomCombinations.findIndex(isComboActive);
    const nextIdx = (currentIdx + 1) % roomCombinations.length;
    handleApplyHarmony(roomCombinations[nextIdx]);
  };

  // Active swatch name for calculator
  const activeSwatchName = findClosestSandtexColor(colors[activeSurface]).name;

  return (
    <div className="min-h-screen bg-[#070c18] text-white pt-24 pb-16 selection:bg-[#c9a84c]/20 selection:text-[#c9a84c] font-sans">
      {/* ── Compact Editorial Header & Room Underline Tabs ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/10 text-center lg:text-left">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              Room Color Studio
            </h1>
            <p className="text-sm text-white/65 mt-1 max-w-2xl">
              Explore curated Sandtex color combinations and arrange authentic shades across every surface.
            </p>
          </div>

          {/* 2 Quiet Header Utility Links */}
          <div className="flex items-center justify-center lg:justify-end gap-2.5 flex-wrap shrink-0">
            <a
              href="/Sandtex_Colour_Chart.pdf"
              download="Sandtex_Colour_Chart_Micmag.pdf"
              className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/15 text-white/85 transition-colors cursor-pointer"
              title="Download official Sandtex Colour Chart (PDF)"
            >
              <Download size={14} aria-hidden="true" />
              <span>PDF Chart</span>
            </a>
            <Link
              to="/calculator"
              className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold bg-[#0d1629] hover:bg-[#14203b] border border-[#c9a84c]/30 text-[#c9a84c] transition-colors"
            >
              <Calculator size={14} aria-hidden="true" />
              <span>Full Duplex Estimator</span>
            </Link>
          </div>
        </div>

        {/* ── Architectural Underline Room Tabs ── */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 no-scrollbar">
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
                className={`flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold tracking-wide transition-colors flex-shrink-0 border-b-2 -mb-px cursor-pointer ${
                  isSelected
                    ? 'border-[#c9a84c] text-[#c9a84c]'
                    : 'border-transparent text-white/60 hover:text-white'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{room.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Main Visualizer & Color Studio Workspace ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left / Main Column: Room Canvas + Room Style Combinations */}
          <div ref={canvasSectionRef} className="lg:col-span-7 xl:col-span-8 space-y-4 scroll-mt-24">
            <RoomCanvas
              roomType={activeRoomId}
              colors={colors}
              activeSurface={activeSurface}
              onSelectSurface={setActiveSurface}
              lighting={lighting}
              onLightingChange={setLighting}
              onSwapWalls={handleSwapWalls}
              onReset={handleReset}
              onRandomize={handleNextStyle}
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={handleUndo}
              onRedo={handleRedo}
            />

            {/* Room Style Combinations (60-30-10 Curated Strip) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-white/55 font-semibold">
                  Room Style Combinations · 60-30-10
                </span>
                <span className="text-[11px] text-white/45">
                  {activeRoom.name}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {roomCombinations.map((combo) => {
                  const active = isComboActive(combo);
                  return (
                    <button
                      key={combo.id}
                      type="button"
                      onClick={() => handleApplyHarmony(combo)}
                      aria-pressed={active}
                      className={`min-h-[44px] p-3 rounded-xl text-left transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#0d1629] border-[#c9a84c] ring-1 ring-[#c9a84c]/60'
                          : 'bg-[#0d1629]/60 border-white/10 hover:bg-[#0d1629] hover:border-white/20'
                      }`}
                    >
                      {/* Proportional 60-30-10 Color Bar */}
                      <div className="flex h-2.5 w-full rounded overflow-hidden border border-white/10 mb-2">
                        <div className="w-[60%]" style={{ backgroundColor: combo.mainWall }} title="Main Wall (60%)" />
                        <div className="w-[30%]" style={{ backgroundColor: combo.accentWall }} title="Accent Wall (30%)" />
                        <div className="w-[5%]" style={{ backgroundColor: combo.trim }} title="Trim" />
                        <div className="w-[5%]" style={{ backgroundColor: combo.accents }} title="Accents" />
                      </div>
                      <div className="text-xs font-bold text-white truncate leading-tight">
                        {combo.name}
                      </div>
                      <div className="text-[11px] text-white/55 truncate mt-0.5">
                        {combo.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Color Studio, Swatches & Arrangements */}
          <div className="lg:col-span-5 xl:col-span-4 min-h-[580px] h-full">
            <ColorStudio
              activeSurface={activeSurface}
              onSelectSurface={setActiveSurface}
              colors={colors}
              onApplyColor={handleApplyColor}
              onApplyHarmony={handleApplyHarmony}
              onApplyPalette={updateColorsWithHistory}
              roomName={activeRoom.name}
              onOpenCalculator={() => setIsCalcOpen(true)}
              onOpenSnapshot={() => setIsSnapshotOpen(true)}
            />
          </div>
        </div>
      </section>

      {/* ── Progressive Disclosure: Official Sandtex 120-Colour Chart ── */}
      <section id="sandtex-color-chart" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-[#0d1629] border border-[#c9a84c]/30 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setIsChartExpanded((prev) => !prev)}
            aria-expanded={isChartExpanded}
            aria-controls="sandtex-chart-drawer"
            className="w-full min-h-[44px] px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-white">
                Explore All 120 Official Sandtex Shades
              </h2>
              <p className="text-xs text-white/65 mt-0.5">
                6 Architectural Colour Families · Click any shade to preview in room
              </p>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-[#c9a84c] transition-transform duration-200 shrink-0 ${
                isChartExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {isChartExpanded && (
            <div id="sandtex-chart-drawer" className="border-t border-white/10 p-4 sm:p-6">
              <DigitalColorChart
                onSelectColorForShowroom={(hex) => {
                  handleApplyColor(activeSurface, hex);
                  canvasSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* ── 3-Step Professional Painting Process ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#c9a84c] mb-1.5">
            The Micmag Quality Standard
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-white font-bold">
            The 3-Step Surface System for 10+ Year Durability
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-[#0d1629]/70 border border-white/10">
            <div className="text-2xl font-serif font-bold text-[#c9a84c]/70 mb-2">01</div>
            <h3 className="text-base font-bold text-white mb-1.5">Preparation & Priming</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-3">
              Apply <strong>Caplux Alkali Resisting Primer</strong> or <strong>Plaster Primer</strong> to seal porous walls and eliminate efflorescence salts.
            </p>
            <span className="text-[11px] font-mono text-[#c9a84c]/90">Caplux Surface Systems</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0d1629]/70 border border-white/10">
            <div className="text-2xl font-serif font-bold text-[#c9a84c]/70 mb-2">02</div>
            <h3 className="text-base font-bold text-white mb-1.5">Screeding & Leveling</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-3">
              Smooth surface imperfections using <strong>Caplux Screeding Filler</strong> for glass-smooth, crack-free finish before topcoats.
            </p>
            <span className="text-[11px] font-mono text-[#c9a84c]/90">Caplux Screeding System</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0d1629]/70 border border-white/10">
            <div className="text-2xl font-serif font-bold text-[#c9a84c]/70 mb-2">03</div>
            <h3 className="text-base font-bold text-white mb-1.5">Sandtex Luxury Topcoats</h3>
            <p className="text-xs text-white/70 leading-relaxed mb-3">
              Apply 2 coats of <strong>Sandtex Matt</strong>, <strong>Silk Vinyl</strong>, or <strong>FineBuild</strong> for vibrant, washable, long-lasting color.
            </p>
            <span className="text-[11px] font-mono text-[#c9a84c]/90">Sandtex Premium Paints</span>
          </div>
        </div>
      </section>

      {/* ── Consultation CTA Banner ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="rounded-2xl bg-[#0d1629] p-6 sm:p-8 text-center border border-[#c9a84c]/25">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="font-serif text-xl sm:text-2xl text-white font-bold">
              Need Professional Painting & On-Site Color Matching?
            </h2>
            <p className="text-sm text-white/70 leading-relaxed">
              Our certified paint specialists visit residential and commercial sites in Lagos and nationwide for surface diagnosis, exact estimation, and physical swatches.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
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
                className="min-h-[44px] flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest bg-[#c9a84c] hover:bg-[#d8b85c] text-[#070c18] transition-colors"
              >
                <MessageCircle size={15} aria-hidden="true" /> Book Site Visit on WhatsApp
              </a>
              <a
                href="tel:+2347052940445"
                className="min-h-[44px] flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-xs uppercase tracking-widest border border-white/20 text-white hover:bg-white/10 transition-colors"
              >
                <Phone size={15} aria-hidden="true" /> Call +234 705 294 0445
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
        finish="matt"
      />
    </div>
  );
}
