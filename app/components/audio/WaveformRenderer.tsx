'use client';

import React, { useEffect, useRef } from 'react';
import type { WaveformData } from '~/hooks/useAudioEngine';

interface WaveformRendererProps {
  waveformData: WaveformData | null;
  width: number;
  height: number;
  color?: string;
  backgroundColor?: string;
  isAudio?: boolean;
}

/**
 * Renders audio waveform on canvas
 * Efficiently handles large audio files with downsampling
 */
export const WaveformRenderer: React.FC<WaveformRendererProps> = ({
  waveformData,
  width,
  height,
  color = '#3b82f6',
  backgroundColor = 'transparent',
  isAudio = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !waveformData) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    if (!waveformData.channelData.length) return;

    // Get the primary channel
    const channelData = waveformData.channelData[0];
    const samples = channelData.length;

    // Calculate samples per pixel (for downsampling large files)
    const samplesPerPixel = Math.ceil(samples / width);

    // Draw waveform
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();

    // Start at middle of canvas
    ctx.moveTo(0, height / 2);

    for (let pixelX = 0; pixelX < width; pixelX++) {
      const startSample = pixelX * samplesPerPixel;
      const endSample = Math.min(startSample + samplesPerPixel, samples);

      // Find min/max in this pixel's range
      let minValue = 0;
      let maxValue = 0;

      for (let i = startSample; i < endSample; i++) {
        const value = channelData[i];
        minValue = Math.min(minValue, value);
        maxValue = Math.max(maxValue, value);
      }

      // Scale to canvas height
      const pixelHeightMin = (height / 2) + (minValue * (height / 2));
      const pixelHeightMax = (height / 2) + (maxValue * (height / 2));

      // Draw line for this pixel's range
      ctx.lineTo(pixelX, pixelHeightMin);
      ctx.lineTo(pixelX, pixelHeightMax);
    }

    ctx.stroke();

    // Draw center line
    ctx.strokeStyle = `${color}33`; // Semi-transparent
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }, [waveformData, width, height, color, backgroundColor]);

  return (
    <canvas
      ref={canvasRef}
      className="block border border-border/30 rounded"
      style={{
        width: `${width}px`,
        height: `${height}px`,
      }}
    />
  );
};
