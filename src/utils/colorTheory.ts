import { SANDTEX_PALETTE, type SurfaceKey, type SwatchColor } from '../data/showroomData';

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

/**
 * Convert Hex string to RGB
 */
export function hexToRgb(hex: string): RGB {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Convert RGB to Hex string
 */
export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Convert RGB to HSL
 */
export function rgbToHsl({ r, g, b }: RGB): HSL {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Convert HSL to RGB
 */
export function hslToRgb({ h, s, l }: HSL): RGB {
  h = (h % 360 + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else if (h >= 300 && h < 360) {
    r = c; g = 0; b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

function rgbDistance(a: RGB, b: RGB): number {
  return Math.sqrt(
    Math.pow(a.r - b.r, 2) +
    Math.pow(a.g - b.g, 2) +
    Math.pow(a.b - b.b, 2)
  );
}

/**
 * Find the closest official Sandtex paint swatch from a hex color,
 * optionally excluding a set of uppercase hex strings.
 */
function findClosestSandtexExcluding(hex: string, excludeHexes?: Set<string>): SwatchColor {
  const target = hexToRgb(hex);
  let closest: SwatchColor | undefined;
  let minDiff = Infinity;

  for (const swatch of SANDTEX_PALETTE) {
    if (excludeHexes?.has(swatch.hex.toUpperCase())) {
      continue;
    }
    const diff = rgbDistance(target, hexToRgb(swatch.hex));
    if (diff < minDiff) {
      minDiff = diff;
      closest = swatch;
    }
  }

  return closest ?? findClosestSandtexColor(hex);
}

/**
 * Find the closest official Sandtex paint swatch from a hex color
 */
export function findClosestSandtexColor(hex: string): SwatchColor {
  const target = hexToRgb(hex);
  let closest = SANDTEX_PALETTE[0];
  let minDiff = Infinity;

  for (const swatch of SANDTEX_PALETTE) {
    const diff = rgbDistance(target, hexToRgb(swatch.hex));
    if (diff < minDiff) {
      minDiff = diff;
      closest = swatch;
    }
  }

  return closest;
}

const snapHex = (hex: string): string => findClosestSandtexColor(hex).hex;

export interface GeneratedHarmonies {
  complementary: {
    name: string;
    mainWall: string;
    accentWall: string;
    ceiling: string;
    trim: string;
    accents: string;
  };
  monochromatic: {
    name: string;
    mainWall: string;
    accentWall: string;
    ceiling: string;
    trim: string;
    accents: string;
  };
  analogous: {
    name: string;
    mainWall: string;
    accentWall: string;
    ceiling: string;
    trim: string;
    accents: string;
  };
  triadic: {
    name: string;
    mainWall: string;
    accentWall: string;
    ceiling: string;
    trim: string;
    accents: string;
  };
}

/**
 * Generate 4 mathematically harmonious palettes based on an active base hex,
 * snapped to official Sandtex shades.
 */
export function generateHarmoniesFromBase(baseHex: string): GeneratedHarmonies {
  const snappedBase = snapHex(baseHex);
  const hsl = hexToHsl(snappedBase);

  // Complementary (Opposite 180 deg)
  const compHsl = { ...hsl, h: (hsl.h + 180) % 360 };
  const ceilingHsl = { ...hsl, s: Math.min(15, hsl.s), l: 92 };
  const trimHsl = { ...hsl, s: Math.min(20, hsl.s), l: 89 };

  // Monochromatic (Same hue, varied lightness/saturation)
  const monoLight = { ...hsl, l: Math.min(90, hsl.l + 25), s: Math.max(10, hsl.s - 15) };
  const monoDark = { ...hsl, l: Math.max(18, hsl.l - 30), s: Math.min(90, hsl.s + 10) };
  const monoMid = { ...hsl, l: Math.max(25, hsl.l - 15) };

  // Analogous (+30 deg, -30 deg)
  const ana1 = { ...hsl, h: (hsl.h + 30) % 360 };
  const ana2 = { ...hsl, h: (hsl.h - 30 + 360) % 360 };

  // Triadic (+120 deg, +240 deg)
  const tri1 = { ...hsl, h: (hsl.h + 120) % 360 };
  const tri2 = { ...hsl, h: (hsl.h + 240) % 360 };

  const snappedCeiling = snapHex(hslToHex(ceilingHsl));
  const snappedTrim = snapHex(hslToHex(trimHsl));

  return {
    complementary: {
      name: 'Dynamic Complementary',
      mainWall: snappedBase,
      accentWall: snapHex(hslToHex(compHsl)),
      ceiling: snappedCeiling,
      trim: snappedTrim,
      accents: snapHex(hslToHex({ ...compHsl, l: Math.min(85, compHsl.l + 15) })),
    },
    monochromatic: {
      name: 'Architectural Monochrome',
      mainWall: snapHex(hslToHex(monoLight)),
      accentWall: snapHex(hslToHex(monoDark)),
      ceiling: snappedCeiling,
      trim: snapHex(hslToHex({ ...hsl, s: Math.min(14, hsl.s), l: 91 })),
      accents: snapHex(hslToHex(monoMid)),
    },
    analogous: {
      name: 'Serene Analogous',
      mainWall: snappedBase,
      accentWall: snapHex(hslToHex(ana1)),
      ceiling: snappedCeiling,
      trim: snappedTrim,
      accents: snapHex(hslToHex(ana2)),
    },
    triadic: {
      name: 'Vibrant Triadic Balance',
      mainWall: snappedBase,
      accentWall: snapHex(hslToHex(tri1)),
      ceiling: snappedCeiling,
      trim: snappedTrim,
      accents: snapHex(hslToHex(tri2)),
    },
  };
}

export type ArrangementPresetId = 'swap-walls' | 'color-drenched' | 'contrast-trim' | 'calm-balance';

/**
 * Rearrange an active room palette according to an architectural distribution preset,
 * ensuring every resulting surface hex is an official Sandtex shade.
 */
export function applyArrangementPreset(
  colors: Record<SurfaceKey, string>,
  preset: ArrangementPresetId
): Record<SurfaceKey, string> {
  const main = snapHex(colors.mainWall);
  const accent = snapHex(colors.accentWall);
  const ceiling = snapHex(colors.ceiling);
  const trim = snapHex(colors.trim);
  const accents = snapHex(colors.accents);

  switch (preset) {
    case 'swap-walls':
      return {
        mainWall: accent,
        accentWall: main,
        ceiling,
        trim,
        accents,
      };

    case 'color-drenched': {
      const mainHsl = hexToHsl(main);
      const accentHsl = hexToHsl(accent);
      // Anchor on the richer chromatic surface so neutral walls drench into the hero tone
      const anchorHsl = accentHsl.s >= mainHsl.s ? accentHsl : mainHsl;

      const drenchedAccent = findClosestSandtexExcluding(
        hslToHex({
          h: anchorHsl.h,
          s: Math.min(85, Math.max(18, anchorHsl.s + 6)),
          l: Math.max(20, Math.min(46, anchorHsl.l - 6)),
        })
      ).hex;

      const drenchedMain = findClosestSandtexExcluding(
        hslToHex({
          h: anchorHsl.h,
          s: Math.max(14, Math.min(68, Math.round(anchorHsl.s * 0.85))),
          l: Math.min(68, Math.max(46, anchorHsl.l + 18)),
        }),
        new Set([drenchedAccent.toUpperCase()])
      ).hex;

      const drenchedCeiling = findClosestSandtexExcluding(
        hslToHex({
          h: anchorHsl.h,
          s: Math.max(8, Math.min(35, Math.round(anchorHsl.s * 0.45))),
          l: Math.min(88, Math.max(72, anchorHsl.l + 32)),
        }),
        new Set([drenchedAccent.toUpperCase(), drenchedMain.toUpperCase()])
      ).hex;

      const balancedTrim = snapHex(
        hslToHex({ h: anchorHsl.h, s: Math.min(18, anchorHsl.s), l: 89 })
      );

      return {
        mainWall: drenchedMain,
        accentWall: drenchedAccent,
        ceiling: drenchedCeiling,
        trim: balancedTrim,
        accents,
      };
    }

    case 'contrast-trim': {
      const mainHsl = hexToHsl(main);
      const accentHsl = hexToHsl(accent);
      const ceilingHsl = hexToHsl(ceiling);

      const lightMain =
        mainHsl.l >= 65
          ? main
          : snapHex(hslToHex({ h: mainHsl.h, s: Math.min(20, mainHsl.s), l: 86 }));

      const lightCeiling =
        ceilingHsl.l >= 78
          ? ceiling
          : snapHex(hslToHex({ h: ceilingHsl.h, s: Math.min(14, ceilingHsl.s), l: 91 }));

      const contrastTrim =
        accentHsl.l <= 55
          ? accent
          : findClosestSandtexExcluding(
              hslToHex({
                h: (accentHsl.h + 180) % 360,
                s: Math.max(24, Math.min(68, accentHsl.s + 15)),
                l: 26,
              }),
              new Set([lightMain.toUpperCase(), lightCeiling.toUpperCase()])
            ).hex;

      return {
        mainWall: lightMain,
        accentWall: accent,
        ceiling: lightCeiling,
        trim: contrastTrim,
        accents,
      };
    }

    case 'calm-balance': {
      const mainHsl = hexToHsl(main);
      const accentHsl = hexToHsl(accent);
      const accentsHsl = hexToHsl(accents);

      const airyMain = snapHex(
        hslToHex({ h: mainHsl.h, s: Math.min(16, mainHsl.s), l: 86 })
      );
      const airyCeiling = snapHex(
        hslToHex({ h: mainHsl.h, s: Math.min(12, mainHsl.s), l: 91 })
      );
      const airyTrim = snapHex(
        hslToHex({ h: mainHsl.h, s: Math.min(14, mainHsl.s), l: 89 })
      );

      const usedNeutrals = new Set([airyMain.toUpperCase(), airyCeiling.toUpperCase()]);
      const boldAccentWall =
        accentHsl.l <= 62 && !usedNeutrals.has(accent.toUpperCase())
          ? accent
          : findClosestSandtexExcluding(
              hslToHex({
                h: accentHsl.h,
                s: Math.max(32, Math.min(75, accentHsl.s + 20)),
                l: 34,
              }),
              usedNeutrals
            ).hex;

      const boldAccents =
        accentsHsl.s >= 25 &&
        !usedNeutrals.has(accents.toUpperCase()) &&
        accents.toUpperCase() !== boldAccentWall.toUpperCase()
          ? accents
          : findClosestSandtexExcluding(
              hslToHex({
                h: (accentHsl.h + 150) % 360,
                s: 62,
                l: 50,
              }),
              new Set([...usedNeutrals, boldAccentWall.toUpperCase()])
            ).hex;

      return {
        mainWall: airyMain,
        accentWall: boldAccentWall,
        ceiling: airyCeiling,
        trim: airyTrim,
        accents: boldAccents,
      };
    }
  }
}

export interface SmartPairing {
  role: string;
  swatch: SwatchColor;
  targetSurface: SurfaceKey;
}

/**
 * Suggest 4 distinct official Sandtex pairing swatches tailored to a base shade.
 */
export function getSmartPairings(baseHex: string): SmartPairing[] {
  const baseSwatch = findClosestSandtexColor(baseHex);
  const baseHsl = hexToHsl(baseSwatch.hex);
  const usedHexes = new Set<string>([
    baseHex.toUpperCase(),
    baseSwatch.hex.toUpperCase(),
  ]);

  const pickDistinct = (targetHsl: HSL): SwatchColor => {
    const swatch = findClosestSandtexExcluding(hslToHex(targetHsl), usedHexes);
    usedHexes.add(swatch.hex.toUpperCase());
    return swatch;
  };

  // 1. Feature Accent -> accentWall
  const featureSwatch = pickDistinct(
    baseHsl.l >= 60
      ? {
          h: baseHsl.s < 14 ? 214 : (baseHsl.h + 165) % 360,
          s: Math.max(38, Math.min(70, baseHsl.s + 22)),
          l: 28,
        }
      : {
          h: (baseHsl.h + 180) % 360,
          s: Math.max(20, Math.min(55, baseHsl.s)),
          l: 76,
        }
  );

  // 2. Soft Ceiling -> ceiling
  const ceilingSwatch = pickDistinct({
    h: baseHsl.h,
    s: Math.min(14, baseHsl.s),
    l: 91,
  });

  // 3. Architectural Trim -> trim
  const trimSwatch = pickDistinct(
    baseHsl.l >= 80
      ? { h: baseHsl.h, s: 12, l: 26 }
      : { h: baseHsl.h, s: Math.min(18, baseHsl.s), l: 89 }
  );

  // 4. Warm Accent -> accents
  const warmHue = baseHsl.h >= 20 && baseHsl.h <= 65 ? (baseHsl.h + 150) % 360 : 40;
  const warmAccentSwatch = pickDistinct({
    h: warmHue,
    s: 64,
    l: 52,
  });

  return [
    { role: 'Feature Accent', swatch: featureSwatch, targetSurface: 'accentWall' },
    { role: 'Soft Ceiling', swatch: ceilingSwatch, targetSurface: 'ceiling' },
    { role: 'Architectural Trim', swatch: trimSwatch, targetSurface: 'trim' },
    { role: 'Warm Accent', swatch: warmAccentSwatch, targetSurface: 'accents' },
  ];
}
