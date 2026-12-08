import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calculator, MessageCircle } from 'lucide-react';
import { openWhatsApp } from '../../utils/whatsapp';

interface PaintCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedColorName: string;
  roomName: string;
}

export default function PaintCalculatorModal({
  isOpen,
  onClose,
  selectedColorName,
  roomName,
}: PaintCalculatorModalProps) {
  // Inputs (in meters)
  const [length, setLength] = useState<number>(5);
  const [width, setWidth] = useState<number>(4);
  const [height, setHeight] = useState<number>(3);
  const [doors, setDoors] = useState<number>(1);
  const [windows, setWindows] = useState<number>(2);
  const [coats, setCoats] = useState<number>(2);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Safe numeric guards against empty/NaN inputs
  const safeLength = Number.isFinite(length) && length > 0 ? Math.min(50, length) : 1;
  const safeWidth = Number.isFinite(width) && width > 0 ? Math.min(50, width) : 1;
  const safeHeight = Number.isFinite(height) && height > 0 ? Math.min(10, height) : 2;
  const safeDoors = Number.isFinite(doors) && doors >= 0 ? Math.min(10, doors) : 0;
  const safeWindows = Number.isFinite(windows) && windows >= 0 ? Math.min(10, windows) : 0;

  // Calculations: total wall perimeter * height minus openings
  const grossWallArea = 2 * (safeLength + safeWidth) * safeHeight;
  const openingsArea = safeDoors * 1.8 + safeWindows * 1.5; // ~1.8m2 per door, ~1.5m2 per window
  const netWallArea = Math.max(10, Math.round(grossWallArea - openingsArea));

  // Coverage: Sandtex delivers ~11 m2 per liter per coat
  const COVERAGE_PER_LITER = 11;
  const litersNeeded = Math.ceil((netWallArea * coats) / COVERAGE_PER_LITER);
  const drums20L = Math.floor(litersNeeded / 20);
  const remaining4L = Math.ceil((litersNeeded % 20) / 4);

  const packagingParts: string[] = [];
  if (drums20L > 0) {
    packagingParts.push(`${drums20L} × 20L Drum${drums20L !== 1 ? 's' : ''}`);
  }
  if (remaining4L > 0) {
    packagingParts.push(`${remaining4L} × 4L Bucket${remaining4L !== 1 ? 's' : ''}`);
  }
  const packagingSummary = packagingParts.join(' + ');

  const handleWhatsAppOrder = () => {
    const text =
      `📐 *Micmag Paint Yield & Estimation Request*\n\n` +
      `• *Room:* ${roomName}\n` +
      `• *Selected Color:* ${selectedColorName}\n` +
      `• *Room Dimensions:* ${safeLength}m × ${safeWidth}m × ${safeHeight}m (Net Area: ~${netWallArea} m²)\n` +
      `• *Coats Planned:* ${coats} Coats\n` +
      `• *Estimated Sandtex Paint:* ~${litersNeeded} Litres (${packagingSummary})\n` +
      `• *Recommended Prep:* Caplux Alkali Resisting Primer\n\n` +
      `Could you please verify the stock and send an official invoice/quote?`;

    openWhatsApp('2347052940445', text);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="paint-calc-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 20, opacity: 0 }}
          className="relative w-full max-w-lg bg-[#0d1629] border border-white/15 rounded-3xl overflow-hidden shadow-2xl z-10 text-white"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#09101f]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Calculator size={18} />
              </div>
              <div>
                <h3 id="paint-calc-title" className="text-base font-bold font-serif text-white">
                  Paint Yield & Area Calculator
                </h3>
                <p className="text-xs text-white/65">{roomName} • {selectedColorName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close paint calculator"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Form Body */}
          <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto no-scrollbar">
            {/* Dimensions Inputs */}
            <div>
              <span className="text-xs font-semibold text-white/75 uppercase tracking-wider block mb-3">
                Room Dimensions (Meters)
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="calc-length" className="text-[11px] text-white/65 block mb-1">
                    Length (m)
                  </label>
                  <input
                    id="calc-length"
                    type="number"
                    min="1"
                    max="50"
                    step="0.5"
                    value={length || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setLength(Number.isNaN(val) ? 0 : val);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label htmlFor="calc-width" className="text-[11px] text-white/65 block mb-1">
                    Width (m)
                  </label>
                  <input
                    id="calc-width"
                    type="number"
                    min="1"
                    max="50"
                    step="0.5"
                    value={width || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setWidth(Number.isNaN(val) ? 0 : val);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label htmlFor="calc-height" className="text-[11px] text-white/65 block mb-1">
                    Height (m)
                  </label>
                  <input
                    id="calc-height"
                    type="number"
                    min="2"
                    max="10"
                    step="0.2"
                    value={height || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setHeight(Number.isNaN(val) ? 0 : val);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* Deductions: Doors & Windows */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label htmlFor="calc-doors" className="text-[11px] text-white/65 block mb-1">
                  Doors (count)
                </label>
                <input
                  id="calc-doors"
                  type="number"
                  min="0"
                  max="10"
                  value={doors}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setDoors(Number.isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label htmlFor="calc-windows" className="text-[11px] text-white/65 block mb-1">
                  Windows (count)
                </label>
                <input
                  id="calc-windows"
                  type="number"
                  min="0"
                  max="10"
                  value={windows}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setWindows(Number.isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Coats */}
            <div>
              <span className="text-[11px] text-white/65 block mb-1.5">Number of Coats</span>
              <div className="flex gap-2">
                {[1, 2, 3].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCoats(c)}
                    aria-pressed={coats === c}
                    className={`flex-1 min-h-[44px] py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      coats === c
                        ? 'bg-amber-500 text-black shadow-md'
                        : 'bg-white/5 text-white/75 hover:bg-white/10'
                    }`}
                  >
                    {c} {c === 1 ? 'Coat' : 'Coats'} {c === 2 && '★ (Standard)'}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Calculation Summary Box ── */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-200/90">Net Paintable Wall Area:</span>
                <span className="text-sm font-bold text-white font-mono">{netWallArea} m²</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-amber-500/20">
                <span className="text-xs text-amber-200/90">Required Sandtex Paint:</span>
                <span className="text-lg font-black text-amber-300 font-mono">~{litersNeeded} Litres</span>
              </div>

              <div className="text-xs text-white/75 pt-1">
                Suggested Packaging: <strong className="text-white">{packagingSummary}</strong>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-5 bg-[#09101f] border-t border-white/10 space-y-2.5">
            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest text-white shadow-lg transition-all hover:brightness-110 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #25d366 0%, #128c7e 100%)' }}
            >
              <MessageCircle size={16} />
              Send Estimate to Micmag WhatsApp
            </button>
            <Link
              to="/calculator"
              onClick={onClose}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#1a2c5b] hover:bg-[#253d7a] border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider transition-all"
            >
              <Calculator size={14} />
              Full Duplex Estimator (Whole Building) →
            </Link>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
