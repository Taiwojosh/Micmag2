import { SANDTEX_COLORS, SandtexColorGroup } from './sandtexColors';

export interface SwatchColor {
  id: string;
  name: string;
  hex: string;
  category: SandtexColorGroup | string;
  code: string;
  productLine: string;
  desc: string;
  isDark?: boolean;
}

export interface ColorHarmony {
  id: string;
  name: string;
  tagline: string;
  description: string;
  mainWall: string; // hex
  accentWall: string; // hex
  ceiling: string; // hex
  trim: string; // hex
  accents: string; // hex
  tags: string[];
}

export type RoomTypeId = 'living-room' | 'master-bedroom' | 'dining-kitchen' | 'exterior-facade' | 'bathroom';

export interface RoomType {
  id: RoomTypeId;
  name: string;
  subtitle: string;
  icon: string;
  description: string;
  defaultColors: {
    mainWall: string;
    accentWall: string;
    ceiling: string;
    trim: string;
    accents: string;
  };
}

export type SurfaceKey = 'mainWall' | 'accentWall' | 'ceiling' | 'trim' | 'accents';

export interface SurfaceInfo {
  key: SurfaceKey;
  label: string;
  icon: string;
  desc: string;
  recommendedFinish: string;
}

export type LightingMode = 'daylight' | 'warm' | 'cool';
export type FinishType = 'matt' | 'silk' | 'textured' | 'gloss';

export const SURFACES: SurfaceInfo[] = [
  {
    key: 'mainWall',
    label: 'Main Wall',
    icon: '🎨',
    desc: 'Dominant 60% room wall surface',
    recommendedFinish: 'Sandtex Matt / Silk',
  },
  {
    key: 'accentWall',
    label: 'Accent / Feature Wall',
    icon: '🖌️',
    desc: '30% feature wall behind TV, headboard or art',
    recommendedFinish: 'Sandtex Silk / FineBuild',
  },
  {
    key: 'ceiling',
    label: 'Ceiling',
    icon: '🏛️',
    desc: 'Overhead ceiling & pop cornice',
    recommendedFinish: 'Sandtex Matt (Non-Reflective)',
  },
  {
    key: 'trim',
    label: 'Trim & Moulding',
    icon: '📐',
    desc: 'Skirting boards, architraves & door frames',
    recommendedFinish: 'Sandtex Gloss / Satin',
  },
  {
    key: 'accents',
    label: 'Accents & Furniture',
    icon: '🛋️',
    desc: 'Curtains, cushions & statement decor',
    recommendedFinish: 'Complementary Tone',
  },
];

export const ROOM_TYPES: RoomType[] = [
  {
    id: 'living-room',
    name: 'Modern Living Room',
    subtitle: 'Contemporary lounge with feature TV wall & lounge seating',
    icon: 'Sofa',
    description: 'Perfect for testing 60-30-10 color combinations in high-traffic family lounges.',
    defaultColors: {
      mainWall: '#DDD6C3', // Off White (Sandtex)
      accentWall: '#243142', // Navy Blue (Sandtex)
      ceiling: '#EEEBE0', // Apple White (Sandtex)
      trim: '#EAE4DA', // Bone White (Sandtex)
      accents: '#DBA220', // Golden Yellow (Sandtex)
    },
  },
  {
    id: 'master-bedroom',
    name: 'Master Bedroom Suite',
    subtitle: 'Serene sanctuary with upholstered headboard & warm ambient lights',
    icon: 'BedDouble',
    description: 'Experiment with relaxing, restful tones for restful sleep and cozy luxury.',
    defaultColors: {
      mainWall: '#CCD3BF', // Aspen Whispers (Sandtex)
      accentWall: '#1F5139', // National Green (Sandtex)
      ceiling: '#E5EBE2', // Mountain Air (Sandtex)
      trim: '#EAE4DA', // Bone White (Sandtex)
      accents: '#BA9E74', // Rich Cream (Sandtex)
    },
  },
  {
    id: 'dining-kitchen',
    name: 'Dining & Kitchen',
    subtitle: 'Open-concept culinary space with feature dining backdrop',
    icon: 'Utensils',
    description: 'Test appetizing warm tones, clean neutrals, and easy-wipe silk vinyl finishes.',
    defaultColors: {
      mainWall: '#EFE6DA', // Rose Dawn (Sandtex)
      accentWall: '#C53B21', // Orange Crush (Sandtex)
      ceiling: '#EEEBE0', // Apple White (Sandtex)
      trim: '#343233', // Bitter Chocolate (Sandtex)
      accents: '#DF7935', // Orange (Sandtex)
    },
  },
  {
    id: 'exterior-facade',
    name: 'Exterior Duplex Facade',
    subtitle: 'Contemporary architectural exterior with pillar accents',
    icon: 'Home',
    description: 'Test Sandtex Weathershield & FineBuild for durable, UV-resistant curb appeal.',
    defaultColors: {
      mainWall: '#616665', // Pale Grey (Sandtex)
      accentWall: '#414A4E', // Dark Grey (Sandtex)
      ceiling: '#EAE4DA', // Bone White (Sandtex)
      trim: '#343233', // Bitter Chocolate (Sandtex)
      accents: '#CC252C', // Lekki Red (Sandtex)
    },
  },
  {
    id: 'bathroom',
    name: 'Luxury Bathroom Suite',
    subtitle: 'Modern European sanitary suite with vanity feature zone',
    icon: 'Bath',
    description: 'Simulate moisture-resistant Caplux prep systems and elegant bathroom wall colors.',
    defaultColors: {
      mainWall: '#BDCCC2', // Mist Blue (Sandtex)
      accentWall: '#1D658C', // Brilliant Blue (Sandtex)
      ceiling: '#E5EBE2', // Mountain Air (Sandtex)
      trim: '#EAE4DA', // Bone White (Sandtex)
      accents: '#243142', // Navy Blue (Sandtex)
    },
  },
];

// Map the official 120 Sandtex Colors into the showroom palette
export const SANDTEX_PALETTE: SwatchColor[] = SANDTEX_COLORS.map((c) => ({
  id: `stx-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  name: c.name,
  hex: c.hex,
  category: c.group,
  code: c.code,
  productLine: 'Sandtex Matt / Silk / FineBuild',
  desc: c.desc || `${c.name} — authentic Sandtex coating formulated by CAP Plc.`,
  isDark: c.isDark,
}));

export const DESIGNER_HARMONIES: ColorHarmony[] = [
  {
    id: 'ikoyi-modernist',
    name: 'Ikoyi Modernist',
    tagline: 'Deep Navy Blue & Off-White',
    description: 'A prestigious high-contrast balance of rich navy feature walls softened by warm off-white tones.',
    mainWall: '#DDD6C3', // Off White
    accentWall: '#243142', // Navy Blue
    ceiling: '#EEEBE0', // Apple White
    trim: '#EAE4DA', // Bone White
    accents: '#DBA220', // Golden Yellow
    tags: ['Luxury', 'Living Room', 'High-Contrast'],
  },
  {
    id: 'victoria-island-sunset',
    name: 'VI Sunset Terracotta',
    tagline: 'Orange Crush & Rose Dawn',
    description: 'Sun-drenched warmth celebrating earth, terracotta, and warm golden lighting.',
    mainWall: '#EFE6DA', // Rose Dawn
    accentWall: '#C53B21', // Orange Crush
    ceiling: '#E4DBCA', // Sugar Cookie
    trim: '#845B42', // Sienna
    accents: '#DF7935', // Orange
    tags: ['Warm & Cozy', 'Dining', 'Terracotta'],
  },
  {
    id: 'botanical-sanctuary',
    name: 'Botanical Sanctuary',
    tagline: 'Aspen Whispers & National Green',
    description: 'Calming biophilic greenery that reduces stress and connects indoor spaces to nature.',
    mainWall: '#CCD3BF', // Aspen Whispers
    accentWall: '#1F5139', // National Green
    ceiling: '#D2DBD2', // Icy Wind
    trim: '#EAE4DA', // Bone White
    accents: '#DBA220', // Golden Yellow
    tags: ['Relaxing', 'Bedroom', 'Biophilic'],
  },
  {
    id: 'coastal-eko',
    name: 'Eko Coastal Breeze',
    tagline: 'Mist Blue & Blue Blood',
    description: 'Refreshing Atlantic-inspired palette that maximizes natural light and spaciousness.',
    mainWall: '#BDCCC2', // Mist Blue
    accentWall: '#14619A', // Blue Blood
    ceiling: '#E5EBE2', // Mountain Air
    trim: '#EAE4DA', // Bone White
    accents: '#7A9CB0', // Ocean Wave
    tags: ['Fresh', 'Bathroom', 'Airy'],
  },
  {
    id: 'lekki-prestige-red',
    name: 'Lekki Prestige Red',
    tagline: 'Signature Lekki Red & Off-White',
    description: 'Bold architectural statement featuring Nigeria’s iconic Lekki Red against clean neutrals.',
    mainWall: '#DDD6C3', // Off White
    accentWall: '#CC252C', // Lekki Red
    ceiling: '#EEEBE0', // Apple White
    trim: '#343233', // Bitter Chocolate
    accents: '#DBA220', // Golden Yellow
    tags: ['Prestige', 'Feature Wall', 'Iconic'],
  },
  {
    id: 'contemporary-monochrome',
    name: 'Contemporary Monochrome',
    tagline: 'Silver Grey & Dark Grey',
    description: 'Architectural monochrome styling with rich tactile texture for clean minimalism.',
    mainWall: '#949391', // Silver Grey
    accentWall: '#414A4E', // Dark Grey
    ceiling: '#EAE4DA', // Bone White
    trim: '#343233', // Bitter Chocolate
    accents: '#CC252C', // Lekki Red
    tags: ['Modern', 'Exterior', 'Minimalist'],
  },
];

export const ROOM_STYLE_COMBINATIONS: Record<RoomTypeId, ColorHarmony[]> = {
  'living-room': [
    {
      id: 'lr-ikoyi-modernist',
      name: 'Ikoyi Modernist',
      tagline: 'Regal Navy Contrast',
      description: 'Prestigious navy feature wall anchored by Off White plaster and burnished gold accents.',
      mainWall: '#DDD6C3', // Off White
      accentWall: '#243142', // Navy Blue
      ceiling: '#EEEBE0', // Apple White
      trim: '#EAE4DA', // Bone White
      accents: '#DBA220', // Golden Yellow
      tags: ['Luxury', 'High-Contrast', 'Lounge'],
    },
    {
      id: 'lr-quiet-luxury',
      name: 'Quiet Luxury',
      tagline: 'Warm Cashmere Neutrals',
      description: 'Tailored Bone White and Pale Mushroom layering with deep Coconut trim for understated calm.',
      mainWall: '#EAE4DA', // Bone White
      accentWall: '#CBB5A4', // Pale Mushroom
      ceiling: '#EEEBE0', // Apple White
      trim: '#534C49', // Coconut
      accents: '#BA9E74', // Rich Cream
      tags: ['Quiet Luxury', 'Neutral', 'Timeless'],
    },
    {
      id: 'lr-warm-terracotta',
      name: 'Warm Terracotta',
      tagline: 'Sunlit Earth Glow',
      description: 'Table Linen walls paired with spiced Minium clay and warm Sienna trim for inviting evenings.',
      mainWall: '#E7DBCB', // Table Linen
      accentWall: '#AE563D', // Minium
      ceiling: '#EFE6DA', // Rose Dawn
      trim: '#845B42', // Sienna
      accents: '#CCA752', // Titian Gold
      tags: ['Warm', 'Terracotta', 'Hosting'],
    },
    {
      id: 'lr-botanical-calm',
      name: 'Botanical Calm',
      tagline: 'Organic Leaf Serenity',
      description: 'Airy Sea Holly backdrop balanced by deep Leaf Green cabinetry and warm Barley accents.',
      mainWall: '#D2DBCA', // Sea Holly
      accentWall: '#526242', // Leaf Green
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#EAE4DA', // Bone White
      accents: '#D2B485', // Barley
      tags: ['Botanical', 'Serene', 'Organic'],
    },
  ],
  'master-bedroom': [
    {
      id: 'mb-emerald-sanctuary',
      name: 'Emerald Sanctuary',
      tagline: 'Restful Forest Retreat',
      description: 'Whisper-soft Aspen Whispers paired with deep National Green behind an upholstered headboard.',
      mainWall: '#CCD3BF', // Aspen Whispers
      accentWall: '#1F5139', // National Green
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#EAE4DA', // Bone White
      accents: '#BA9E74', // Rich Cream
      tags: ['Biophilic', 'Restful', 'Suite'],
    },
    {
      id: 'mb-velvet-dusk',
      name: 'Velvet Dusk',
      tagline: 'Soft Dusty Rose',
      description: 'Magnolia plaster meets muted Dusky Pink and warm Russet trim for an intimate boutique suite.',
      mainWall: '#EEDACF', // Magnolia
      accentWall: '#BCA29A', // Dusky Pink
      ceiling: '#EFE6DA', // Rose Dawn
      trim: '#7B5D54', // Russet
      accents: '#CBB2A3', // Symphony
      tags: ['Romantic', 'Boutique', 'Soft'],
    },
    {
      id: 'mb-midnight-azure',
      name: 'Midnight Azure',
      tagline: 'Deep Slumber Calm',
      description: 'Cool Mist Blue walls grounded by deep Solent Blue and crisp Bone White mouldings.',
      mainWall: '#BDCCC2', // Mist Blue
      accentWall: '#334954', // Solent Blue
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#EAE4DA', // Bone White
      accents: '#98B9C4', // Babbling Brook
      tags: ['Coastal', 'Cool', 'Tranquil'],
    },
    {
      id: 'mb-linen-cocoon',
      name: 'Linen Cocoon',
      tagline: 'Warm Stone Cocoon',
      description: 'Buttery Gentle Yellow walls and warm Calabash headboard zone for quiet morning light.',
      mainWall: '#EBDFC4', // Gentle Yellow
      accentWall: '#B8A593', // Calabash
      ceiling: '#EEEBE0', // Apple White
      trim: '#4E4B4A', // Dark Mushroom
      accents: '#8F7B6B', // Hazel Brown
      tags: ['Cozy', 'Minimal', 'Warm'],
    },
  ],
  'dining-kitchen': [
    {
      id: 'dk-vi-sunset',
      name: 'VI Sunset Spice',
      tagline: 'Appetizing Amber Warmth',
      description: 'Rose Dawn perimeter walls energized by Orange Crush and rich Bitter Chocolate trim.',
      mainWall: '#EFE6DA', // Rose Dawn
      accentWall: '#C53B21', // Orange Crush
      ceiling: '#EEEBE0', // Apple White
      trim: '#343233', // Bitter Chocolate
      accents: '#DF7935', // Orange
      tags: ['Vibrant', 'Culinary', 'Warm'],
    },
    {
      id: 'dk-sage-bistro',
      name: 'Sage Bistro',
      tagline: 'Fresh Herb Crispness',
      description: 'Crisp Jasmine White walls paired with Peppermint joinery and deep Olive Drab contrast.',
      mainWall: '#EBE5D7', // Jasmine White
      accentWall: '#A9C7B5', // Peppermint
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#394039', // Olive Drab
      accents: '#CCA752', // Titian Gold
      tags: ['Fresh', 'Kitchen', 'Modern'],
    },
    {
      id: 'dk-cinnamon-salon',
      name: 'Cinnamon Salon',
      tagline: 'Rich Hosting Drama',
      description: 'Creamy Sugar Cookie dining walls anchored by Cinnamon Spice and Golden Yellow highlights.',
      mainWall: '#E4DBCA', // Sugar Cookie
      accentWall: '#893D2B', // Cinnamon Spice
      ceiling: '#EEEBE0', // Apple White
      trim: '#5D433B', // Rich Brown
      accents: '#DBA220', // Golden Yellow
      tags: ['Hosting', 'Dining', 'Rich'],
    },
    {
      id: 'dk-nordic-slate',
      name: 'Nordic Slate',
      tagline: 'Crisp Culinary Contrast',
      description: 'Bright Apple White walls with deep Pacific Blue cabinetry and Silver Lining metallic tones.',
      mainWall: '#EEEBE0', // Apple White
      accentWall: '#416D82', // Pacific Blue
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#414A4E', // Dark Grey
      accents: '#B4B9B9', // Silver Lining
      tags: ['Crisp', 'Contemporary', 'Clean'],
    },
  ],
  'exterior-facade': [
    {
      id: 'ex-monochrome-slate',
      name: 'Monochrome Slate',
      tagline: 'Architectural Stone Curb',
      description: 'Weather-hardy Pale Grey and Dark Grey pillars with Bitter Chocolate gates and Lekki Red accent.',
      mainWall: '#616665', // Pale Grey
      accentWall: '#414A4E', // Dark Grey
      ceiling: '#EAE4DA', // Bone White
      trim: '#343233', // Bitter Chocolate
      accents: '#CC252C', // Lekki Red
      tags: ['Contemporary', 'UV-Shield', 'Duplex'],
    },
    {
      id: 'ex-limestone-villa',
      name: 'Limestone Villa',
      tagline: 'Sunlit Limestone Estate',
      description: 'Warm Off White render balanced by Midstone columns, Bone White soffits, and Sienna doors.',
      mainWall: '#DDD6C3', // Off White
      accentWall: '#7B745F', // Midstone
      ceiling: '#EAE4DA', // Bone White
      trim: '#534C49', // Coconut
      accents: '#845B42', // Sienna
      tags: ['Mediterranean', 'Classic', 'Estate'],
    },
    {
      id: 'ex-tropical-lovat',
      name: 'Tropical Lovat',
      tagline: 'Earthy Olive Facade',
      description: 'Spray Green exterior body paired with Casuarina Lovat recesses and warm Cream 3040 fascia.',
      mainWall: '#8A8A77', // Spray Green
      accentWall: '#485043', // Casuarina Lovat
      ceiling: '#DCC2A3', // Cream 3040
      trim: '#394039', // Olive Drab
      accents: '#C96A1E', // Shiloh
      tags: ['Biophilic', 'Weathershield', 'Garden'],
    },
    {
      id: 'ex-sandstone-prestige',
      name: 'Sandstone Prestige',
      tagline: 'Gilded Lagos Manor',
      description: 'Timeless Cream 3040 elevation with Stone Grey piers and crisp Dark Grey architectural metalwork.',
      mainWall: '#DCC2A3', // Cream 3040
      accentWall: '#67645F', // Stone Grey
      ceiling: '#EBE5D7', // Jasmine White
      trim: '#414A4E', // Dark Grey
      accents: '#A57D59', // Bamboo
      tags: ['Prestige', 'Classic', 'Warm'],
    },
  ],
  bathroom: [
    {
      id: 'ba-atlantic-spa',
      name: 'Atlantic Spa',
      tagline: 'Cool Coastal Clarity',
      description: 'Mist Blue walls paired with luminous Brilliant Blue vanity zone and crisp Bone White trims.',
      mainWall: '#BDCCC2', // Mist Blue
      accentWall: '#1D658C', // Brilliant Blue
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#EAE4DA', // Bone White
      accents: '#243142', // Navy Blue
      tags: ['Spa', 'Fresh', 'Moisture-Safe'],
    },
    {
      id: 'ba-mineral-hammam',
      name: 'Mineral Hammam',
      tagline: 'Serene Stone Calm',
      description: 'Warm Bone White surround with Silver Grey wet-zone paneling and deep Dark Grey fixtures.',
      mainWall: '#EAE4DA', // Bone White
      accentWall: '#949391', // Silver Grey
      ceiling: '#EEEBE0', // Apple White
      trim: '#414A4E', // Dark Grey
      accents: '#8F7B6B', // Hazel Brown
      tags: ['Hammam', 'Minimalist', 'Calm'],
    },
    {
      id: 'ba-eucalyptus-mist',
      name: 'Eucalyptus Mist',
      tagline: 'Botanical Steam Suite',
      description: 'Frosty Icy Wind walls accented by Skye Blue tiles and gentle Water Green spa textiles.',
      mainWall: '#D2DBD2', // Icy Wind
      accentWall: '#598375', // Skye Blue
      ceiling: '#E5EBE2', // Mountain Air
      trim: '#EAE4DA', // Bone White
      accents: '#B4C7B3', // Water Green
      tags: ['Botanical', 'Airy', 'Resort'],
    },
    {
      id: 'ba-blush-marble',
      name: 'Blush Marble',
      tagline: 'Soft Chalky Luxury',
      description: 'Refined Isabella walls paired with warm Symphony niche detailing and Titian Gold accents.',
      mainWall: '#D8CCCA', // Isabella
      accentWall: '#CBB2A3', // Symphony
      ceiling: '#EFE6DA', // Rose Dawn
      trim: '#EAE4DA', // Bone White
      accents: '#CCA752', // Titian Gold
      tags: ['Luxury', 'Powder Room', 'Soft'],
    },
  ],
};
