import React from 'react';
import { motion } from 'motion/react';
import { Award } from 'lucide-react';

const HIGHLIGHT_CARDS = [
  {
    title: 'Curated Designer Palettes',
    desc: 'Exquisite custom-tinted color collections and luxury Matt finishes engineered to preserve deep pigment rich tones and resist tropical weathering.',
  },
  {
    title: 'Architectural Coatings & Primers',
    desc: 'Meticulously formulated high-grade anti-alkaline primers and protective sealers ensuring pristine substrate preparation for high-integrity plaster and paint finishes.',
  }
];

const springTransition = {
  type: "spring" as const,
  stiffness: 70,
  damping: 17,
  mass: 0.9
};

export default function About() {
  return (
    <section id="about" className="pt-[100px] pb-0 px-5 md:px-[5%] bg-[#FDFDFB] border-b border-neutral-200 relative overflow-hidden">
      {/* Subtle architectural gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0d1629]/[0.02] via-transparent to-amber-500/[0.03] pointer-events-none" />

      {/* Decorative vertical brand rule */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#0d1629] via-[#c9a84c] to-[#8b1a1a] opacity-80" />

      <div className="max-w-7xl mx-auto">

        {/* About Main Intro & Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-20">

          {/* Left Column: Vision Copy Grid */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={springTransition}
            className="lg:col-span-7 flex flex-col justify-center space-y-6"
          >
            <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.6rem] leading-[1.12] font-black text-brand-charcoal">
              Exquisite Decorative Finishes & Legendary Paint Coatings
            </h2>
            <p className="text-sm md:text-base leading-relaxed text-brand-mid font-light text-left">
              As an Official Sandtex Partner, Micmag merges exquisite interior design aesthetics with legendary coating technology. We specialize in  architectural color consulting, high-end textured plasters, luxury Matt emulsions, and precision automated tinting services—offering architects, interior designers, and premium property developers a flawless synthesis of visual elegance and weatherproofing engineering.
            </p>

          </motion.div>

          {/* Right Column: Editorial guarantee specs card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={springTransition}
            className="lg:col-span-12 xl:col-span-5 flex justify-center relative w-full"
          >
            <div className="relative w-full bg-white border border-neutral-200/90 rounded-2xl p-6 md:p-8 shadow-md hover:shadow-lg hover:border-amber-500/40 transition-all duration-300 space-y-6 text-left">
              <span className="text-[10px] font-mono tracking-widest text-[#1a2c5b] uppercase font-bold block bg-amber-50 py-1 px-2.5 rounded border border-amber-200 w-max">
                Material Integrity
              </span>
              <h3 className="font-serif text-xl font-black text-[#0d1629]">
                Engineered Performance
              </h3>
              <div className="space-y-4">
                {HIGHLIGHT_CARDS.map((card, i) => (
                  <div key={i} className="border-l-2 border-[#c9a84c] pl-4 space-y-1.5">
                    <h4 className="font-sans font-bold text-xs sm:text-sm text-[#0d1629] uppercase tracking-wider">{card.title}</h4>
                    <p className="text-xs text-neutral-600 leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

        </div>



      </div>
    </section>
  );
}
