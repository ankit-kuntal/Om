/**
 * Export Service for multi-format video rendering and download
 */

export type ExportFormat = 'mp4' | 'webm' | 'mov' | 'avi' | 'mkv' | 'gif' | 'gif-optimized';

export type ExportPreset = 'social' | 'hd' | '4k' | 'cinema' | 'web' | 'archive';

export interface ExportSettings {
  format: ExportFormat;
  preset: ExportPreset;
  width: number;
  height: number;
  frameRate: number; // 24, 25, 30, 60
  bitrate: string; // e.g. "5M", "10M"
  audioBitrate: string; // e.g. "192k", "256k"
  crf?: number; // Quality 0-51 (lower is better, 28 default)
  includeSubtitles: boolean;
  stripMetadata: boolean;
  useHardwareAccel: boolean;
}

export interface ExportJob {
  id: string;
  projectId?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number; // 0-100
  estimatedTime?: number; // seconds
  elapsedTime?: number; // seconds
  settings: ExportSettings;
  outputSize?: number; // bytes
  outputUrl?: string;
  error?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

/**
 * Export presets with sensible defaults
 */
export const exportPresets: Record<ExportPreset, Partial<ExportSettings>> = {
  // Social media optimized
  social: {
    format: 'mp4',
    preset: 'social',
    width: 1080,
    height: 1920,
    frameRate: 30,
    bitrate: '3M',
    audioBitrate: '128k',
    crf: 28,
  },

  // Full HD
  hd: {
    format: 'mp4',
    preset: 'hd',
    width: 1920,
    height: 1080,
    frameRate: 30,
    bitrate: '8M',
    audioBitrate: '192k',
    crf: 23,
  },

  // 4K Ultra HD
  '4k': {
    format: 'mp4',
    preset: '4k',
    width: 3840,
    height: 2160,
    frameRate: 30,
    bitrate: '25M',
    audioBitrate: '256k',
    crf: 18,
  },

  // Cinema 2K
  cinema: {
    format: 'mov',
    preset: 'cinema',
    width: 2048,
    height: 1080,
    frameRate: 24,
    bitrate: '30M',
    audioBitrate: '320k',
    crf: 16,
  },

  // Web optimized
  web: {
    format: 'webm',
    preset: 'web',
    width: 1280,
    height: 720,
    frameRate: 30,
    bitrate: '2M',
    audioBitrate: '128k',
    crf: 31,
  },

  // Archive quality
  archive: {
    format: 'mkv',
    preset: 'archive',
    width: 3840,
    height: 2160,
    frameRate: 60,
    bitrate: '50M',
    audioBitrate: '320k',
    crf: 12,
  },
};

/**
 * Format specifications
 */
export const formatSpecs: Record<ExportFormat, { label: string; ext: string; codecs?: string }> = {
  mp4: {
    label: 'MP4 (H.264)',
    ext: '.mp4',
    codecs: 'h264, aac',
  },
  webm: {
    label: 'WebM (VP8/VP9)',
    ext: '.webm',
    codecs: 'vp9, opus',
  },
  mov: {
    label: 'QuickTime (ProRes)',
    ext: '.mov',
    codecs: 'prores, aac',
  },
  avi: {
    label: 'AVI (MPEG-4)',
    ext: '.avi',
    codecs: 'mpeg4, libmp3lame',
  },
  mkv: {
    label: 'Matroska (VP9)',
    ext: '.mkv',
    codecs: 'vp9, opus',
  },
  gif: {
    label: 'GIF (Animated)',
    ext: '.gif',
  },
  'gif-optimized': {
    label: 'GIF (Optimized)',
    ext: '.gif',
  },
};

/**
 * Get export preset by name
 */
export const getExportPreset = (preset: ExportPreset): Partial<ExportSettings> => {
  return exportPresets[preset];
};

/**
 * Get format specification
 */
export const getFormatSpec = (format: ExportFormat) => {
  return formatSpecs[format];
};

/**
 * Create export settings from preset
 */
export const createExportSettings = (preset: ExportPreset, format: ExportFormat): ExportSettings => {
  const presetSettings = exportPresets[preset];
  const formatSpec = formatSpecs[format];

  return {
    format,
    preset,
    width: presetSettings.width || 1920,
    height: presetSettings.height || 1080,
    frameRate: presetSettings.frameRate || 30,
    bitrate: presetSettings.bitrate || '8M',
    audioBitrate: presetSettings.audioBitrate || '192k',
    crf: presetSettings.crf || 28,
    includeSubtitles: false,
    stripMetadata: false,
    useHardwareAccel: true,
  };
};

/**
 * Estimate file size based on settings
 */
export const estimateFileSize = (
  durationSeconds: number,
  bitrate: string,
): number => {
  // Parse bitrate (e.g., "8M" or "8000k")
  const bitrateValue =
    bitrate.endsWith('M')
      ? parseInt(bitrate) * 1000 * 1000
      : parseInt(bitrate) * 1000;

  // Estimate in bytes
  return (bitrateValue / 8) * durationSeconds;
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Estimate rendering time
 */
export const estimateRenderingTime = (
  durationSeconds: number,
  preset: ExportPreset,
): number => {
  // Rough estimates (in seconds)
  const speedFactors: Record<ExportPreset, number> = {
    social: 0.5, // Fast
    hd: 1.0, // Normal
    web: 0.3, // Very fast
    '4k': 3.0, // Slow
    cinema: 4.0, // Very slow
    archive: 5.0, // Extremely slow
  };

  const factor = speedFactors[preset] || 1.0;
  return Math.round(durationSeconds * factor);
};

/**
 * Mock export function
 * In production, this would integrate with FFmpeg or similar
 */
export const startExport = async (
  settings: ExportSettings,
  durationSeconds: number,
  onProgress?: (progress: number) => void,
): Promise<ExportJob> => {
  const jobId = `export-${Date.now()}`;
  const estimatedTime = estimateRenderingTime(durationSeconds, settings.preset);

  console.log('[v0] Export started:', {
    jobId,
    settings,
    estimatedTime,
  });

  return new Promise((resolve) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress > 100) progress = 100;

      onProgress?.(Math.floor(progress));

      if (progress >= 100) {
        clearInterval(interval);
        resolve({
          id: jobId,
          status: 'completed',
          progress: 100,
          settings,
          outputUrl: `/exports/${jobId}.${formatSpecs[settings.format].ext}`,
          outputSize: estimateFileSize(durationSeconds, settings.bitrate),
          elapsedTime: estimatedTime,
          createdAt: new Date(),
          completedAt: new Date(),
        });
      }
    }, 500);
  });
};

/**
 * Cancel export job
 */
export const cancelExport = (jobId: string): void => {
  console.log('[v0] Export cancelled:', jobId);
};
