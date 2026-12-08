import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Truck, MessageSquareCode, Zap, CheckCircle } from 'lucide-react';
import TrustPill from './TrustPill';

const REASONS = [
  {
    icon: <ShieldCheck className="w-8 h-8 text-micmag-red" />,
    title: '100% Genuine Certified Stock',
    desc: 'Every container of Sandtex paints and Caplux prep products is sourced directly from the manufacturer. Fully backed by standard guarantees and stored under secure conditions in Lagos.',
    badge: 'Authentic Warranty'
  },
  {
    icon: <Truck className="w-8 h-8 text-amber-600" />,
    title: 'Direct Site Delivery',
    desc: 'From high density projects to private properties across Nigeria. Your order arrives exactly when your project demands it.',
    badge: 'Direct Site Drop'
  },
  {
    icon: <MessageSquareCode className="w-8 h-8 text-amber-600" />,
    title: 'Architectural Color Consulting',
    desc: 'Our design experts sit down with you to curate  interior color palettes, match physical textured boards, and select sophisticated high-end paint schemes.',
    badge: 'Design Curation'
  }
];

const springTransition = {
  type: "spring" as const,
  stiffness: 70,
  damping: 17,
  mass: 0.9
};

const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.15
    }
  }
};

const cardVariant = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: springTransition }
};

export default function WhyMicmag() {
  return (
    <section id="why" className="py-24 px-5 md:px-[5%] bg-white border-b border-neutral-200 relative overflow-hidden">

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 text-left">
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={springTransition}
            className="lg:col-span-7 space-y-3"
          >
            <span className="text-amber-700 text-xs font-bold tracking-[0.2em] uppercase flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-600" aria-hidden="true" /> Why Elite Builders Choose Us
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.6rem] leading-[1.15] font-black text-[#0d1629]">
              Uncompromising Standards <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#96762c] via-[#c9a84c] to-[#b45309]">
                For Uncompromising Projects
              </span>
            </h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={springTransition}
            className="lg:col-span-12 xl:col-span-5"
          >
            <p className="text-xs md:text-sm leading-relaxed text-neutral-600">
              We understand that material failure is not an option. Our sourcing, verification, and careful shipping ensure absolute quality of your materials.
            </p>
          </motion.div>
        </div>

        {/* Credibility pillars */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {REASONS.map((r, idx) => (
            <motion.div
              key={idx}
              variants={cardVariant}
              className="p-8 border border-neutral-200/90 rounded-2xl bg-white flex flex-col justify-between space-y-6 group text-left shadow-sm hover:shadow-lg hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-200"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-neutral-50 rounded-xl inline-block border border-neutral-200/80 group-hover:bg-amber-50/60 transition-colors duration-200">
                    {r.icon}
                  </div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#1a2c5b] bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                    {r.badge}
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#0d1629] font-display leading-tight">
                  {r.title}
                </h3>

                <p className="text-xs sm:text-[13px] leading-relaxed text-neutral-600">
                  {r.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-neutral-700">
                <CheckCircle className="w-4 h-4 text-amber-600 flex-shrink-0" aria-hidden="true" />
                <span>Credibility Pillar {idx + 1}</span>
              </div>

            </motion.div>
          ))}
        </motion.div>

        {/* Trust Pills Band */}
        <div className="flex flex-wrap justify-center items-center gap-4 mt-14">
          <TrustPill text="Official Sandtex Partner" />
          <TrustPill text="Elite Caplux Coatings Dealer" />
          <TrustPill text="Roca Sanitary Ware Supplier" />
        </div>

        {/* Trust block at bottom */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={springTransition}
          className="mt-14 bg-gradient-to-br from-[#0d1629] via-[#1a2c5b] to-[#0d1629] text-white rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-amber-500/25 text-left shadow-xl"
        >
          <div className="space-y-2 text-left">
            <span className="text-[10px] font-mono tracking-widest text-amber-300 uppercase font-bold block">
              Paint Samples Provided
            </span>
            <h4 className="font-serif text-xl sm:text-2xl font-bold text-white">
              Want to see paint samples directly on your wall?
            </h4>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              We can deliver physically tinted color sheets or small sample tins to your building site in Lagos so you can see the color before ordering bulk volumes.
            </p>
          </div>
          <div className="w-full md:w-auto text-center shrink-0">
            <a
              href="/contact"
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider py-4 px-8 rounded-xl transition-colors duration-200 shadow-lg whitespace-nowrap"
            >
              Request Free Samples &rarr;
            </a>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
