'use client';

import React, { useState } from 'react';
import { voiceEnhancementService, type VoiceEnhancementResult } from '~/lib/ai/aiService';
import { Button } from '~/components/ui/button';
import { Slider } from '~/components/ui/slider';
import { Loader, Download, Play, Square } from 'lucide-react';

interface VoiceEnhancementPanelProps {
  audioUrl?: string;
  onEnhancementComplete?: (result: VoiceEnhancementResult) => void;
}

/**
 * AI Voice enhancement panel
 * Enhances audio quality and removes background noise
 */
export const VoiceEnhancementPanel: React.FC<VoiceEnhancementPanelProps> = ({
  audioUrl,
  onEnhancementComplete,
}) => {
  const [result, setResult] = useState<VoiceEnhancementResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [noiseLevel, setNoiseLevel] = useState(50);
  const [targetLoudness, setTargetLoudness] = useState(-20);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  const handleEnhanceVoice = async () => {
    if (!audioUrl) {
      console.error('[v0] No audio URL provided');
      return;
    }

    setIsProcessing(true);
    try {
      const enhancementResult = await voiceEnhancementService.enhanceVoice(audioUrl, {
        noiseReductionLevel: noiseLevel,
        targetLoudness: targetLoudness,
      });
      setResult(enhancementResult);
      onEnhancementComplete?.(enhancementResult);
    } catch (error) {
      console.error('[v0] Voice enhancement error:', error);
      setResult({
        originalUrl: audioUrl,
        processedUrl: '',
        progress: 0,
        status: 'failed',
        enhancements: {
          noiseReduction: 0,
          clarityBoost: 0,
          volumeNormalization: 0,
        },
        error: 'Failed to enhance audio',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePlayOriginal = () => {
    if (audioRef.current) {
      audioRef.current.src = audioUrl || '';
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePlayEnhanced = () => {
    if (audioRef.current && result) {
      audioRef.current.src = result.processedUrl;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleApply = () => {
    if (result) {
      // Would update the media in the timeline
      console.log('[v0] Applying enhanced audio');
    }
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <audio ref={audioRef} onEnded={() => setIsPlaying(false)} />

      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold">Voice Enhancement</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Improve audio clarity and reduce noise
        </p>
      </div>

      {result && result.status === 'completed' ? (
        // Enhancement complete view
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            <div className="space-y-3">
              <h4 className="text-xs font-medium">Enhancements Applied</h4>

              {/* Noise Reduction */}
              <div className="bg-muted/30 rounded-lg p-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Noise Reduction</span>
                  <span className="text-xs text-primary">
                    {result.enhancements.noiseReduction}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-muted rounded overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${result.enhancements.noiseReduction}%` }}
                  />
                </div>
              </div>

              {/* Clarity Boost */}
              <div className="bg-muted/30 rounded-lg p-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Clarity Boost</span>
                  <span className="text-xs text-primary">
                    {result.enhancements.clarityBoost}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-muted rounded overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${result.enhancements.clarityBoost}%` }}
                  />
                </div>
              </div>

              {/* Volume Normalization */}
              <div className="bg-muted/30 rounded-lg p-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Volume Normalization</span>
                  <span className="text-xs text-primary">
                    {result.enhancements.volumeNormalization}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-muted rounded overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${result.enhancements.volumeNormalization}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Comparison buttons */}
            <div className="space-y-2">
              <p className="text-xs font-medium">Compare Audio</p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handlePlayOriginal}
                  disabled={isPlaying}
                  variant="outline"
                  className="h-8 text-xs"
                  size="sm"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Original
                </Button>
                <Button
                  onClick={handlePlayEnhanced}
                  disabled={isPlaying}
                  variant="outline"
                  className="h-8 text-xs"
                  size="sm"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Enhanced
                </Button>
              </div>
            </div>
          </div>

          {/* Apply buttons */}
          <div className="p-3 border-t border-border bg-muted/30 space-y-2">
            <Button
              onClick={handleApply}
              className="w-full h-8 text-xs"
              size="sm"
            >
              <Download className="w-3 h-3 mr-1" />
              Apply Enhancement
            </Button>
            <Button
              onClick={() => setResult(null)}
              variant="outline"
              className="w-full h-8 text-xs"
              size="sm"
            >
              Try Different Settings
            </Button>
          </div>
        </>
      ) : (
        // Enhancement controls
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-4">
              Enhance audio quality and remove background noise
            </p>
          </div>

          {/* Noise Reduction */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Noise Reduction</label>
              <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                {noiseLevel}%
              </span>
            </div>
            <Slider
              value={[noiseLevel]}
              onValueChange={([v]) => setNoiseLevel(v)}
              min={0}
              max={100}
              step={5}
              disabled={isProcessing}
            />
            <p className="text-xs text-muted-foreground">
              Higher = more aggressive noise removal
            </p>
          </div>

          {/* Target Loudness */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Target Loudness</label>
              <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                {targetLoudness} dB
              </span>
            </div>
            <Slider
              value={[targetLoudness]}
              onValueChange={([v]) => setTargetLoudness(v)}
              min={-30}
              max={0}
              step={2}
              disabled={isProcessing}
            />
            <p className="text-xs text-muted-foreground">
              -20 dB is standard podcast level
            </p>
          </div>

          {/* Processing indicator */}
          {isProcessing && result && (
            <div className="space-y-2">
              <div className="w-full h-2 bg-muted rounded overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${result.progress}%` }}
                />
              </div>
              <p className="text-xs text-center text-muted-foreground">
                {result.progress}%
              </p>
            </div>
          )}

          {/* Action button */}
          <Button
            onClick={handleEnhanceVoice}
            disabled={!audioUrl || isProcessing}
            className="w-full h-8 text-xs"
            size="sm"
          >
            {isProcessing ? (
              <>
                <Loader className="w-3 h-3 mr-1 animate-spin" />
                Processing...
              </>
            ) : (
              'Enhance Voice'
            )}
          </Button>
        </div>
      )}
    </div>
  );
};
