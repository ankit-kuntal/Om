'use client';

import React, { useState, useCallback } from 'react';
import { ChevronDown, Volume2 } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { Separator } from '~/components/ui/separator';
import { AudioMixerPanel } from './AudioMixerPanel';
import type { TrackState } from '~/components/timeline/types';

interface AudioPanelProps {
  tracks: TrackState[];
  onMuteTrack: (trackId: string) => void;
  onSoloTrack: (trackId: string) => void;
  compact?: boolean;
}

/**
 * Collapsible audio control panel for timeline
 * Integrates audio mixer and shows track audio status
 */
export const AudioPanel: React.FC<AudioPanelProps> = ({
  tracks,
  onMuteTrack,
  onSoloTrack,
  compact = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(!compact);

  // Get audio tracks (filter out text/image tracks)
  const audioTracks = tracks.filter(track => 
    track.scrubbers.some(s => s.mediaType === 'audio' || s.mediaType === 'video')
  );

  // Count muted tracks
  const mutedCount = audioTracks.filter(t => t.muted).length;
  const soloCount = audioTracks.filter(t => t.solo).length;

  const handleVolumeChange = useCallback(() => {
    // Placeholder: would connect to audio context when integrated
    console.log('[v0] Volume change - audio engine integration needed');
  }, []);

  const handlePanChange = useCallback(() => {
    // Placeholder: would connect to audio context when integrated
    console.log('[v0] Pan change - audio engine integration needed');
  }, []);

  if (audioTracks.length === 0) {
    return null;
  }

  return (
    <div className="border border-border rounded-lg bg-muted/30 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-2 hover:bg-muted transition"
      >
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4" />
          <span className="text-xs font-medium">Audio</span>
          {mutedCount > 0 && (
            <span className="text-xs text-muted-foreground">({mutedCount} muted)</span>
          )}
          {soloCount > 0 && (
            <span className="text-xs text-primary">({soloCount} solo)</span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Content */}
      {isExpanded && (
        <>
          <Separator />
          <div className="p-2">
            <AudioMixerPanel
              tracks={audioTracks.map(track => ({
                id: track.id,
                name: `Track ${track.id.slice(0, 4)}`,
                volume: 1,
                pan: 0,
                muted: track.muted,
                solo: track.solo,
              }))}
              onVolumeChange={handleVolumeChange}
              onPanChange={handlePanChange}
              onMuteChange={(trackId) => onMuteTrack(trackId)}
              onSoloChange={(trackId) => onSoloTrack(trackId)}
            />
          </div>
        </>
      )}
    </div>
  );
};
