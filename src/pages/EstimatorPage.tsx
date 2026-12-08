import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Download,
  Droplets,
  Layers,
  Lock,
  MessageSquare,
  Minus,
  Paintbrush,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { usePageMeta } from '../utils/usePageMeta';
import { openWhatsApp } from '../utils/whatsapp';
import { FITTINGS_PRODUCTS } from '../data/productsData';
import {
  SANDTEX_COLOR_GROUPS,
  SandtexColor,
  SandtexColorGroup,
  getColorsByGroup,
} from '../data/sandtexColors';

type EstimatorScope = 'both' | 'paint' | 'roca';
type SurfaceCondition = 'new_build' | 'repaint' | 'coastal_damp';

interface BuildingPreset {
  id: string;
  label: string;
  subtitle: string;
  interiorSqm: number;
  exteriorSqm: number;
}

interface FinishOption {
  id: string;
  name: string;
  spreadRate: number;
  coats: number;
  packLiters: number;
  badge: string;
}

interface BoqLineItem {
  category: 'Sandtex Paint' | 'Caplux Prep' | 'Roca Sanitary';
  name: string;
  spec: string;
  quantity: number;
  unitLabel: string;
}

const BUILDING_PRESETS: BuildingPreset[] = [
  { id: '2-bed', label: '2-Bedroom Flat', subtitle: '280 m² Int · 120 m² Ext', interiorSqm: 280, exteriorSqm: 120 },
  { id: '3-bed', label: '3-Bedroom Flat / Terrace', subtitle: '420 m² Int · 210 m² Ext', interiorSqm: 420, exteriorSqm: 210 },
  { id: '4-bed', label: '4-Bedroom Duplex', subtitle: '650 m² Int · 380 m² Ext', interiorSqm: 650, exteriorSqm: 380 },
  { id: '5-bed', label: '5-Bedroom Detached + BQ', subtitle: '880 m² Int · 540 m² Ext', interiorSqm: 880, exteriorSqm: 540 },
  { id: 'custom', label: 'Custom Project Area', subtitle: 'Enter exact m²', interiorSqm: 500, exteriorSqm: 300 },
];

const INTERIOR_FINISHES: FinishOption[] = [
  { id: 'vme', name: 'Sandtex VME (Vinyl Matt Emulsion) 20L', spreadRate: 9, coats: 2, packLiters: 20, badge: '8–10 m²/L' },
  { id: 'satin', name: 'Sandtex Satin 20L', spreadRate: 13, coats: 2, packLiters: 20, badge: '12–14 m²/L' },
  { id: 'trade-int', name: 'Sandtex Trade Smooth 20L', spreadRate: 15, coats: 2, packLiters: 20, badge: '14–16 m²/L' },
];

const EXTERIOR_FINISHES: FinishOption[] = [
  { id: 'matt-ext', name: 'Sandtex Matt (Smooth & Tough Exterior) 20L', spreadRate: 3.0, coats: 2, packLiters: 20, badge: '2.5–3.5 m²/L' },
  { id: 'trade-ext', name: 'Sandtex Trade Smooth 20L', spreadRate: 15, coats: 2, packLiters: 20, badge: '14–16 m²/L' },
  { id: 'finebuild-ext', name: 'Sandtex Finebuild 20L', spreadRate: 1.25, coats: 1, packLiters: 20, badge: '1–1.5 m²/L' },
];

const ROCA_PRESET_GUEST: Record<string, number> = {
  'Roca Wall Hung Water Closet': 1,
  'Roca Concealed Cistern & Flush Plate': 1,
  'Roca Counter Top Basin': 1,
  'Roca Taps & Mixers': 1,
  'Roca Bathroom Accessories': 1,
};

const ROCA_PRESET_DUPLEX: Record<string, number> = {
  'Roca Wall Hung Water Closet': 3,
  'Roca Concealed Cistern & Flush Plate': 3,
  'Roca Close Coupled WC': 2,
  'Roca Pedestal Basin': 2,
  'Roca Counter Top Basin': 2,
  'Roca Vessel Basin': 1,
  'Roca Taps & Mixers': 5,
  'Roca Bathroom Accessories': 5,
};

const BRANCHES = [
  'Oworonshoki (Headquarters Depot)',
  'Lekki Phase 1 (Sedona Island Store)',
  'Sangotedo (Island Store)',
  'Alakija Store',
  'Ikorodu Store',
  'Ogombo Store',
  'Bogije Store',
];

function calcContainers(area: number, coats: number, wasteFactor: number, spreadRate: number, packLiters: number): number {
  if (area <= 0) return 0;
  return Math.ceil((area * coats * wasteFactor) / (spreadRate * packLiters));
}

function SandtexTwoTierPicker({
  label,
  selectedColor,
  onSelect,
}: {
  label: string;
  selectedColor: SandtexColor | null;
  onSelect: (color: SandtexColor | null) => void;
}) {
  const [activeGroup, setActiveGroup] = useState<SandtexColorGroup | null>(null);
  const shades = useMemo(() => (activeGroup ? getColorsByGroup(activeGroup) : []), [activeGroup]);

  return (
    <div className="bg-neutral-50/90 border border-neutral-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500 block">
            {label}
          </span>
          {selectedColor ? (
            <div className="flex items-center gap-2 mt-1">
              <span
                className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: selectedColor.hex }}
              />
              <span className="text-xs font-bold text-neutral-900">
                {selectedColor.name}{' '}
                <span className="font-mono text-[10px] text-neutral-500">({selectedColor.code})</span>
              </span>
            </div>
          ) : (
            <span className="text-xs text-neutral-500">Optional — choose a colour group first</span>
          )}
        </div>
        {selectedColor && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="min-h-[44px] px-3 inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-neutral-600 hover:text-brand-red cursor-pointer rounded-lg hover:bg-neutral-200/60"
          >
            Clear
          </button>
        )}
      </div>

      {!activeGroup ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SANDTEX_COLOR_GROUPS.map((g) => (
            <button
              key={g.group}
              type="button"
              onClick={() => setActiveGroup(g.group)}
              className="group flex items-center gap-2.5 p-2.5 rounded-lg bg-white border border-neutral-200 hover:border-amber-500 transition-all text-left cursor-pointer shadow-xs"
            >
              <span
                className="w-6 h-6 rounded-md border border-black/10 shrink-0"
                style={{ backgroundColor: g.sampleHex }}
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-neutral-900 block truncate group-hover:text-amber-700">
                  {g.label}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">{g.count} shades</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveGroup(null)}
              className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#1a2c5b] hover:text-amber-700 cursor-pointer rounded-lg hover:bg-neutral-200/50"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All 6 Colour Groups</span>
            </button>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              {activeGroup} ({shades.length})
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5 max-h-48 overflow-y-auto pr-1">
            {shades.map((c) => {
              const isSelected = selectedColor?.code === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onSelect(c)}
                  title={`${c.name} (${c.code})`}
                  className={`p-1.5 rounded-lg border text-left transition-all cursor-pointer bg-white ${
                    isSelected ? 'border-amber-600 ring-2 ring-amber-400/50' : 'border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  <div
                    className="w-full h-6 rounded border border-black/10 mb-1"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className="block text-[9.5px] font-bold text-neutral-800 truncate">{c.name}</span>
                  <span className="block text-[8.5px] font-mono text-neutral-600">{c.code}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function EstimatorPage() {
  usePageMeta({
    title: 'Duplex Paint & Roca Bathroom Estimator | Micmag Homes & Fittings Lagos',
    description:
      'Calculate exact 20L Sandtex paint drums, Caplux surface prep primers, and Roca sanitary ware fixture schedules for your Lagos duplex or project.',
    ogTitle: 'Duplex Paint & Roca Bathroom Estimator | Micmag Homes & Fittings',
  });

  // Scope state
  const [scope, setScope] = useState<EstimatorScope>('both');

  // Paint estimator state
  const [presetId, setPresetId] = useState<string>('4-bed');
  const [interiorSqm, setInteriorSqm] = useState<number>(650);
  const [exteriorSqm, setExteriorSqm] = useState<number>(380);
  const [surfaceCondition, setSurfaceCondition] = useState<SurfaceCondition>('new_build');
  const [includeCoastalFinebuild, setIncludeCoastalFinebuild] = useState<boolean>(true);
  const [interiorFinishId, setInteriorFinishId] = useState<string>('vme');
  const [exteriorFinishId, setExteriorFinishId] = useState<string>('matt-ext');
  const [includeBuffer, setIncludeBuffer] = useState<boolean>(true);
  const [interiorShade, setInteriorShade] = useState<SandtexColor | null>(null);
  const [exteriorShade, setExteriorShade] = useState<SandtexColor | null>(null);

  // Roca estimator state
  const [rocaQuantities, setRocaQuantities] = useState<Record<string, number>>(ROCA_PRESET_DUPLEX);

  // Lead gate & BOQ unlock state
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [targetBranch, setTargetBranch] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [copied, setCopied] = useState(false);

  const includePaint = scope === 'both' || scope === 'paint';
  const includeRoca = scope === 'both' || scope === 'roca';

  const handleSelectPreset = (preset: BuildingPreset) => {
    setPresetId(preset.id);
    if (preset.id !== 'custom') {
      setInteriorSqm(preset.interiorSqm);
      setExteriorSqm(preset.exteriorSqm);
    }
  };

  const updateRocaQty = (name: string, delta: number) => {
    setRocaQuantities((prev) => {
      const next = Math.max(0, (prev[name] || 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[name];
      else copy[name] = next;
      return copy;
    });
  };

  const applyRocaPreset = (preset: Record<string, number>) => {
    setRocaQuantities({ ...preset });
  };

  const selectedInteriorFinish = useMemo(
    () => INTERIOR_FINISHES.find((f) => f.id === interiorFinishId) || INTERIOR_FINISHES[0],
    [interiorFinishId]
  );

  const selectedExteriorFinish = useMemo(
    () => EXTERIOR_FINISHES.find((f) => f.id === exteriorFinishId) || EXTERIOR_FINISHES[0],
    [exteriorFinishId]
  );

  // Calculations
  const { boqItems, totalSandtexDrums, totalCapluxContainers, totalRocaUnits, totalAreaSqm } = useMemo(() => {
    const items: BoqLineItem[] = [];
    const safeInt = includePaint ? Math.max(0, Number(interiorSqm) || 0) : 0;
    const safeExt = includePaint ? Math.max(0, Number(exteriorSqm) || 0) : 0;
    const totalArea = safeInt + safeExt;
    const wasteFactor = includeBuffer ? 1.1 : 1.0;

    let sandtexDrums = 0;
    let capluxContainers = 0;

    if (includePaint && totalArea > 0) {
      // Caplux preparation rules
      if (surfaceCondition === 'new_build') {
        const screedingDrums = calcContainers(safeInt, 1, wasteFactor, 2.0, 20);
        const alkaliTins = calcContainers(totalArea, 1, wasteFactor, 11.0, 4);
        if (screedingDrums > 0) {
          items.push({
            category: 'Caplux Prep',
            name: 'Caplux Screeding Filler 20L',
            spec: `Interior prep (${safeInt} m² · ~2.0 m²/L)`,
            quantity: screedingDrums,
            unitLabel: screedingDrums === 1 ? '20L Drum' : '20L Drums',
          });
          capluxContainers += screedingDrums;
        }
        if (alkaliTins > 0) {
          items.push({
            category: 'Caplux Prep',
            name: 'Caplux Alkali Resisting Primer 4L',
            spec: `Fresh plaster sealer (${totalArea} m² · ~11 m²/L)`,
            quantity: alkaliTins,
            unitLabel: alkaliTins === 1 ? '4L Tin' : '4L Tins',
          });
          capluxContainers += alkaliTins;
        }
      } else if (surfaceCondition === 'repaint') {
        const spotArea = Math.round(totalArea * 0.3);
        const spotTins = calcContainers(spotArea, 1, wasteFactor, 11.0, 4);
        if (spotTins > 0) {
          items.push({
            category: 'Caplux Prep',
            name: 'Caplux Alkali Resisting Primer 4L',
            spec: `Spot priming (30% = ${spotArea} m² · ~11 m²/L)`,
            quantity: spotTins,
            unitLabel: spotTins === 1 ? '4L Tin' : '4L Tins',
          });
          capluxContainers += spotTins;
        }
      } else if (surfaceCondition === 'coastal_damp') {
        const alkaliTins = calcContainers(totalArea, 1, wasteFactor, 11.0, 4);
        if (alkaliTins > 0) {
          items.push({
            category: 'Caplux Prep',
            name: 'Caplux Alkali Resisting Primer 4L',
            spec: `Full damp/alkali shield (${totalArea} m² · ~11 m²/L)`,
            quantity: alkaliTins,
            unitLabel: alkaliTins === 1 ? '4L Tin' : '4L Tins',
          });
          capluxContainers += alkaliTins;
        }
        if (includeCoastalFinebuild && safeExt > 0 && exteriorFinishId !== 'finebuild-ext') {
          const finebuildDrums = calcContainers(safeExt, 1, wasteFactor, 1.25, 20);
          if (finebuildDrums > 0) {
            items.push({
              category: 'Sandtex Paint',
              name: 'Sandtex Finebuild 20L (Textured Basecoat)',
              spec: `Exterior hairline crack shield (${safeExt} m² · 1.25 m²/L)`,
              quantity: finebuildDrums,
              unitLabel: finebuildDrums === 1 ? '20L Drum' : '20L Drums',
            });
            sandtexDrums += finebuildDrums;
          }
        }
      }

      // Interior Sandtex topcoat
      if (safeInt > 0) {
        const intDrums = calcContainers(
          safeInt,
          selectedInteriorFinish.coats,
          wasteFactor,
          selectedInteriorFinish.spreadRate,
          selectedInteriorFinish.packLiters
        );
        const shadeText = interiorShade ? ` · Shade: ${interiorShade.name} (${interiorShade.code})` : '';
        items.push({
          category: 'Sandtex Paint',
          name: selectedInteriorFinish.name,
          spec: `Interior ${safeInt} m² × ${selectedInteriorFinish.coats} coats (${selectedInteriorFinish.badge})${shadeText}`,
          quantity: intDrums,
          unitLabel: intDrums === 1 ? '20L Drum' : '20L Drums',
        });
        sandtexDrums += intDrums;
      }

      // Exterior Sandtex topcoat
      if (safeExt > 0) {
        const extDrums = calcContainers(
          safeExt,
          selectedExteriorFinish.coats,
          wasteFactor,
          selectedExteriorFinish.spreadRate,
          selectedExteriorFinish.packLiters
        );
        const shadeText = exteriorShade ? ` · Shade: ${exteriorShade.name} (${exteriorShade.code})` : '';
        items.push({
          category: 'Sandtex Paint',
          name: selectedExteriorFinish.name,
          spec: `Exterior ${safeExt} m² × ${selectedExteriorFinish.coats} coat${selectedExteriorFinish.coats > 1 ? 's' : ''} (${selectedExteriorFinish.badge})${shadeText}`,
          quantity: extDrums,
          unitLabel: extDrums === 1 ? '20L Drum' : '20L Drums',
        });
        sandtexDrums += extDrums;
      }
    }

    let rocaUnits = 0;
    if (includeRoca) {
      FITTINGS_PRODUCTS.forEach((p) => {
        const qty = rocaQuantities[p.name] || 0;
        if (qty > 0) {
          items.push({
            category: 'Roca Sanitary',
            name: p.name,
            spec: p.tag,
            quantity: qty,
            unitLabel: qty === 1 ? 'Unit / Set' : 'Units / Sets',
          });
          rocaUnits += qty;
        }
      });
    }

    return {
      boqItems: items,
      totalSandtexDrums: sandtexDrums,
      totalCapluxContainers: capluxContainers,
      totalRocaUnits: rocaUnits,
      totalAreaSqm: totalArea,
    };
  }, [
    includePaint,
    includeRoca,
    interiorSqm,
    exteriorSqm,
    includeBuffer,
    surfaceCondition,
    includeCoastalFinebuild,
    exteriorFinishId,
    selectedInteriorFinish,
    selectedExteriorFinish,
    interiorShade,
    exteriorShade,
    rocaQuantities,
  ]);

  const boqPlainText = useMemo(() => {
    const presetLabel = BUILDING_PRESETS.find((p) => p.id === presetId)?.label || 'Custom Project';
    const lines: string[] = [
      'MICMAG HOMES & FITTINGS — ESTIMATED BILL OF QUANTITIES (BOQ)',
      `Project Scope: ${scope === 'both' ? 'Sandtex Paint & Roca Sanitary Suite' : scope === 'paint' ? 'Sandtex Paint & Caplux Prep' : 'Roca Bathroom Suites'}`,
    ];

    if (includePaint) {
      lines.push(`Building Profile: ${presetLabel} (${interiorSqm} m² Interior / ${exteriorSqm} m² Exterior)`);
      lines.push(
        `Surface Condition: ${
          surfaceCondition === 'new_build'
            ? 'New Build / Fresh Plaster'
            : surfaceCondition === 'repaint'
            ? 'Repainting Existing Walls'
            : 'Coastal / Damp-Prone Zone'
        } | Buffer: ${includeBuffer ? '+10% included' : 'None'}`
      );
      if (interiorShade) lines.push(`Interior Shade: ${interiorShade.name} (${interiorShade.code})`);
      if (exteriorShade) lines.push(`Exterior Shade: ${exteriorShade.name} (${exteriorShade.code})`);
    }

    lines.push('', '--- ITEMIZED SCHEDULE ---');
    boqItems.forEach((item, i) => {
      lines.push(`${i + 1}. [${item.category}] ${item.name} — ${item.quantity} ${item.unitLabel} (${item.spec})`);
    });

    if (targetBranch) lines.push('', `Preferred Lagos Store: ${targetBranch}`);
    lines.push('Note: Requesting live CAP Plc depot & Roca stock pricing from Micmag.');
    return lines.join('\n');
  }, [
    presetId,
    scope,
    includePaint,
    interiorSqm,
    exteriorSqm,
    surfaceCondition,
    includeBuffer,
    interiorShade,
    exteriorShade,
    boqItems,
    targetBranch,
  ]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (boqItems.length === 0) {
      setFormError('Add at least one wall area or Roca fixture before generating your BOQ.');
      return;
    }

    if (customerName.trim().length < 3) {
      setFormError('Please enter your full name (at least 3 characters).');
      return;
    }

    const nigerianPhoneRegex = /^((\+234|234|0)[789][01]\d{8})$/;
    if (!nigerianPhoneRegex.test(contactNumber.replace(/\s/g, ''))) {
      setFormError('Enter a valid Nigerian phone/WhatsApp number (e.g. 08031234567).');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!targetBranch) {
      setFormError('Please select your nearest Micmag Lagos branch.');
      return;
    }

    setSubmitting(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          contactNumber: contactNumber.trim(),
          inquiryType: 'Estimator BOQ Quote',
          targetBranch,
          message: boqPlainText,
        }),
      });
    } catch {
      // Static deployments may not expose /api/leads; never block the user from unlocking their BOQ
    } finally {
      setSubmitting(false);
      setUnlocked(true);
    }
  };

  const handleCopyBoq = async () => {
    try {
      await navigator.clipboard.writeText(boqPlainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permissions restricted
    }
  };

  const handleSendWhatsApp = () => {
    const header = `Hello Micmag! My name is ${customerName || 'a project buyer'} (${contactNumber || 'N/A'}). Please send live depot pricing for this Estimator BOQ:\n\n`;
    openWhatsApp('2347052940445', header + boqPlainText);
  };

  return (
    <div className="pt-24 pb-28 lg:pb-20 min-h-screen bg-brand-cream text-brand-charcoal">
      {/* Print-only Header */}
      <div className="hidden print:block mb-6 pb-4 border-b border-neutral-300">
        <h1 className="font-serif text-2xl font-bold">Micmag Homes &amp; Fittings — Estimated Bill of Quantities</h1>
        <p className="text-xs text-neutral-600 mt-1">
          Client: {customerName || 'Project Inquiry'} | Phone: {contactNumber || 'N/A'} | Branch: {targetBranch || 'Lagos HQ'}
        </p>
      </div>

      {/* Dark Luxury Hero Banner */}
      <section className="no-print max-w-7xl mx-auto px-5 md:px-[5%] pt-4 pb-6">
        <div className="rounded-2xl bg-gradient-to-br from-[#0d1629] via-[#1a2c5b] to-[#0d1629] text-white p-6 sm:p-10 shadow-xl border border-amber-500/25 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                <Calculator className="w-3.5 h-3.5" />
                <span>Free Interactive Quantity Estimator</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-black leading-tight text-white">
                Duplex Paint &amp; Roca Bathroom Schedule Calculator
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                Avoid under-ordering drums or mismatched dye lots. Estimate exact 20L{' '}
                <strong className="text-white font-semibold">CAP Plc Sandtex</strong> drums,{' '}
                <strong className="text-white font-semibold">Caplux</strong> primers, and{' '}
                <strong className="text-white font-semibold">Roca Sanitary Ware</strong> quantities for your building,
                then unlock an itemized Bill of Quantities (BOQ).
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {(
                [
                  { id: 'both', label: 'Paint + Roca Suite', icon: Layers },
                  { id: 'paint', label: 'Paint Only', icon: Paintbrush },
                  { id: 'roca', label: 'Roca Baths Only', icon: Droplets },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = scope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScope(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                      active
                        ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-lg'
                        : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Step Flow Indicator */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] font-mono text-neutral-600">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#0d1629]">
            <span className="w-5 h-5 rounded-full bg-[#0d1629] text-amber-300 inline-flex items-center justify-center text-[10px]">1</span>
            Configure Scope &amp; Area
          </span>
          <span aria-hidden="true" className="text-neutral-600">&rarr;</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-[#0d1629]">
            <span className="w-5 h-5 rounded-full bg-amber-500 text-neutral-950 inline-flex items-center justify-center text-[10px]">2</span>
            Review Live Totals
          </span>
          <span aria-hidden="true" className="text-neutral-600">&rarr;</span>
          <span className={`inline-flex items-center gap-1.5 font-bold ${unlocked ? 'text-emerald-700' : 'text-neutral-600'}`}>
            <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] ${unlocked ? 'bg-emerald-600 text-white' : 'bg-neutral-300 text-neutral-700'}`}>3</span>
            Unlock Itemized BOQ
          </span>
        </div>
      </section>

      {/* Main Two-Column Configurator + Sticky Summary */}
      <section className="max-w-7xl mx-auto px-5 md:px-[5%]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: CONFIGURATOR */}
          <div className="no-print lg:col-span-7 space-y-8 text-left">
            {/* SECTION A: SANDTEX PAINT & CAPLUX PREP */}
            {includePaint && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-7"
              >
                <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                      <Paintbrush className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-neutral-900">
                        1. Sandtex Paint &amp; Caplux Prep Calculator
                      </h2>
                      <p className="text-[11px] text-neutral-500">
                        Uses verified CAP Plc theoretical spread rates and 20L / 4L pack sizes.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step 1: Building Type & Wall Area */}
                <fieldset className="space-y-3 border-0 p-0 m-0">
                  <legend className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-600 block mb-3">
                    Step A — Building Size &amp; Wall Area (m²)
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BUILDING_PRESETS.map((p) => {
                      const active = presetId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPreset(p)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0d1629] text-white border-[#0d1629] shadow-md'
                              : 'bg-neutral-50 text-neutral-800 border-neutral-200 hover:border-amber-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">{p.label}</span>
                            {active && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          </div>
                          <span className={`text-[10px] font-mono ${active ? 'text-amber-300' : 'text-neutral-500'}`}>
                            {p.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label htmlFor="est-int-sqm" className="text-[11px] font-bold text-neutral-700 block mb-1">
                        Interior Wall &amp; Ceiling Area (m²)
                      </label>
                      <input
                        id="est-int-sqm"
                        type="number"
                        min={0}
                        max={50000}
                        value={interiorSqm}
                        onChange={(e) => {
                          setPresetId('custom');
                          setInteriorSqm(Math.max(0, Number(e.target.value) || 0));
                        }}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-neutral-300 text-base sm:text-sm font-mono font-bold tabular-nums text-neutral-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="est-ext-sqm" className="text-[11px] font-bold text-neutral-700 block mb-1">
                        Exterior Facade &amp; Fence Area (m²)
                      </label>
                      <input
                        id="est-ext-sqm"
                        type="number"
                        min={0}
                        max={50000}
                        value={exteriorSqm}
                        onChange={(e) => {
                          setPresetId('custom');
                          setExteriorSqm(Math.max(0, Number(e.target.value) || 0));
                        }}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-neutral-300 text-base sm:text-sm font-mono font-bold tabular-nums text-neutral-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                  </div>
                </fieldset>

                {/* Step 2: Wall Surface Condition */}
                <fieldset className="space-y-3 border-0 p-0 m-0">
                  <legend className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-600 block mb-3">
                    Step B — Wall Surface Condition (Caplux Prep)
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: 'new_build',
                          title: 'New Build / Fresh Plaster',
                          desc: 'Caplux Screeding Filler + Alkali Primer',
                        },
                        {
                          id: 'repaint',
                          title: 'Repainting Existing Walls',
                          desc: 'Spot priming (30% area) with Alkali Primer',
                        },
                        {
                          id: 'coastal_damp',
                          title: 'Coastal / Damp Zone',
                          desc: 'Lekki/Ikoyi full primer + optional Finebuild',
                        },
                      ] as const
                    ).map((cond) => {
                      const active = surfaceCondition === cond.id;
                      return (
                        <button
                          key={cond.id}
                          type="button"
                          onClick={() => setSurfaceCondition(cond.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-50 border-amber-500 text-neutral-950 shadow-xs'
                              : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-400'
                          }`}
                        >
                          <span className="text-xs font-bold block">{cond.title}</span>
                          <span className="text-[10px] text-neutral-500 leading-snug block mt-1">{cond.desc}</span>
                        </button>
                      );
                    })}
                  </div>

                  {surfaceCondition === 'coastal_damp' && exteriorFinishId !== 'finebuild-ext' && (
                    <label className="flex items-center gap-2.5 text-xs text-neutral-700 bg-amber-50/70 border border-amber-200 rounded-lg px-3.5 py-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeCoastalFinebuild}
                        onChange={(e) => setIncludeCoastalFinebuild(e.target.checked)}
                        className="accent-amber-600"
                      />
                      <span>
                        Include <strong>Sandtex Finebuild 20L</strong> textured basecoat on exterior walls to bridge
                        hairline cracks
                      </span>
                    </label>
                  )}
                </fieldset>

                {/* Step 3: Finish Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="est-int-finish" className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500 block">
                      Interior Sandtex Finish
                    </label>
                    <select
                      id="est-int-finish"
                      value={interiorFinishId}
                      onChange={(e) => setInteriorFinishId(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-base sm:text-xs font-bold text-neutral-900 focus:outline-none focus:border-amber-600"
                    >
                      {INTERIOR_FINISHES.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.badge})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="est-ext-finish" className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500 block">
                      Exterior Sandtex Finish
                    </label>
                    <select
                      id="est-ext-finish"
                      value={exteriorFinishId}
                      onChange={(e) => setExteriorFinishId(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-base sm:text-xs font-bold text-neutral-900 focus:outline-none focus:border-amber-600"
                    >
                      {EXTERIOR_FINISHES.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.badge})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-neutral-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeBuffer}
                    onChange={(e) => setIncludeBuffer(e.target.checked)}
                    className="accent-amber-600"
                  />
                  <span>Include +10% painter wastage &amp; touch-up batch reserve (recommended)</span>
                </label>

                {/* Step 4: 2-Tier Official 120 Sandtex Colour Selector */}
                <div className="space-y-3 pt-2 border-t border-neutral-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-600">
                      Step C — Official 120 Sandtex Colour Selection (2-Tier Group → Shade)
                    </span>
                    <a
                      href="/Sandtex_Colour_Chart.pdf"
                      download="Sandtex_Colour_Chart_Micmag.pdf"
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 hover:underline"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download PDF Chart</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <SandtexTwoTierPicker
                      label="Interior Wall Colour (Optional)"
                      selectedColor={interiorShade}
                      onSelect={setInteriorShade}
                    />
                    <SandtexTwoTierPicker
                      label="Exterior Facade Colour (Optional)"
                      selectedColor={exteriorShade}
                      onSelect={setExteriorShade}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* SECTION B: ROCA BATHROOM SUITE ESTIMATOR */}
            {includeRoca && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#1a2c5b] border border-blue-200 flex items-center justify-center">
                      <Droplets className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-neutral-900">
                        {includePaint ? '2. Roca Bathroom Suite Estimator' : '1. Roca Bathroom Suite Estimator'}
                      </h2>
                      <p className="text-[11px] text-neutral-500">
                        Pick a quick package preset or customize any of Micmag’s 10 Roca fixture lines.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyRocaPreset(ROCA_PRESET_GUEST)}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-lg text-[11px] font-bold bg-[#0d1629] text-white hover:bg-[#1a2c5b] transition-colors cursor-pointer"
                  >
                    Guest WC Suite (1 Room)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRocaPreset(ROCA_PRESET_DUPLEX)}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-lg text-[11px] font-bold bg-amber-500 text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    4-Bed Duplex Package (5 Baths)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRocaPreset({})}
                    className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2.5 rounded-lg text-[11px] font-bold bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Clear All</span>
                  </button>
                </div>

                {/* 10 Roca Items Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FITTINGS_PRODUCTS.map((item) => {
                    const qty = rocaQuantities[item.name] || 0;
                    return (
                      <div
                        key={item.name}
                        className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                          qty > 0 ? 'bg-amber-50/40 border-amber-400 shadow-xs' : 'bg-white border-neutral-200'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover border border-neutral-200 shrink-0 bg-neutral-100"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-neutral-900 block leading-snug">
                              {item.name}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-500 block">{item.tag}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateRocaQty(item.name, -1)}
                            aria-label={`Decrease ${item.name}`}
                            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg border border-neutral-300 bg-white flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-xs font-mono font-bold tabular-nums text-neutral-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateRocaQty(item.name, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg bg-[#0d1629] text-white flex items-center justify-center hover:bg-amber-500 hover:text-neutral-950 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {/* RIGHT COLUMN: STICKY LIVE SUMMARY & LEAD CAPTURE GATE */}
          <div id="estimator-boq-section" className="lg:col-span-5 lg:sticky lg:top-28 space-y-5 text-left scroll-mt-28 print:col-span-12">
            <div className="bg-gradient-to-br from-[#0d1629] to-[#1a2c5b] text-white rounded-2xl p-6 shadow-xl border border-amber-500/25 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Live Material Estimate</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/10 text-amber-200">
                  {unlocked ? 'BOQ UNLOCKED' : 'LIVE PREVIEW'}
                </span>
              </div>

              {/* Headline Totals */}
              <div className="grid grid-cols-2 gap-3" aria-live="polite">
                {includePaint && (
                  <>
                    <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 block">
                        Sandtex 20L Drums
                      </span>
                      <span className="font-serif text-2xl font-black tabular-nums text-amber-400 mt-0.5 block">
                        {totalSandtexDrums}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 block">
                        Caplux Prep Packs
                      </span>
                      <span className="font-serif text-2xl font-black tabular-nums text-white mt-0.5 block">
                        {totalCapluxContainers}
                      </span>
                    </div>
                  </>
                )}

                {includeRoca && (
                  <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 block">
                      Roca Fixtures / Sets
                    </span>
                    <span className="font-serif text-2xl font-black tabular-nums text-amber-400 mt-0.5 block">
                      {totalRocaUnits}
                    </span>
                  </div>
                )}

                {includePaint && (
                  <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 block">
                      Total Wall Area
                    </span>
                    <span className="font-serif text-2xl font-black tabular-nums text-white mt-0.5 block">
                      {totalAreaSqm} <span className="text-xs font-normal text-slate-300">m²</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Selected Colors Summary */}
              {includePaint && (interiorShade || exteriorShade) && (
                <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1.5 text-xs">
                  {interiorShade && (
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: interiorShade.hex }}
                      />
                      <span className="text-slate-200">
                        Interior: <strong className="text-white">{interiorShade.name}</strong> ({interiorShade.code})
                      </span>
                    </div>
                  )}
                  {exteriorShade && (
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: exteriorShade.hex }}
                      />
                      <span className="text-slate-200">
                        Exterior: <strong className="text-white">{exteriorShade.name}</strong> ({exteriorShade.code})
                      </span>
                    </div>
                  )}
                </div>
              )}

              <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                Live CAP Plc depot &amp; Roca stock pricing is supplied directly with your itemized BOQ to ensure
                exact dye-lot availability at your preferred Lagos store.
              </p>

              {/* Lead Capture Form OR Unlocked Full Itemized BOQ */}
              <AnimatePresence mode="wait">
                {!unlocked ? (
                  <motion.form
                    key="lead-gate"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleUnlockSubmit}
                    className="bg-white text-neutral-900 rounded-xl p-5 space-y-3.5 shadow-lg"
                  >
                    <div className="flex items-center gap-2 text-[#1a2c5b]">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <h3 className="font-serif font-bold text-base">
                        Unlock Your Full Itemized BOQ &amp; Quote
                      </h3>
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Enter your project contact details to reveal the complete drum-by-drum and fixture schedule + WhatsApp dispatch sheet.
                    </p>

                    {formError && (
                      <div role="alert" className="text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {formError}
                      </div>
                    )}

                    <div>
                      <label htmlFor="est-name" className="text-[10px] font-mono font-bold uppercase text-neutral-500 block mb-1">
                        Full Name *
                      </label>
                      <input
                        id="est-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="e.g. Engr. Tunde Adeyemi"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-neutral-300 text-base sm:text-xs focus:outline-none focus:border-amber-600"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="est-phone" className="text-[10px] font-mono font-bold uppercase text-neutral-500 block mb-1">
                          WhatsApp / Phone *
                        </label>
                        <input
                          id="est-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          placeholder="08031234567"
                          value={contactNumber}
                          onChange={(e) => setContactNumber(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-neutral-300 text-base sm:text-xs focus:outline-none focus:border-amber-600"
                        />
                      </div>
                      <div>
                        <label htmlFor="est-email" className="text-[10px] font-mono font-bold uppercase text-neutral-500 block mb-1">
                          Email Address *
                        </label>
                        <input
                          id="est-email"
                          type="email"
                          required
                          autoComplete="email"
                          placeholder="name@company.com"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-neutral-300 text-base sm:text-xs focus:outline-none focus:border-amber-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="est-branch" className="text-[10px] font-mono font-bold uppercase text-neutral-500 block mb-1">
                        Nearest Micmag Lagos Store *
                      </label>
                      <select
                        id="est-branch"
                        required
                        value={targetBranch}
                        onChange={(e) => setTargetBranch(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-neutral-300 text-base sm:text-xs bg-white focus:outline-none focus:border-amber-600"
                      >
                        <option value="">Select branch depot...</option>
                        {BRANCHES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Unlock className="w-4 h-4" />
                      <span>{submitting ? 'Generating Schedule...' : 'Unlock Full Itemized BOQ'}</span>
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="unlocked-boq"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white text-neutral-900 rounded-xl p-5 space-y-4 shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <h3 className="font-serif font-bold text-base text-neutral-900">
                          Itemized Schedule Ready
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-500">{targetBranch.split(' (')[0]}</span>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100 pr-1 print:max-h-none print:overflow-visible">
                      {boqItems.map((item, idx) => (
                        <div key={idx} className="py-2.5 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-amber-700 block">
                              {item.category}
                            </span>
                            <span className="text-xs font-bold text-neutral-900 block">{item.name}</span>
                            <span className="text-[10px] text-neutral-500 block leading-snug">{item.spec}</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-md bg-neutral-100 text-neutral-900 font-mono text-[11px] font-bold shrink-0">
                            {item.quantity} {item.unitLabel}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="no-print space-y-2 pt-2 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={handleSendWhatsApp}
                        className="w-full min-h-[44px] py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" aria-hidden="true" />
                        <span>Send BOQ to Micmag WhatsApp Desk</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={handleCopyBoq}
                          className="min-h-[44px] py-2.5 px-3 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-xs font-bold text-neutral-800 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                          <span>{copied ? 'Copied!' : 'Copy BOQ'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="min-h-[44px] py-2.5 px-3 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-xs font-bold text-neutral-800 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Print / PDF</span>
                        </button>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                        <a
                          href="/Sandtex_Colour_Chart.pdf"
                          download="Sandtex_Colour_Chart_Micmag.pdf"
                          className="text-amber-700 hover:underline inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>120-Colour PDF</span>
                        </a>
                        <Link to="/showroom" className="text-[#1a2c5b] hover:underline">
                          Preview in 3D Showroom &rarr;
                        </Link>
                        <Link to="/collections" className="text-neutral-700 hover:underline">
                          Browse Catalog &rarr;
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2 text-[10px] font-mono text-amber-200/80 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Verified Genuine CAP Plc Sandtex &amp; Roca Sanitary Stock Across 7 Lagos Branches</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Sticky Live Totals Bar (<1024px) */}
      <div className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-[85] bg-[#0d1629]/95 backdrop-blur-md text-white border-t border-[#c9a84c]/35 px-4 py-2.5 pr-20 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 text-[11px]" aria-live="polite">
            {includePaint && (
              <>
                <div className="leading-tight">
                  <span className="block text-[9px] font-mono uppercase text-slate-300">Sandtex</span>
                  <span className="font-bold tabular-nums text-amber-400">{totalSandtexDrums} drums</span>
                </div>
                <div className="leading-tight">
                  <span className="block text-[9px] font-mono uppercase text-slate-300">Caplux</span>
                  <span className="font-bold tabular-nums text-white">{totalCapluxContainers} packs</span>
                </div>
              </>
            )}
            {includeRoca && (
              <div className="leading-tight">
                <span className="block text-[9px] font-mono uppercase text-slate-300">Roca</span>
                <span className="font-bold tabular-nums text-amber-400">{totalRocaUnits} sets</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('estimator-boq-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#c9a84c] hover:bg-[#f0d898] text-[#0d1629] text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer"
          >
            {unlocked ? 'View BOQ ↓' : 'Unlock BOQ ↓'}
          </button>
        </div>
      </div>
    </div>
  );
}
