/**
 * Enhanced transition effects library
 * Provides transition definitions with timing and customization options
 */

export type TransitionPresentation =
  | 'fade'
  | 'wipe'
  | 'clockWipe'
  | 'slide'
  | 'flip'
  | 'iris'
  | 'crossDissolve'
  | 'zoomIn'
  | 'zoomOut'
  | 'spin'
  | 'push'
  | 'pull'
  | 'revealLeft'
  | 'revealRight'
  | 'revealUp'
  | 'revealDown';

export type TransitionTiming = 'spring' | 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

export interface TransitionEffect {
  id: string;
  name: string;
  category: 'dissolve' | 'wipe' | 'geometric' | '3d' | 'reveal';
  presentation: TransitionPresentation;
  defaultDurationInFrames: number; // at 30fps
  icon?: string; // icon name for UI
  description: string;
  properties?: {
    direction?: 'left' | 'right' | 'up' | 'down' | 'clockwise' | 'counterclockwise';
    amount?: number; // 0-100 for intensity
  };
}

/**
 * Complete transition library with enhanced options
 */
export const transitionLibrary: TransitionEffect[] = [
  // DISSOLVE CATEGORY
  {
    id: 'cross-dissolve',
    name: 'Cross Dissolve',
    category: 'dissolve',
    presentation: 'crossDissolve',
    defaultDurationInFrames: 15, // 0.5s at 30fps
    icon: 'Blend',
    description: 'Fade between clips',
  },
  {
    id: 'fade',
    name: 'Fade',
    category: 'dissolve',
    presentation: 'fade',
    defaultDurationInFrames: 15,
    icon: 'Sun',
    description: 'Fade to black and back',
  },

  // WIPE CATEGORY
  {
    id: 'wipe-left',
    name: 'Wipe Left',
    category: 'wipe',
    presentation: 'wipe',
    defaultDurationInFrames: 12,
    icon: 'ArrowLeft',
    description: 'Wipe left across screen',
    properties: { direction: 'left' },
  },
  {
    id: 'wipe-right',
    name: 'Wipe Right',
    category: 'wipe',
    presentation: 'wipe',
    defaultDurationInFrames: 12,
    icon: 'ArrowRight',
    description: 'Wipe right across screen',
    properties: { direction: 'right' },
  },
  {
    id: 'wipe-up',
    name: 'Wipe Up',
    category: 'wipe',
    presentation: 'wipe',
    defaultDurationInFrames: 12,
    icon: 'ArrowUp',
    description: 'Wipe upward',
    properties: { direction: 'up' },
  },
  {
    id: 'wipe-down',
    name: 'Wipe Down',
    category: 'wipe',
    presentation: 'wipe',
    defaultDurationInFrames: 12,
    icon: 'ArrowDown',
    description: 'Wipe downward',
    properties: { direction: 'down' },
  },
  {
    id: 'clock-wipe',
    name: 'Clock Wipe',
    category: 'wipe',
    presentation: 'clockWipe',
    defaultDurationInFrames: 15,
    icon: 'Clock',
    description: 'Clock-like wipe motion',
  },

  // GEOMETRIC CATEGORY
  {
    id: 'slide-left',
    name: 'Slide Left',
    category: 'geometric',
    presentation: 'slide',
    defaultDurationInFrames: 12,
    icon: 'Maximize2',
    description: 'Slide in from right',
    properties: { direction: 'left' },
  },
  {
    id: 'slide-right',
    name: 'Slide Right',
    category: 'geometric',
    presentation: 'slide',
    defaultDurationInFrames: 12,
    icon: 'Minimize2',
    description: 'Slide in from left',
    properties: { direction: 'right' },
  },
  {
    id: 'zoom-in',
    name: 'Zoom In',
    category: 'geometric',
    presentation: 'zoomIn',
    defaultDurationInFrames: 15,
    icon: 'ZoomIn',
    description: 'Zoom into next clip',
  },
  {
    id: 'zoom-out',
    name: 'Zoom Out',
    category: 'geometric',
    presentation: 'zoomOut',
    defaultDurationInFrames: 15,
    icon: 'ZoomOut',
    description: 'Zoom out to next clip',
  },
  {
    id: 'iris-in',
    name: 'Iris In',
    category: 'geometric',
    presentation: 'iris',
    defaultDurationInFrames: 12,
    icon: 'Circle',
    description: 'Circular iris transition',
  },

  // 3D CATEGORY
  {
    id: 'flip',
    name: 'Flip',
    category: '3d',
    presentation: 'flip',
    defaultDurationInFrames: 18,
    icon: 'Rotate3D',
    description: '3D flip transition',
  },
  {
    id: 'spin-cw',
    name: 'Spin Clockwise',
    category: '3d',
    presentation: 'spin',
    defaultDurationInFrames: 15,
    icon: 'RotateCw',
    description: 'Spin clockwise',
    properties: { direction: 'clockwise' },
  },
  {
    id: 'spin-ccw',
    name: 'Spin Counter-Clockwise',
    category: '3d',
    presentation: 'spin',
    defaultDurationInFrames: 15,
    icon: 'RotateCcw',
    description: 'Spin counter-clockwise',
    properties: { direction: 'counterclockwise' },
  },

  // REVEAL CATEGORY
  {
    id: 'reveal-left',
    name: 'Reveal Left',
    category: 'reveal',
    presentation: 'revealLeft',
    defaultDurationInFrames: 12,
    icon: 'ChevronLeft',
    description: 'Reveal from right side',
  },
  {
    id: 'reveal-right',
    name: 'Reveal Right',
    category: 'reveal',
    presentation: 'revealRight',
    defaultDurationInFrames: 12,
    icon: 'ChevronRight',
    description: 'Reveal from left side',
  },
];

/**
 * Get transition by ID
 */
export const getTransitionById = (id: string): TransitionEffect | undefined => {
  return transitionLibrary.find(t => t.id === id);
};

/**
 * Get transitions by category
 */
export const getTransitionsByCategory = (
  category: TransitionEffect['category'],
): TransitionEffect[] => {
  return transitionLibrary.filter(t => t.category === category);
};

/**
 * Get all transition categories
 */
export const getTransitionCategories = (): TransitionEffect['category'][] => {
  const categories = new Set<TransitionEffect['category']>();
  transitionLibrary.forEach(t => categories.add(t.category));
  return Array.from(categories);
};

/**
 * Convert frames to milliseconds at given FPS
 */
export const framesToMs = (frames: number, fps: number = 30): number => {
  return (frames / fps) * 1000;
};

/**
 * Convert milliseconds to frames at given FPS
 */
export const msToFrames = (ms: number, fps: number = 30): number => {
  return Math.round((ms / 1000) * fps);
};
