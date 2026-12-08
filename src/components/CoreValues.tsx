import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Palette, Truck, Leaf, Sparkles } from 'lucide-react';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Prestige Quality',
    mono: '01 / MATERIAL INTEGRITY',
    desc: 'Curating premium architectural coatings and high-performance primers to guarantee lasting structural elegance.',
    color: 'from-orange-500 to-red-500',
    bgColor: 'bg-red-50/50',
    textColor: 'text-brand-red'
  },
  {
    icon: Palette,
    title: 'Architectural Artistry',
    mono: '02 / DESIGN EXCELLENCE',
    desc: 'Synthesizing color science and luxury textures to elevate architectural spaces into cohesive, editorial environments.',
    color: 'from-amber-500 to-amber-600',
    bgColor: 'bg-amber-50/50',
    textColor: 'text-amber-800'
  },
  {
    icon: Truck,
    title: 'Nationwide Trust',
    mono: '03 / LOGISTIC PRECISION',
    desc: 'Streamlining site deliveries and on-site technical support to ensure seamless architectural execution.',
    color: 'from-neutral-700 to-neutral-900',
    bgColor: 'bg-neutral-50/50',
    textColor: 'text-brand-charcoal'
  },
  {
    icon: Leaf,
    title: 'Eco-Stewardship',
    mono: '04 / SUSTAINABLE HORIZON',
    desc: 'Preserving interior environments with low-odor, eco-friendly finishes for healthy, refined spaces.',
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50/50',
    textColor: 'text-emerald-700'
  }
];

const springTransition = {
  type: "spring" as const,
  stiffness: 70,
  damping: 17,
  mass: 0.9
};

export default function CoreValues() {
  return (
    <section id="core-values" className="py-24 px-5 md:px-[5%] bg-brand-cream border-b border-neutral-200 relative overflow-hidden">
      {/* Subtle decorative dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none select-none"
        style={{
          backgroundImage: 'radial-gradient(#1a2c5b 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-amber-700 text-xs font-bold tracking-[0.2em] uppercase flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" /> Our Core Foundations
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.6rem] leading-[1.15] font-black text-[#0d1629]">
            The Values That Bind Our Craft
          </h2>
          <p className="text-xs sm:text-sm md:text-base leading-relaxed text-neutral-600 max-w-2xl mx-auto">
            Behind every layer of genuine Sandtex paint, Caplux protective primers, and Roca sanitary fixtures lies an unyielding commitment to performance, design prestige, and client trust.
          </p>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {VALUES.map((val, idx) => {
            const Icon = val.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ ...springTransition, delay: idx * 0.08 }}
                className="bg-white border border-neutral-200/90 rounded-2xl p-8 shadow-sm hover:shadow-lg hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-200 flex flex-col sm:flex-row gap-6 items-start relative overflow-hidden group"
              >
                {/* Accent bar that grows on hover */}
                <div className={`absolute top-0 left-0 bottom-0 w-[3px] bg-gradient-to-b ${val.color} transition-all duration-300 group-hover:w-[5px]`} />

                {/* Icon wrapper */}
                <div className={`p-4 rounded-xl ${val.bgColor} ${val.textColor} border border-neutral-200/60 flex-shrink-0 transition-transform duration-300 group-hover:scale-105`}>
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>

                <div className="space-y-2 text-left">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-500 uppercase block">
                    {val.mono}
                  </span>
                  <h3 className="font-serif text-lg font-black text-[#0d1629] tracking-tight group-hover:text-amber-700 transition-colors duration-200">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-neutral-600">
                    {val.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
