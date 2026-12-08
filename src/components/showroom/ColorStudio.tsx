import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Palette,
  Layers,
  Search,
  Check,
  MessageCircle,
  Calculator,
  Bookmark,
  BookmarkCheck,
  Trash2,
  FileText,
  Wand2,
} from 'lucide-react';
import {
  SANDTEX_PALETTE,
  DESIGNER_HARMONIES,
  SURFACES,
  type ColorHarmony,
  type SurfaceKey,
} from '../../data/showroomData';
import {
  SANDTEX_COLOR_GROUPS,
  type SandtexColorGroup,
} from '../../data/sandtexColors';
import {
  generateHarmoniesFromBase,
  findClosestSandtexColor,
  applyArrangementPreset,
  getSmartPairings,
  type ArrangementPresetId,
} from '../../utils/colorTheory';
import { openWhatsApp } from '../../utils/whatsapp';

interface SavedRecipe {
  id: string;
  name: string;
  roomName: string;
  date: string;
  colors: Record<SurfaceKey, string>;
}

interface ColorStudioProps {
  activeSurface: SurfaceKey;
  onSelectSurface: (surface: SurfaceKey) => void;
  colors: Record<SurfaceKey, string>;
  onApplyColor: (surface: SurfaceKey, hex: string) => void;
  onPreviewColor?: (surface: SurfaceKey, hex: string) => void;
  onApplyHarmony: (harmony: ColorHarmony) => void;
  onApplyPalette?: (palette: Record<SurfaceKey, string>) => void;
  roomName: string;
  onOpenCalculator: () => void;
  onOpenSnapshot: () => void;
}

const SURFACE_SHORT_LABELS: Record<SurfaceKey, string> = {
  mainWall: 'Main 60%',
  accentWall: 'Accent 30%',
  ceiling: 'Ceiling',
  trim: 'Trim',
  accents: 'Accents 10%',
};

const ARRANGEMENT_PRESETS: Array<{
  id: ArrangementPresetId;
  label: string;
  desc: string;
}> = [
  { id: 'swap-walls', label: 'Swap Main ↔ Accent', desc: 'Flip 60% wall & 30% feature shade' },
  { id: 'color-drenched', label: 'Color-Drenched', desc: 'Cohesive tonal wrap across walls & ceiling' },
  { id: 'contrast-trim', label: 'Contrast Trim', desc: 'Deep architectural moulding against light walls' },
  { id: 'calm-balance', label: 'Calm 60-30-10', desc: 'Airy neutrals with focused feature depth' },
];

type TabMode = 'swatches' | 'arrangements' | 'saved';

export default function ColorStudio({
  activeSurface,
  onSelectSurface,
  colors,
  onApplyColor,
  onApplyHarmony,
  onApplyPalette,
  roomName,
  onOpenCalculator,
  onOpenSnapshot,
}: ColorStudioProps) {
  const [tab, setTab] = useState<TabMode>('swatches');
  const [selectedGroup, setSelectedGroup] = useState<SandtexColorGroup>('Blues');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [recipeNameInput, setRecipeNameInput] = useState<string>('');
  const [showSaveToast, setShowSaveToast] = useState(false);

  // Load saved recipes from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('micmag_saved_recipes');
      if (stored) {
        setSavedRecipes(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save recipe
  const handleSaveRecipe = () => {
    const name = recipeNameInput.trim() || `${roomName} Design ${savedRecipes.length + 1}`;
    const newRecipe: SavedRecipe = {
      id: `recipe-${Date.now()}`,
      name,
      roomName,
      date: new Date().toLocaleDateString(),
      colors: { ...colors },
    };
    const updated = [newRecipe, ...savedRecipes];
    setSavedRecipes(updated);
    try {
      localStorage.setItem('micmag_saved_recipes', JSON.stringify(updated));
    } catch {
      // ignore
    }
    setRecipeNameInput('');
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2500);
  };

  const handleDeleteRecipe = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedRecipes.filter((r) => r.id !== id);
    setSavedRecipes(updated);
    try {
      localStorage.setItem('micmag_saved_recipes', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Find active swatch metadata
  const currentActiveHex = colors[activeSurface].toLowerCase();
  const activeSwatch = useMemo(() => {
    return (
      SANDTEX_PALETTE.find((s) => s.hex.toLowerCase() === currentActiveHex) ||
      findClosestSandtexColor(colors[activeSurface])
    );
  }, [currentActiveHex, colors, activeSurface]);

  // Generated dynamic color theory harmonies based on the currently selected paint color
  const dynamicHarmonies = useMemo(() => {
    return generateHarmoniesFromBase(colors[activeSurface]);
  }, [colors, activeSurface]);

  // Recommended official Sandtex pairing swatches tailored to the active surface color
  const smartPairings = useMemo(() => {
    return getSmartPairings(colors[activeSurface]);
  }, [colors, activeSurface]);

  // Apply an atomic 5-surface palette cleanly
  const applyPaletteSafely = (palette: Record<SurfaceKey, string>, label: string) => {
    if (onApplyPalette) {
      onApplyPalette(palette);
    } else {
      onApplyHarmony({
        id: `palette-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: label,
        tagline: '',
        description: '',
        tags: [],
        ...palette,
      });
    }
  };

  // Filter swatches: 2-tier interaction
  // If searching: search across all 120 colors; otherwise show the 20 shades of the selected group
  const filteredSwatches = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return SANDTEX_PALETTE.filter((s) => {
        return (
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
        );
      });
    }
    return SANDTEX_PALETTE.filter((s) => s.category === selectedGroup);
  }, [selectedGroup, searchQuery]);

  // Inquire active palette on WhatsApp
  const handleWhatsAppInquiry = () => {
    const activeInfo = SURFACES.find((s) => s.key === activeSurface);
    const text =
      `*MICMAG DIGITAL SHOWROOM SPECIFICATION*\n` +
      `===================================\n` +
      `Room Type: ${roomName}\n\n` +
      `🎨 *Paint Palette Spec:*\n` +
      `• Main Wall: ${findClosestSandtexColor(colors.mainWall).name} (${colors.mainWall})\n` +
      `• Accent Feature: ${findClosestSandtexColor(colors.accentWall).name} (${colors.accentWall})\n` +
      `• Ceiling: ${findClosestSandtexColor(colors.ceiling).name} (${colors.ceiling})\n` +
      `• Mouldings/Trim: ${findClosestSandtexColor(colors.trim).name} (${colors.trim})\n\n` +
      `📋 *Active Focus:* ${activeSwatch.name} (${activeSwatch.code}) for ${activeInfo?.label}\n` +
      `  Recommended Finish: ${activeInfo?.recommendedFinish}\n\n` +
      `Could you please confirm availability and provide a direct quote for supply/application?`;

    openWhatsApp('2347052940445', text);
  };

  return (
    <div className="bg-[#0d1629] border border-white/10 rounded-2xl overflow-hidden flex flex-col h-full shadow-2xl text-left select-none">
      {/* ── Architectural Underline Studio Tabs ── */}
      <div className="flex items-center bg-[#09101f] border-b border-white/10 px-3">
        <button
          type="button"
          onClick={() => setTab('swatches')}
          className={`flex-1 flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
            tab === 'swatches'
              ? 'border-[#c9a84c] text-[#c9a84c]'
              : 'border-transparent text-white/60 hover:text-white'
          }`}
        >
          <Palette size={14} aria-hidden="true" />
          <span>Pick Color</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('arrangements')}
          className={`flex-1 flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
            tab === 'arrangements'
              ? 'border-[#c9a84c] text-[#c9a84c]'
              : 'border-transparent text-white/60 hover:text-white'
          }`}
        >
          <Layers size={14} aria-hidden="true" />
          <span>Arrangements</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`flex-1 flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px relative cursor-pointer ${
            tab === 'saved'
              ? 'border-[#c9a84c] text-[#c9a84c]'
              : 'border-transparent text-white/60 hover:text-white'
          }`}
        >
          <Bookmark size={14} aria-hidden="true" />
          <span>Saved</span>
          {savedRecipes.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#c9a84c] text-[#070c18] text-[9px] font-bold flex items-center justify-center">
              {savedRecipes.length}
            </span>
          )}
        </button>
      </div>

      {/* ── Slim Surface Target Selector ── */}
      <div className="px-3.5 py-2 bg-[#09101f]/60 border-b border-white/10">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="group" aria-label="Target room surface">
          {SURFACES.map((surface) => {
            const isSelected = activeSurface === surface.key;
            return (
              <button
                key={surface.key}
                type="button"
                onClick={() => onSelectSurface(surface.key)}
                aria-pressed={isSelected}
                className={`flex items-center gap-1.5 px-2.5 min-h-[44px] rounded-lg text-[11px] font-semibold transition-colors flex-shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#c9a84c]/15 text-[#c9a84c] ring-1 ring-[#c9a84c]/50'
                    : 'bg-transparent text-white/65 hover:text-white hover:bg-white/5'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                  style={{ backgroundColor: colors[surface.key] }}
                />
                <span>{SURFACE_SHORT_LABELS[surface.key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Tab Content Body ── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* TAB 1: CURATED SWATCHES (2-Tier Official Sandtex Palette) */}
        {tab === 'swatches' && (
          <div className="space-y-4">
            {/* Full-Width Search Input */}
            <div className="relative w-full">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/55" />
              <input
                type="text"
                aria-label="Search 120 Sandtex colors"
                placeholder="Search 120 colors (e.g. Lekki Red, Navy Blue)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-9 pr-10 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/50 focus:outline-none focus:border-[#c9a84c]/70"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear color search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-white/60 hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* ── TIER 1: The 6 Main Color Groups ── */}
            {!searchQuery && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {SANDTEX_COLOR_GROUPS.map((grp) => {
                  const isSelected = selectedGroup === grp.group;
                  return (
                    <button
                      key={grp.group}
                      type="button"
                      onClick={() => setSelectedGroup(grp.group)}
                      aria-pressed={isSelected}
                      className={`p-2 min-h-[44px] rounded-xl flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#c9a84c]/15 text-[#c9a84c] ring-1 ring-[#c9a84c]'
                          : 'bg-white/[0.03] text-white/70 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      <div
                        className="w-4 h-4 rounded-full border border-white/25 mb-1 shadow-sm"
                        style={{ backgroundColor: grp.sampleHex }}
                      />
                      <span className="text-[11px] font-semibold truncate w-full leading-tight">
                        {grp.label}
                      </span>
                      <span className="text-[9px] text-white/50 font-mono">
                        {grp.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* ── TIER 2: The 20 Shades Grid ── */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] text-white/75">
                <span className="font-semibold text-white/90">
                  {searchQuery ? `Search Results (${filteredSwatches.length})` : `${selectedGroup} Shades (${filteredSwatches.length})`}
                </span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[290px] overflow-y-auto pr-1">
                {filteredSwatches.map((swatch) => {
                  const isSelected = colors[activeSurface].toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <motion.button
                      key={swatch.id}
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onApplyColor(activeSurface, swatch.hex)}
                      className={`group relative flex flex-col items-center p-2 min-h-[44px] rounded-xl transition-colors text-center cursor-pointer ${
                        isSelected
                          ? 'bg-white/10 ring-1 ring-[#c9a84c] shadow-sm'
                          : 'bg-white/[0.03] hover:bg-white/[0.08]'
                      }`}
                    >
                      <div
                        className="relative w-full aspect-square rounded-lg shadow-inner border border-white/15 mb-1.5"
                        style={{ backgroundColor: swatch.hex }}
                      >
                        {isSelected && (
                          <div className="absolute inset-0 flex items-center justify-center text-white drop-shadow">
                            <Check size={14} strokeWidth={3} />
                          </div>
                        )}
                      </div>
                      <span className="text-[10.5px] font-semibold text-white truncate w-full leading-tight">
                        {swatch.name}
                      </span>
                      <span className="text-[8.5px] text-white/45 font-mono uppercase mt-0.5">
                        {swatch.code}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {filteredSwatches.length === 0 && (
                <div className="py-8 text-center text-white/50 text-xs">
                  No Sandtex colors found matching "{searchQuery}".
                </div>
              )}
            </div>

            {/* ── Recommended Pairings Row ── */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-white/85">Recommended Pairings</span>
                <span className="text-[10px] text-white/50">1-click surface match</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {smartPairings.map((pairing) => {
                  const isApplied =
                    colors[pairing.targetSurface].toLowerCase() === pairing.swatch.hex.toLowerCase();
                  return (
                    <button
                      key={pairing.targetSurface}
                      type="button"
                      onClick={() => onApplyColor(pairing.targetSurface, pairing.swatch.hex)}
                      aria-label={`Apply ${pairing.swatch.name} to ${SURFACE_SHORT_LABELS[pairing.targetSurface]}`}
                      className={`flex items-center gap-2.5 p-2 min-h-[44px] rounded-xl text-left transition-colors cursor-pointer ${
                        isApplied
                          ? 'bg-[#c9a84c]/15 ring-1 ring-[#c9a84c]/60'
                          : 'bg-white/[0.03] hover:bg-white/[0.07]'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-lg border border-white/20 shrink-0 shadow-inner"
                        style={{ backgroundColor: pairing.swatch.hex }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-semibold text-white truncate leading-tight">
                          {pairing.swatch.name}
                        </span>
                        <span className="block text-[9.5px] text-white/55 truncate">
                          {pairing.role} · {SURFACE_SHORT_LABELS[pairing.targetSurface]}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ARRANGEMENTS & COLOR HARMONY ENGINE */}
        {tab === 'arrangements' && (
          <div className="space-y-5">
            {/* Arrangement Patterns */}
            <div className="pb-4 border-b border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/55 font-semibold">
                  Arrangement Patterns
                </span>
                <span className="text-[10px] text-[#c9a84c]">Official Sandtex</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ARRANGEMENT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      applyPaletteSafely(
                        applyArrangementPreset(colors, preset.id),
                        preset.label
                      )
                    }
                    className="p-2.5 min-h-[44px] rounded-xl bg-white/[0.03] hover:bg-white/[0.08] hover:ring-1 hover:ring-[#c9a84c]/50 text-left transition-all cursor-pointer"
                  >
                    <span className="block text-xs font-semibold text-white leading-tight">
                      {preset.label}
                    </span>
                    <span className="block text-[10px] text-white/55 mt-0.5 leading-snug">
                      {preset.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Generated Harmonies from Active Swatch */}
            <div className="pb-4 border-b border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-[#c9a84c] font-semibold text-xs">
                <Wand2 size={14} aria-hidden="true" />
                <span>Color Science Harmonies for {activeSwatch.name}</span>
              </div>
              <p className="text-[11.5px] text-white/60">
                Authentic Sandtex combinations balanced from your active shade:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {Object.entries(dynamicHarmonies).map(([key, h]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const palette: Record<SurfaceKey, string> = {
                        mainWall: h.mainWall,
                        accentWall: h.accentWall,
                        ceiling: h.ceiling,
                        trim: h.trim,
                        accents: h.accents,
                      };
                      applyPaletteSafely(palette, h.name);
                    }}
                    className="p-3 min-h-[44px] rounded-xl bg-white/[0.03] hover:bg-white/[0.07] hover:ring-1 hover:ring-[#c9a84c]/50 text-left transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-white group-hover:text-[#c9a84c] capitalize">
                        {key} Scheme
                      </span>
                      <span className="text-[9px] font-mono text-[#c9a84c]/80 uppercase">Apply All</span>
                    </div>
                    <div className="flex h-2.5 rounded overflow-hidden border border-white/10">
                      <div className="w-[45%]" style={{ backgroundColor: h.mainWall }} />
                      <div className="w-[25%]" style={{ backgroundColor: h.accentWall }} />
                      <div className="w-[12%]" style={{ backgroundColor: h.ceiling }} />
                      <div className="w-[10%]" style={{ backgroundColor: h.trim }} />
                      <div className="w-[8%]" style={{ backgroundColor: h.accents }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* All-Room Signature Palettes */}
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 block font-semibold">
                All-Room Signature Palettes
              </span>

              {DESIGNER_HARMONIES.map((harmony) => (
                <div
                  key={harmony.id}
                  className="p-3.5 rounded-xl bg-white/[0.03] border-b border-white/10 hover:bg-white/[0.06] transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-serif text-sm font-bold text-white">{harmony.name}</h4>
                      <p className="text-[11px] text-[#c9a84c] font-medium">{harmony.tagline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplyHarmony(harmony)}
                      className="px-3 min-h-[44px] py-1.5 rounded-lg bg-[#c9a84c] hover:bg-[#d8b85c] text-[#070c18] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                    >
                      Apply Palette
                    </button>
                  </div>

                  <p className="text-xs text-white/60 leading-relaxed">{harmony.description}</p>

                  <div className="flex h-4 rounded-md overflow-hidden border border-white/10">
                    <div className="w-[60%]" style={{ backgroundColor: harmony.mainWall }} title="Main Wall (60%)" />
                    <div className="w-[30%]" style={{ backgroundColor: harmony.accentWall }} title="Accent Wall (30%)" />
                    <div className="w-[5%]" style={{ backgroundColor: harmony.trim }} title="Trim" />
                    <div className="w-[5%]" style={{ backgroundColor: harmony.accents }} title="Accents" />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {harmony.tags.map((t) => (
                      <span key={t} className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/55">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SAVED CLIENT PALETTES */}
        {tab === 'saved' && (
          <div className="space-y-4">
            <div className="pb-4 border-b border-white/10 space-y-2.5">
              <label
                htmlFor="saved-scheme-name"
                className="text-[10px] font-mono uppercase tracking-wider text-white/60 block font-semibold"
              >
                Save Current 5-Color Scheme
              </label>
              <div className="flex gap-2">
                <input
                  id="saved-scheme-name"
                  type="text"
                  placeholder="Scheme name (e.g. Master Bedroom Option A)..."
                  value={recipeNameInput}
                  onChange={(e) => setRecipeNameInput(e.target.value)}
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/50 focus:outline-none focus:border-[#c9a84c]"
                />
                <button
                  type="button"
                  onClick={handleSaveRecipe}
                  className="px-4 min-h-[44px] py-2 rounded-xl bg-[#c9a84c] hover:bg-[#d8b85c] text-[#070c18] text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Save
                </button>
              </div>
              {showSaveToast && (
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <BookmarkCheck size={13} /> Scheme saved successfully!
                </span>
              )}
            </div>

            <div className="space-y-2">
              {savedRecipes.length === 0 ? (
                <div className="py-8 text-center text-white/55 text-xs">
                  No schemes saved yet. Mix your colors and save your favorites above.
                </div>
              ) : (
                savedRecipes.map((recipe) => (
                  <div
                    key={recipe.id}
                    className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors group flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (onApplyPalette) {
                          onApplyPalette(recipe.colors);
                        } else {
                          onApplyHarmony({
                            id: recipe.id,
                            name: recipe.name,
                            tagline: '',
                            description: '',
                            tags: [],
                            ...recipe.colors,
                          });
                        }
                      }}
                      className="flex-1 text-left min-h-[44px] cursor-pointer"
                    >
                      <h4 className="text-xs font-semibold text-white group-hover:text-[#c9a84c]">
                        {recipe.name}
                      </h4>
                      <span className="text-[10px] text-white/55 font-mono block">
                        {recipe.roomName} • {recipe.date}
                      </span>

                      <div className="flex gap-1 mt-2 h-3.5 w-32 rounded overflow-hidden">
                        <div className="flex-1" style={{ backgroundColor: recipe.colors.mainWall }} />
                        <div className="flex-1" style={{ backgroundColor: recipe.colors.accentWall }} />
                        <div className="flex-1" style={{ backgroundColor: recipe.colors.ceiling }} />
                        <div className="flex-1" style={{ backgroundColor: recipe.colors.trim }} />
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete saved scheme ${recipe.name}`}
                      onClick={(e) => handleDeleteRecipe(recipe.id, e)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-white/55 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Consolidated Pinned Shade & Action Footer ── */}
      <div className="shrink-0 bg-[#09101f] border-t border-white/10 p-4 space-y-3">
        {/* Line 1: Compact Active Swatch Readout */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg border border-white/25 shadow-inner shrink-0"
            style={{ backgroundColor: activeSwatch.hex }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#c9a84c]">
                {SURFACE_SHORT_LABELS[activeSurface]}
              </span>
              <span className="text-white/30">·</span>
              <span className="text-xs font-bold text-white truncate">{activeSwatch.name}</span>
            </div>
            <p className="text-[11px] text-white/60 truncate">
              <span className="font-mono">{activeSwatch.code}</span> • {activeSwatch.category} · {activeSwatch.productLine} · Caplux Alkali Primer
            </p>
          </div>
        </div>

        {/* Line 2: Canonical Action Footer */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenSnapshot}
              aria-label="Open Room Palette Specification Card"
              className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white/85 transition-colors cursor-pointer"
            >
              <FileText size={14} aria-hidden="true" />
              <span>Spec Card</span>
            </button>
            <button
              type="button"
              onClick={onOpenCalculator}
              aria-label="Open Paint Yield Calculator"
              className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white/85 transition-colors cursor-pointer"
            >
              <Calculator size={14} aria-hidden="true" />
              <span>Yield Calc</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleWhatsAppInquiry}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.99] cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #25d366 0%, #128c7e 100%)' }}
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>Inquire Palette on WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
