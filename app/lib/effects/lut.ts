/**
 * Look-Up Table (LUT) system for color grading
 * Provides cinematic color grading presets
 */

export interface LUTPreset {
  id: string;
  name: string;
  category: 'cinematic' | 'vintage' | 'modern' | 'artistic' | 'skin-tone';
  description: string;
  // CSS filter string or color matrix values
  colorMatrix?: string; // 20-value matrix as CSV
  curves?: {
    r: Array<[number, number]>; // input, output pairs
    g: Array<[number, number]>;
    b: Array<[number, number]>;
  };
  saturation?: number; // -100 to 100
  contrast?: number; // -100 to 100
  brightness?: number; // -100 to 100
  temperature?: number; // -50 (cool) to 50 (warm)
  tint?: number; // -50 (green) to 50 (magenta)
  highlights?: number; // brightness of highlights
  shadows?: number; // brightness of shadows
  midtones?: number; // brightness of midtones
  author?: string;
}

/**
 * Complete LUT preset library
 * Professional color grades ready to apply
 */
export const lutLibrary: LUTPreset[] = [
  // CINEMATIC PRESETS
  {
    id: 'cinematic-teal-orange',
    name: 'Teal & Orange',
    category: 'cinematic',
    description: 'Classic teal shadows, orange highlights',
    saturation: 15,
    contrast: 20,
    brightness: 0,
    temperature: 10,
    tint: -5,
    highlights: 5,
    shadows: -5,
    midtones: 0,
  },
  {
    id: 'cinematic-desaturated-cool',
    name: 'Desaturated Cool',
    category: 'cinematic',
    description: 'Cool, moody, slightly desaturated look',
    saturation: -20,
    contrast: 15,
    brightness: -5,
    temperature: -30,
    tint: -10,
    highlights: -5,
    shadows: 10,
    midtones: -5,
  },
  {
    id: 'cinematic-warm-golden',
    name: 'Warm Golden',
    category: 'cinematic',
    description: 'Warm, golden hour aesthetic',
    saturation: 25,
    contrast: 10,
    brightness: 10,
    temperature: 40,
    tint: 15,
    highlights: 10,
    shadows: 0,
    midtones: 5,
  },

  // VINTAGE PRESETS
  {
    id: 'vintage-kodachrome',
    name: 'Kodachrome',
    category: 'vintage',
    description: '1950s saturated color film look',
    saturation: 35,
    contrast: 25,
    brightness: 5,
    temperature: 20,
    tint: 10,
    highlights: 15,
    shadows: 5,
    midtones: 10,
  },
  {
    id: 'vintage-expired-film',
    name: 'Expired Film',
    category: 'vintage',
    description: 'Faded, aged film stock appearance',
    saturation: -30,
    contrast: -15,
    brightness: 15,
    temperature: 35,
    tint: 5,
    highlights: 20,
    shadows: 10,
    midtones: 5,
  },
  {
    id: 'vintage-faded-80s',
    name: 'Faded 80s',
    category: 'vintage',
    description: '1980s faded VHS aesthetic',
    saturation: -25,
    contrast: -10,
    brightness: 12,
    temperature: 25,
    tint: 20,
    highlights: 15,
    shadows: 0,
    midtones: 8,
  },

  // MODERN PRESETS
  {
    id: 'modern-high-contrast',
    name: 'High Contrast',
    category: 'modern',
    description: 'Bold, punchy modern look',
    saturation: 20,
    contrast: 40,
    brightness: 0,
    temperature: 0,
    tint: 0,
    highlights: 10,
    shadows: -10,
    midtones: 0,
  },
  {
    id: 'modern-flat',
    name: 'Flat Modern',
    category: 'modern',
    description: 'Flat, matte contemporary style',
    saturation: 10,
    contrast: -20,
    brightness: 5,
    temperature: 5,
    tint: 5,
    highlights: 5,
    shadows: 5,
    midtones: 0,
  },
  {
    id: 'modern-neon',
    name: 'Neon Vibes',
    category: 'modern',
    description: 'Saturated neon-influenced palette',
    saturation: 50,
    contrast: 35,
    brightness: 5,
    temperature: -20,
    tint: 25,
    highlights: 0,
    shadows: -15,
    midtones: 10,
  },

  // ARTISTIC PRESETS
  {
    id: 'artistic-black-white',
    name: 'B&W Plus',
    category: 'artistic',
    description: 'Black and white with subtle tinting',
    saturation: -100,
    contrast: 25,
    brightness: 0,
    temperature: 10,
    tint: 5,
    highlights: 5,
    shadows: -5,
    midtones: 0,
  },
  {
    id: 'artistic-monochrome-sepia',
    name: 'Sepia Tone',
    category: 'artistic',
    description: 'Classic sepia monochrome',
    saturation: -100,
    contrast: 10,
    brightness: 5,
    temperature: 50,
    tint: 10,
    highlights: 10,
    shadows: 5,
    midtones: 5,
  },
  {
    id: 'artistic-bleach-bypass',
    name: 'Bleach Bypass',
    category: 'artistic',
    description: 'High contrast, desaturated look',
    saturation: -50,
    contrast: 50,
    brightness: -5,
    temperature: -10,
    tint: -5,
    highlights: 20,
    shadows: -10,
    midtones: 0,
  },

  // SKIN-TONE PRESETS
  {
    id: 'skin-warm-friendly',
    name: 'Warm & Friendly',
    category: 'skin-tone',
    description: 'Flattering warm tones for portraits',
    saturation: 10,
    contrast: 5,
    brightness: 5,
    temperature: 30,
    tint: 15,
    highlights: 5,
    shadows: 5,
    midtones: 5,
  },
  {
    id: 'skin-cool-professional',
    name: 'Cool Professional',
    category: 'skin-tone',
    description: 'Cool, professional portrait grade',
    saturation: 5,
    contrast: 15,
    brightness: 0,
    temperature: -15,
    tint: -10,
    highlights: 0,
    shadows: 10,
    midtones: 0,
  },
  {
    id: 'skin-natural-balanced',
    name: 'Natural Balance',
    category: 'skin-tone',
    description: 'Neutral, natural skin tone preservation',
    saturation: 0,
    contrast: 10,
    brightness: 0,
    temperature: 0,
    tint: 0,
    highlights: 0,
    shadows: 0,
    midtones: 0,
  },
];

/**
 * Get LUT by ID
 */
export const getLUTById = (id: string): LUTPreset | undefined => {
  return lutLibrary.find(lut => lut.id === id);
};

/**
 * Get LUTs by category
 */
export const getLUTsByCategory = (category: LUTPreset['category']): LUTPreset[] => {
  return lutLibrary.filter(lut => lut.category === category);
};

/**
 * Get all LUT categories
 */
export const getLUTCategories = (): LUTPreset['category'][] => {
  const categories = new Set<LUTPreset['category']>();
  lutLibrary.forEach(lut => categories.add(lut.category));
  return Array.from(categories);
};

/**
 * Apply LUT to image using CSS filters
 * Returns a CSS filter string
 */
export const getLUTFilterString = (lut: LUTPreset): string => {
  const filters: string[] = [];

  // Brightness
  if (lut.brightness !== undefined && lut.brightness !== 0) {
    const value = 100 + lut.brightness;
    filters.push(`brightness(${value}%)`);
  }

  // Contrast
  if (lut.contrast !== undefined && lut.contrast !== 0) {
    const value = 100 + lut.contrast;
    filters.push(`contrast(${value}%)`);
  }

  // Saturation
  if (lut.saturation !== undefined && lut.saturation !== 0) {
    const value = 100 + lut.saturation;
    filters.push(`saturate(${value}%)`);
  }

  // Temperature (approximate with hue rotation)
  if (lut.temperature !== undefined && lut.temperature !== 0) {
    const hueRotation = lut.temperature * 0.36; // -50 to 50 maps to -18 to 18 degrees
    filters.push(`hue-rotate(${hueRotation}deg)`);
  }

  return filters.join(' ');
};

/**
 * Blend two LUTs together
 * Returns a new LUT with interpolated values
 */
export const blendLUTs = (lut1: LUTPreset, lut2: LUTPreset, amount: number): LUTPreset => {
  const clamp = (val: number) => Math.max(-100, Math.min(100, val));

  return {
    id: `blend-${lut1.id}-${lut2.id}`,
    name: `${lut1.name} + ${lut2.name}`,
    category: lut1.category,
    description: 'Blended LUT',
    saturation: clamp(
      (lut1.saturation ?? 0) * (1 - amount) + (lut2.saturation ?? 0) * amount,
    ),
    contrast: clamp(
      (lut1.contrast ?? 0) * (1 - amount) + (lut2.contrast ?? 0) * amount,
    ),
    brightness: clamp(
      (lut1.brightness ?? 0) * (1 - amount) + (lut2.brightness ?? 0) * amount,
    ),
    temperature: clamp(
      (lut1.temperature ?? 0) * (1 - amount) + (lut2.temperature ?? 0) * amount,
    ),
    tint: clamp((lut1.tint ?? 0) * (1 - amount) + (lut2.tint ?? 0) * amount),
    highlights: clamp(
      (lut1.highlights ?? 0) * (1 - amount) + (lut2.highlights ?? 0) * amount,
    ),
    shadows: clamp(
      (lut1.shadows ?? 0) * (1 - amount) + (lut2.shadows ?? 0) * amount,
    ),
    midtones: clamp(
      (lut1.midtones ?? 0) * (1 - amount) + (lut2.midtones ?? 0) * amount,
    ),
  };
};
