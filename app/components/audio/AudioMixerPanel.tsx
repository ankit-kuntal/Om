'use client';

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeMinus, Volume1, X } from 'lucide-react';
import { Slider } from '~/components/ui/slider';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '~/components/ui/tooltip';

interface AudioTrack {
  id: string;
  name: string;
  volume: number;
  pan: number;
  muted: boolean;
  solo: boolean;
  duration?: number;
}

interface AudioMixerPanelProps {
  tracks: AudioTrack[];
  masterVolume?: number;
  onVolumeChange: (trackId: string, volume: number) => void;
  onPanChange: (trackId: string, pan: number) => void;
  onMuteChange: (trackId: string, muted: boolean) => void;
  onSoloChange?: (trackId: string, solo: boolean) => void;
  onRemoveTrack?: (trackId: string) => void;
}

export const AudioMixerPanel: React.FC<AudioMixerPanelProps> = ({
  tracks,
  masterVolume = 1,
  onVolumeChange,
  onPanChange,
  onMuteChange,
  onSoloChange,
  onRemoveTrack,
}) => {
  const [hoveredTrack, setHoveredTrack] = useState<string | null>(null);

  const getVolumeIcon = (volume: number) => {
    if (volume === 0) return <VolumeMinus className="h-4 w-4" />;
    if (volume < 0.5) return <Volume1 className="h-4 w-4" />;
    return <Volume2 className="h-4 w-4" />;
  };

  const volumeDbfs = masterVolume > 0 ? 20 * Math.log10(masterVolume) : -Infinity;

  return (
    <div className="flex flex-col gap-4 p-4 bg-background border border-border rounded-lg">
      {/* Master Volume */}
      <TooltipProvider>
        <div className="border-b pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Master Volume</span>
            <Badge variant="outline" className="text-xs">
              {(masterVolume * 100).toFixed(0)}%
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Slider
              value={[masterVolume]}
              onValueChange={(value) => onVolumeChange('master', value[0])}
              min={0}
              max={1}
              step={0.01}
              className="flex-1"
            />
            <span className="text-xs text-muted-foreground font-mono w-12 text-right">
              {volumeDbfs > -Infinity ? `${volumeDbfs.toFixed(1)} dB` : '-∞ dB'}
            </span>
          </div>
        </div>

        {/* Track List */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {tracks.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              No audio tracks
            </p>
          ) : (
            tracks.map((track) => (
              <div
                key={track.id}
                className="bg-muted/50 p-3 rounded border border-border/50 hover:border-border transition"
                onMouseEnter={() => setHoveredTrack(track.id)}
                onMouseLeave={() => setHoveredTrack(null)}
              >
                {/* Track Header */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium truncate flex-1">
                    {track.name}
                  </span>
                  {hoveredTrack === track.id && onRemoveTrack && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onRemoveTrack(track.id)}
                      className="h-5 w-5 p-0 text-destructive hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>

                {/* Volume Slider */}
                <div className="flex items-center gap-2 mb-2">
                  <Tooltip delayDuration={200}>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant={track.muted ? 'destructive' : 'outline'}
                        onClick={() => onMuteChange(track.id, !track.muted)}
                        className="h-6 w-6 p-0"
                      >
                        {getVolumeIcon(track.volume)}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      {track.muted ? 'Unmute' : 'Mute'}
                    </TooltipContent>
                  </Tooltip>

                  <Slider
                    value={[track.volume]}
                    onValueChange={(value) => onVolumeChange(track.id, value[0])}
                    min={0}
                    max={1}
                    step={0.01}
                    className="flex-1"
                  />

                  <span className="text-xs text-muted-foreground font-mono w-10 text-right">
                    {(track.volume * 100).toFixed(0)}%
                  </span>
                </div>

                {/* Pan Slider */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-6">Pan</span>
                  <Slider
                    value={[track.pan]}
                    onValueChange={(value) => onPanChange(track.id, value[0])}
                    min={-1}
                    max={1}
                    step={0.01}
                    className="flex-1"
                  />
                  <span className="text-xs text-muted-foreground font-mono w-8 text-right">
                    {track.pan > 0 ? 'R' : track.pan < 0 ? 'L' : 'C'}
                    {Math.abs(track.pan).toFixed(2)}
                  </span>
                </div>

                {/* Solo/Track Info */}
                {onSoloChange && (
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      size="sm"
                      variant={track.solo ? 'default' : 'outline'}
                      onClick={() => onSoloChange(track.id, !track.solo)}
                      className="h-5 text-xs px-2"
                    >
                      Solo
                    </Button>
                    {track.duration && (
                      <span className="text-xs text-muted-foreground ml-auto">
                        {(track.duration / 60).toFixed(1)}s
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </TooltipProvider>
    </div>
  );
};
