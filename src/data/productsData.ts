export interface ProductTds {
  title: string;
  description: string;
  typicalUses: string[];
  keyBenefits: string[];
  composition: {
    pigment: string;
    binder: string;
    solvent: string;
  };
  packSize: string;
  finish: string;
  volumeSolids: string;
  theoreticalCoverage: string;
  dryingInfo: {
    touchDry: string;
    hardDry: string;
    opacity: string;
  };
  applicationInfo: {
    method: string;
    coverage: string;
  };
  thinning: {
    brushRoller: string;
    spray: string;
  };
  safetyStorage: {
    storage: string;
    careline: string;
  };
}

export interface PaintProduct {
  name: string;
  desc: string;
  tag: string;
  coverage: string;
  image: string;
  fallback: string;
  tdsSpec?: ProductTds;
}

export interface FittingProduct {
  name: string;
  desc: string;
  tag: string;
  image: string;
  fallback: string;
}

export const PAINT_PRODUCTS: PaintProduct[] = [
  {
    name: 'Sandtex VME (Vinyl Matt Emulsion) 20L/4L',
    desc: 'High-opacity, contract-grade vinyl matt emulsion direct from CAP Plc. Delivers a gorgeous rich matt finish with exceptional wet-on-wet spread and superior durability. Available in over 120 colors.',
    tag: 'Interior & Exterior',
    coverage: '8-10 m²/L',
    image: './Sandtex VME.png',
    fallback: 'https://images.unsplash.com/photo-1590487988256-9ed24133863e?auto=format&fit=crop&q=80&w=800',
    tdsSpec: {
      title: 'SANDTEX CLASSIC VINYL MATT EMULSION (VME)',
      description: 'Standard Contract-Grade Vinyl Matt Emulsion paint with superior opacity and high coverage rate. Delivers a gorgeous flat-matt protective wrap tailored for high-yield building needs.',
      typicalUses: [
        'Suitable for Interior and Exterior walls and ceilings',
        'Can be applied on plasterboards, screeded surfaces, brickwork, and masonry'
      ],
      keyBenefits: [
        'Excellent value and high economy of paint yield',
        'Strong opacity and smooth color spread',
        'Easy to apply with standard roller and spray',
        'Non-lead and eco-conscious formulation'
      ],
      composition: {
        pigment: 'Standard Hiding Non-Lead Pigments',
        binder: 'Vinyl Acetate Copolymer',
        solvent: 'Water'
      },
      packSize: '20 Liters',
      finish: 'Flat Matt',
      volumeSolids: '32-35%',
      theoreticalCoverage: '8-10 m²/L',
      dryingInfo: {
        touchDry: '15-30 min',
        hardDry: '2 hrs',
        opacity: '2 coats'
      },
      applicationInfo: {
        method: 'Stir deep before use. Apply by brush, premium roller, or airless spray.',
        coverage: '8-10 sq.m/L under normal conditions.'
      },
      thinning: {
        brushRoller: 'Do not thin. Apply directly.',
        spray: 'Thin up to 15% with clean water'
      },
      safetyStorage: {
        storage: 'Store cool and dry. Keep container sealed upright to avoid seepage.',
        careline: 'Chemical & Allied Products Plc Careline Help: 08159493070'
      }
    }
  },
  {
    name: 'Sandtex Satin 20L/4L',
    desc: 'Elite satin delivering an ultra-wipeable, super-spreading reflective coating. Highly scrub-resistant, washable formulation perfectly engineered for premium corridors, lobbies, and active rooms.',
    tag: 'Interior Silk',
    coverage: '12-14 m²/L',
    image: './satin1.png',
    fallback: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800',
    tdsSpec: {
      title: 'SANDTEX PREMIUM SATIN EMULSION',
      description: 'Elite semi-gloss satin emulsion with supreme washability. Specifically designed to provide a rich, soft-sheen protective coat that can withstand intense scrubbing and cleaning.',
      typicalUses: [
        'For high-traffic Interior lobbies, kitchens, corridors, and premium indoor spaces',
        'Screeded walls, luxury columns, partitions, panel mouldings'
      ],
      keyBenefits: [
        'Elite washability & scrub-resistance',
        'Superb light reflection and smooth pearl sheen',
        'Mildew & moisture-resistant barrier',
        'Ultra-low odor and rapid dry'
      ],
      composition: {
        pigment: 'Premium Lightfast Rutile Titanium Dioxide',
        binder: 'Advanced Pure Acrylic Copolymer',
        solvent: 'Water'
      },
      packSize: '20 Liters',
      finish: 'Semi-Gloss Pearl Sheen',
      volumeSolids: '38-42%',
      theoreticalCoverage: '12-14 m²/L',
      dryingInfo: {
        touchDry: '15-30 min',
        hardDry: '2-3 hrs',
        opacity: '2 coats'
      },
      applicationInfo: {
        method: 'Stir well. Apply by short-nap synthetic roller or brush.',
        coverage: '12-14 sq.m/L under standard parameters.'
      },
      thinning: {
        brushRoller: 'Ready to use. Do not thin.',
        spray: 'Thin clean water up to 10% maximum'
      },
      safetyStorage: {
        storage: 'Store away from freezing conditions and direct intense sunlight.',
        careline: 'CAP Plc Support Careline line: 08159493070'
      }
    }
  },
  {
    name: 'Sandtex Matt (Smooth & Tough Exterior) 20L',
    desc: 'Legendary exterior coating delivering wet & coastal protection for humid regions. Actively curbs algae and fungi growth while allowing masonry breathing ventilation. Only 1 coat required.',
    tag: 'Exterior Shield',
    coverage: '2.5-3.5 m²/L',
    image: './Sandtex MATT.png',
    fallback: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800',
    tdsSpec: {
      title: 'SANDTEX MATT SMOOTH & TOUGH EXTERIOR MASONRY',
      description: 'The ultimate weather-proof defensive shield for exterior walls. Engineered with state-of-the-art climate polymers to resist heavy tropical rainfall, intense UV heat, and coastal salinity.',
      typicalUses: [
        'Exterior facades, perimeter fences, high-rise luxury concrete structures',
        'Highly recommended for tropical and coastal regions with extreme weather patterns'
      ],
      keyBenefits: [
        'Premium Anti-fungal & anti-algae biocide defense built-in',
        'Outstanding UV protection prevents color chalking and fading',
        'Microporous structure allows trapped moisture to escape while blocking liquid rain',
        'Stretches with masonry to resist fine hair cracks'
      ],
      composition: {
        pigment: 'High-grade weathering oxides and pigments',
        binder: 'Silicone-Modified Premium Acrylic',
        solvent: 'Water'
      },
      packSize: '20 Liters',
      finish: 'Tough Flat-Matt',
      volumeSolids: '40-45%',
      theoreticalCoverage: '2.5-3.5 m²/L',
      dryingInfo: {
        touchDry: '1 hr',
        hardDry: '4 hrs',
        opacity: '1-2 coats'
      },
      applicationInfo: {
        method: 'Apply directly onto clean primed masonry. Use sturdy long-pile exterior rollers.',
        coverage: '2.5 - 3.5 sq.m per litre.'
      },
      thinning: {
        brushRoller: 'Ready to use. Do not thin.',
        spray: 'Not recommended to thin heavily'
      },
      safetyStorage: {
        storage: 'Store upright under shade. Keep out of reach of children.',
        careline: 'CAP Plc Helpline Careline: 08159493070'
      }
    }
  },
  {
    name: 'Sandtex Trade Smooth 20L',
    desc: 'Highly robust, smooth, tough exterior developer paint. Delivers a long-lasting, superior-quality weather barrier favored by elite Nigerian real estate developers for its tremendous yield specs.',
    tag: 'Professional Elite',
    coverage: '14-16 m²/L',
    image: './Sandtex Trade Smooth.png',
    fallback: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&q=80&w=800',
    tdsSpec: {
      title: 'SANDTEX TRADE SMOOTH EMULSION PAINT',
      description: 'Sandtex Trade Smooth Emulsion Paint is a premium trade finish formulated to offer exceptional hiding properties, quick drying, and a durable exterior/interior shield. It leaves a highly uniform, glare-free, smooth finish.',
      typicalUses: [
        'Perfect for residential estates, public blocks, offices',
        'Applicable on cement rendering, concrete, blocks, fiber boards, and gypsum boards'
      ],
      keyBenefits: [
        'Highly Smooth Flat finish',
        'Excellent Spreading Rate & Opacity',
        'Highly economical for large projects',
        'Durable coating that resists peeling and fading',
        'Non-hazardous, non-lead pigment composition'
      ],
      composition: {
        pigment: 'Standard Titanium Dioxide & Non-Toxic Inerts',
        binder: 'Vinyl-Acrylic Co-polymer',
        solvent: 'Water'
      },
      packSize: '20L',
      finish: 'Smooth Flat Matt',
      volumeSolids: '32-36%',
      theoreticalCoverage: '14-16 m²/L',
      dryingInfo: {
        touchDry: '15-20 min',
        hardDry: '1.5 - 2 hrs',
        opacity: '2 coats'
      },
      applicationInfo: {
        method: 'Stir properly. Apply by standard long-pile roller or brush.',
        coverage: '14-16 sq.m per litre per coat under standard conditions.'
      },
      thinning: {
        brushRoller: 'Do not thin. Ready to use.',
        spray: 'Thin up to 12% with clean water'
      },
      safetyStorage: {
        storage: 'Store cool, dry, and upright. Protect from extreme heat and freezing temperatures.',
        careline: 'CAP Plc Helpline: 08159493070'
      }
    }
  },
  {
    name: 'Sandtex Finebuild 20L',
    desc: 'Ready-mixed textured base coating specifically engineered to mask fine plaster cracks and uneven rendering. Durable fungi-resistant textured coat which stabilizes masonry pores.',
    tag: 'Exterior Defense',
    coverage: '1-1.5 m²/L',
    image: './Sandtex FineBuild.png',
    fallback: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
    tdsSpec: {
      title: 'SANDTEX FINEBUILD TEXTURED PRIMER COAT',
      description: 'Ready-mixed textured base coating specifically engineered to mask fine plaster cracks and uneven rendering on exterior and interior masonry. Builds a durable, fungi-resistant textured coat that stabilizes masonry pores and creates a strong mechanical key for topcoats.',
      typicalUses: [
        'Exterior and interior walls with hairline cracks or uneven plaster rendering',
        'Masonry, concrete blockwork, and sand-cement renders requiring surface levelling before painting'
      ],
      keyBenefits: [
        'Effectively bridges and masks fine plaster cracks',
        'Fungi and mold-resistant formulation',
        'Stabilizes porous masonry for improved topcoat adhesion',
        'Reduces topcoat consumption by filling surface irregularities'
      ],
      composition: {
        pigment: 'Fine aggregate sand and lightfast extender pigments',
        binder: 'Acrylic copolymer emulsion',
        solvent: 'Water'
      },
      packSize: '20 Liters',
      finish: 'Coarse Textured Matt',
      volumeSolids: '55-62%',
      theoreticalCoverage: '1-1.5 m²/L',
      dryingInfo: {
        touchDry: '1-2 hrs',
        hardDry: '8-12 hrs',
        opacity: '1 coat'
      },
      applicationInfo: {
        method: 'Stir well. Apply by stiff brush, textured roller, or spray. Work into surface in circular motions to fill cracks.',
        coverage: '1-1.5 sq.m/L depending on surface texture and crack severity.'
      },
      thinning: {
        brushRoller: 'Do not thin. Apply directly.',
        spray: 'Thin up to 10% with clean water if spraying'
      },
      safetyStorage: {
        storage: 'Store cool and dry. Keep container sealed upright. Protect from frost.',
        careline: 'Chemical & Allied Products Plc Careline: 08159493070'
      }
    }
  },
  {
    name: 'Sandtex Gloss 4L',
    desc: 'Oil-based high-gloss enamel protecting wood and metal gates. Yields an ultra-reflective mirror finish, blocking rust development and timber decay on exposed surfaces.',
    tag: 'Wood & Metal Shield',
    coverage: '16-18 m²/L',
    image: './Sandtex GLOSS.png',
    fallback: 'https://images.unsplash.com/photo-1525909002-1b05e0c869d8?auto=format&fit=crop&q=80&w=800',
    tdsSpec: {
      title: 'SANDTEX HIGH-GLOSS ENAMEL',
      description: 'Super-durable premium oil-based enamel. Delivers a beautiful high-gloss mirror finish that forms an impermeable protective shield against water, rust, and insects.',
      typicalUses: [
        'Exposed metal gates, structural steel, balustrades, pipelines',
        'Hardwood trims, door frames, kitchen cabinetry facades'
      ],
      keyBenefits: [
        'Mirror-like ultra-reflective gloss retention',
        'Excellent resistance to rain, sun, oil, and grease',
        'Highly scrubbable and impact-resistant',
        'Deep anti-fungal wood preservation properties'
      ],
      composition: {
        pigment: 'Lightfast Hiding Rutile Pigments',
        binder: 'Premium Alkyd Resin Binder',
        solvent: 'White Spirit / Solvent'
      },
      packSize: '4 Liters',
      finish: 'High-Gloss Mirror',
      volumeSolids: '45-48%',
      theoreticalCoverage: '16-18 m²/L',
      dryingInfo: {
        touchDry: '4-6 hrs',
        hardDry: '16-24 hrs',
        opacity: '1-2 coats'
      },
      applicationInfo: {
        method: 'Stir well. Apply by premium natural brush or solvent-grade roller.',
        coverage: '16-18 sq.m/L under normal parameters.'
      },
      thinning: {
        brushRoller: 'Thin with white spirit up to 5% only if needed',
        spray: 'Thin up to 15% with premium white spirit'
      },
      safetyStorage: {
        storage: 'Flammable. Store away from heat, open flames, and sparks. Keep container closed.',
        careline: 'Chemical & Allied Products Plc Careline: 08159493070'
      }
    }
  }
];

export const FITTINGS_PRODUCTS: FittingProduct[] = [
  {
    name: 'Roca Wall Hung Water Closet',
    desc: 'Sleek wall-mounted Roca ceramic WC engineered for modern minimalist bathrooms. Leaves the floor clear for effortless hygiene, paired with durable high-fire vitreous glaze and quiet soft-close seat.',
    tag: 'Roca WCs & Cisterns',
    image: './roca-sanitary-flyer.jpg',
    fallback: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Concealed Cistern & Flush Plate',
    desc: 'Behind-the-wall concealed dual-flush cistern system with precision-engineered chrome/brushed Roca actuator flush plates. Designed for silent acoustic operation, water efficiency, and leak-free reliability.',
    tag: 'Roca WCs & Cisterns',
    image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Close Coupled WC',
    desc: 'Classic floor-standing Roca close-coupled water closet combining a compact footprint with powerful dual-flush engineering and stain-resistant European vitreous china.',
    tag: 'Roca WCs & Cisterns',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Pedestal Basin',
    desc: 'Timeless full-pedestal ceramic washbasin by Roca. Conceals plumbing neatly while offering a generous bowl depth and scratch-resistant glossy glaze built for residential and commercial projects.',
    tag: 'Roca Ceramic Basins',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Counter Top Basin',
    desc: 'Architectural Roca countertop basin crafted for marble, granite, and timber vanity slabs. Smooth rim profile with anti-limescale ceramic glazing for effortless daily cleaning.',
    tag: 'Roca Ceramic Basins',
    image: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Vessel Basin',
    desc: 'Sculptural above-counter Roca vessel washbasin that serves as a luxury focal point in guest powder rooms and master suites. Pairs seamlessly with tall deck-mounted or wall-mounted mixers.',
    tag: 'Roca Ceramic Basins',
    image: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Inset Basin',
    desc: 'Flush-mounted inset ceramic basin designed to drop cleanly into vanity countertops. Maximizes usable counter space with a neat, watertight perimeter seal.',
    tag: 'Roca Ceramic Basins',
    image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Semi Recessed Basin',
    desc: 'Space-saving semi-recessed Roca basin ideal for compact bathrooms and slim vanity cabinets, projecting gracefully forward for comfortable handwashing.',
    tag: 'Roca Ceramic Basins',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Taps & Mixers',
    desc: 'Precision-engineered Roca basin mixers, shower columns, rain shower heads, and concealed diverters. Built with ceramic disc cartridges and corrosion-resistant chrome finishes for Nigerian water conditions.',
    tag: 'Roca Taps & Mixers',
    image: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Roca Bathroom Accessories',
    desc: 'Complete coordinated Roca bathroom accessory suites including towel rings, soap dispensers, toilet roll holders, robe hooks, and brush holders in matching polished chrome.',
    tag: 'Roca Accessories',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800',
    fallback: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800'
  }
];
