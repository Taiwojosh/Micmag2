import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { Palette, Calculator, ArrowUpRight, Sparkles } from 'lucide-react';
import { usePageMeta } from '../utils/usePageMeta';
import Hero from '../components/Hero';
import About from '../components/About';
import CoreValues from '../components/CoreValues';
import WhyMicmag from '../components/WhyMicmag';
import FAQ from '../components/FAQ';
import Testimonials from '../components/Testimonials';
import ServiceLocations from '../components/ServiceLocations';
import LeadForm from '../components/LeadForm';
import JournalSection from '../components/JournalSection';

export default function HomePage() {
  const { hash } = useLocation();

  usePageMeta({
    title: 'Premium Sandtex Paints & Architectural Finishes in Lagos',
    description:
      'Micmag Homes & Fittings is Lagos\u2019 authorized Sandtex and Caplux dealer. ' +
      'Shop climate-proof exterior paints, interior emulsions, and industrial primers. ' +
      'Stores in Oworonshoki, Lekki Phase 1, Sangotedo, Alakija, Ikorodu, Ogombo & Bogije.',
    ogTitle: 'Micmag Homes & Fittings | Sandtex Paints Nigeria',
  });
  useEffect(() => {
    const hashIdMap: Record<string, string> = {
      '#about': 'about',
      '#core-values': 'core-values',
      '#why': 'why',
      '#locations': 'service-locations',
      '#journal': 'architectural-journal',
    };

    const targetId = hashIdMap[hash];
    if (targetId) {
      // Delay slightly to ensure component rendering is complete and heights are stable
      const timer = setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          const headerOffset = 120; // match header offset for scrolling
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.scrollY - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 150);
      return () => clearTimeout(timer);
    } else if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [hash]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      <Hero />
      <About />
      <CoreValues />

      {/* Digital Showroom & Estimator Conversion Strip */}
      <section aria-label="Interactive Digital Showroom and Paint Estimator" className="py-12 px-5 md:px-[5%] bg-[#faf8f5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto rounded-2xl bg-gradient-to-br from-[#0d1629] via-[#1a2c5b] to-[#0d1629] text-white p-6 sm:p-10 shadow-xl border border-[#c9a84c]/30 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-left">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c9a84c]/15 border border-[#c9a84c]/40 text-[#f0d898] text-[10px] font-mono font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#c9a84c]" aria-hidden="true" />
              Interactive 3D Studio &amp; BOQ Tools
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-black text-white leading-tight">
              Preview All 120 Sandtex Shades in Our Digital Showroom
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
              Test living rooms, bedrooms, kitchens, and exterior facades under daylight or warm evening lighting, then calculate exact 20L drum &amp; Roca bathroom quantities in seconds.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full lg:w-auto shrink-0">
            <Link
              to="/showroom"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#c9a84c] hover:bg-[#f0d898] text-[#0d1629] text-xs font-black uppercase tracking-wider shadow-lg transition-colors"
            >
              <Palette className="w-4 h-4" aria-hidden="true" />
              <span>Launch 3D Showroom</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/calculator"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Calculator className="w-4 h-4 text-[#f0d898]" aria-hidden="true" />
              <span>Open Paint &amp; Roca Estimator</span>
            </Link>
          </div>
        </div>
      </section>

      <WhyMicmag />
      <JournalSection />
      <FAQ />
      <Testimonials />
      <ServiceLocations />
      <LeadForm />
    </motion.div>
  );
}
