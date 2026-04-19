/**
 * Visual effects library for video editing
 * Provides effects with adjustable parameters
 */

export type EffectType =
  | 'blur'
  | 'brightness'
  | 'contrast'
  | 'saturation'
  | 'hue'
  | 'sepia'
  | 'invert'
  | 'grayscale'
  | 'vignette'
  | 'chromaKey'
  | 'boxBlur'
  | 'motionBlur'
  | 'tilt-shift'
  | 'sharpen';

export type EffectCategory =
  | 'color'
  | 'blur'
  | 'distortion'
  | 'artistic'
  | 'light'
  | 'key';

export interface EffectParameter {
  name: string;
  type: 'slider' | 'color' | 'dropdown';
  min?: number;
  max?: number;
  default: number | string;
  unit?: string;
  label: string;
}

export interface VideoEffect {
  id: string;
  name: string;
  type: EffectType;
  category: EffectCategory;
  description: string;
  icon?: string;
  parameters: EffectParameter[];
}

/**
 * Complete effects library
 */
export const effectsLibrary: VideoEffect[] = [
  // COLOR CATEGORY
  {
    id: 'brightness',
    name: 'Brightness',
    type: 'brightness',
    category: 'color',
    description: 'Adjust clip brightness',
    icon: 'Sun',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: -100,
        max: 100,
        default: 0,
        unit: '%',
        label: 'Intensity',
      },
    ],
  },
  {
    id: 'contrast',
    name: 'Contrast',
    type: 'contrast',
    category: 'color',
    description: 'Adjust clip contrast',
    icon: 'Contrast',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: -100,
        max: 100,
        default: 0,
        unit: '%',
        label: 'Intensity',
      },
    ],
  },
  {
    id: 'saturation',
    name: 'Saturation',
    type: 'saturation',
    category: 'color',
    description: 'Adjust color intensity',
    icon: 'Palette',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: -100,
        max: 100,
        default: 0,
        unit: '%',
        label: 'Saturation',
      },
    ],
  },
  {
    id: 'hue-shift',
    name: 'Hue Shift',
    type: 'hue',
    category: 'color',
    description: 'Rotate color wheel',
    icon: 'RefreshCw',
    parameters: [
      {
        name: 'rotation',
        type: 'slider',
        min: -180,
        max: 180,
        default: 0,
        unit: '°',
        label: 'Rotation',
      },
    ],
  },
  {
    id: 'sepia',
    name: 'Sepia',
    type: 'sepia',
    category: 'color',
    description: 'Vintage sepia tone',
    icon: 'Image',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: 0,
        max: 100,
        default: 50,
        unit: '%',
        label: 'Intensity',
      },
    ],
  },
  {
    id: 'grayscale',
    name: 'Grayscale',
    type: 'grayscale',
    category: 'color',
    description: 'Convert to black and white',
    icon: 'Eye',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: 0,
        max: 100,
        default: 100,
        unit: '%',
        label: 'Intensity',
      },
    ],
  },
  {
    id: 'invert',
    name: 'Invert',
    type: 'invert',
    category: 'color',
    description: 'Invert all colors',
    icon: 'Zap',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: 0,
        max: 100,
        default: 100,
        unit: '%',
        label: 'Intensity',
      },
    ],
  },

  // BLUR CATEGORY
  {
    id: 'blur',
    name: 'Blur',
    type: 'blur',
    category: 'blur',
    description: 'Gaussian blur effect',
    icon: 'Focus',
    parameters: [
      {
        name: 'amount',
        type: 'slider',
        min: 0,
        max: 50,
        default: 10,
        unit: 'px',
        label: 'Amount',
      },
    ],
  },
  {
    id: 'motion-blur',
    name: 'Motion Blur',
    type: 'motionBlur',
    category: 'blur',
    description: 'Simulate motion blur',
    icon: 'Wind',
    parameters: [
      {
        name: 'amount',
        type: 'slider',
        min: 0,
        max: 100,
        default: 20,
        unit: '%',
        label: 'Amount',
      },
      {
        name: 'direction',
        type: 'slider',
        min: 0,
        max: 360,
        default: 0,
        unit: '°',
        label: 'Direction',
      },
    ],
  },
  {
    id: 'tilt-shift',
    name: 'Tilt-Shift',
    type: 'tilt-shift',
    category: 'blur',
    description: 'Selective focus effect',
    icon: 'Aperture',
    parameters: [
      {
        name: 'position',
        type: 'slider',
        min: 0,
        max: 100,
        default: 50,
        unit: '%',
        label: 'Focus Position',
      },
      {
        name: 'blur',
        type: 'slider',
        min: 0,
        max: 50,
        default: 15,
        unit: 'px',
        label: 'Blur Amount',
      },
    ],
  },

  // LIGHT CATEGORY
  {
    id: 'vignette',
    name: 'Vignette',
    type: 'vignette',
    category: 'light',
    description: 'Darken edges',
    icon: 'Smile',
    parameters: [
      {
        name: 'intensity',
        type: 'slider',
        min: 0,
        max: 100,
        default: 30,
        unit: '%',
        label: 'Intensity',
      },
      {
        name: 'radius',
        type: 'slider',
        min: 0.1,
        max: 1,
        default: 0.5,
        unit: '',
        label: 'Radius',
      },
    ],
  },
  {
    id: 'sharpen',
    name: 'Sharpen',
    type: 'sharpen',
    category: 'light',
    description: 'Enhance edges',
    icon: 'Zap',
    parameters: [
      {
        name: 'amount',
        type: 'slider',
        min: 0,
        max: 100,
        default: 50,
        unit: '%',
        label: 'Amount',
      },
    ],
  },

  // KEY CATEGORY (Chroma Key, etc.)
  {
    id: 'chroma-key',
    name: 'Chroma Key',
    type: 'chromaKey',
    category: 'key',
    description: 'Remove green/blue screen',
    icon: 'Trash2',
    parameters: [
      {
        name: 'keyColor',
        type: 'color',
        default: '#00ff00',
        label: 'Key Color',
      },
      {
        name: 'threshold',
        type: 'slider',
        min: 0,
        max: 100,
        default: 30,
        unit: '%',
        label: 'Threshold',
      },
      {
        name: 'softness',
        type: 'slider',
        min: 0,
        max: 100,
        default: 20,
        unit: '%',
        label: 'Softness',
      },
    ],
  },
];

/**
 * Get effect by ID
 */
export const getEffectById = (id: string): VideoEffect | undefined => {
  return effectsLibrary.find(e => e.id === id);
};

/**
 * Get effects by category
 */
export const getEffectsByCategory = (category: EffectCategory): VideoEffect[] => {
  return effectsLibrary.filter(e => e.category === category);
};

/**
 * Get all effect categories
 */
export const getEffectCategories = (): EffectCategory[] => {
  const categories = new Set<EffectCategory>();
  effectsLibrary.forEach(e => categories.add(e.category));
  return Array.from(categories).sort();
};
