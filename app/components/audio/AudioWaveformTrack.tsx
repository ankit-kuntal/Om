'use client';

import React, { useEffect, useRef, useState } from 'react';
import { WaveformRenderer } from './WaveformRenderer';
import type { WaveformData } from '~/hooks/useAudioEngine';
import type { ScrubberState } from '~/components/timeline/types';

interface AudioWaveformTrackProps {
  scrubber: ScrubberState;
  waveformData?: WaveformData | null;
  isSelected?: boolean;
  width: number;
  height?: number;
  color?: string;
}

/**
 * Displays waveform visualization for audio clips in timeline
 * Shows audio levels visually for better editing
 */
export const AudioWaveformTrack: React.FC<AudioWaveformTrackProps> = ({
  scrubber,
  waveformData,
  isSelected = false,
  width,
  height = 40,
  color = isSelected ? '#3b82f6' : '#6b7280',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Only show waveform for audio media types
  const isAudioMedia = scrubber.mediaType === 'audio' || 
    (scrubber.mediaType === 'video' && scrubber.mediaUrlLocal?.includes('.mp3'));

  if (!isAudioMedia || !waveformData) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`relative bg-muted/20 border-t border-border/30 overflow-hidden transition ${
        isSelected ? 'ring-1 ring-primary' : ''
      }`}
      style={{
        height: `${height}px`,
        width: `${width}px`,
      }}
    >
      {/* Waveform */}
      <div className="absolute inset-0">
        <WaveformRenderer
          waveformData={waveformData}
          width={width}
          height={height}
          color={color}
          backgroundColor="transparent"
          isAudio={true}
        />
      </div>

      {/* Duration label */}
      {scrubber.durationInSeconds && (
        <div className="absolute bottom-0.5 right-1 text-xs text-muted-foreground bg-background/70 px-1 rounded">
          {(scrubber.durationInSeconds).toFixed(1)}s
        </div>
      )}
    </div>
  );
};
