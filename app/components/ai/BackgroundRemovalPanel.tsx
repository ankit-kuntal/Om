'use client';

import React, { useState } from 'react';
import { backgroundRemovalService, type BackgroundRemovalResult } from '~/lib/ai/aiService';
import { Button } from '~/components/ui/button';
import { Loader, Download, Eye, RotateCcw } from 'lucide-react';

interface BackgroundRemovalPanelProps {
  mediaUrl?: string;
  onRemovalComplete?: (result: BackgroundRemovalResult) => void;
}

/**
 * AI Background removal panel
 * Removes backgrounds from images and video frames
 */
export const BackgroundRemovalPanel: React.FC<BackgroundRemovalPanelProps> = ({
  mediaUrl,
  onRemovalComplete,
}) => {
  const [result, setResult] = useState<BackgroundRemovalResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [quality, setQuality] = useState<'fast' | 'balanced' | 'high'>('balanced');
  const [showPreview, setShowPreview] = useState(false);

  const handleRemoveBackground = async () => {
    if (!mediaUrl) {
      console.error('[v0] No media URL provided');
      return;
    }

    setIsProcessing(true);
    try {
      const removalResult = await backgroundRemovalService.removeBackground(mediaUrl, {
        targetQuality: quality,
      });
      setResult(removalResult);
      onRemovalComplete?.(removalResult);
    } catch (error) {
      console.error('[v0] Background removal error:', error);
      setResult({
        originalUrl: mediaUrl,
        processedUrl: '',
        progress: 0,
        status: 'failed',
        error: 'Failed to remove background',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePreview = async () => {
    if (!mediaUrl) return;
    setShowPreview(!showPreview);
  };

  const handleReset = () => {
    setResult(null);
    setShowPreview(false);
  };

  if (result && result.status === 'completed') {
    return (
      <div className="h-full flex flex-col bg-background">
        <div className="p-3 border-b border-border bg-muted/30">
          <h3 className="text-sm font-semibold">Background Removed</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Background successfully removed
          </p>
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-hidden flex items-center justify-center bg-muted/20 border-b border-border">
          <div className="relative w-full h-full bg-checker-pattern">
            <img
              src={result.processedUrl}
              alt="Processed"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="p-3 border-t border-border bg-muted/30 space-y-2">
          <Button
            onClick={handleReset}
            className="w-full h-8 text-xs"
            size="sm"
          >
            <Download className="w-3 h-3 mr-1" />
            Apply to Clip
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            className="w-full h-8 text-xs"
            size="sm"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold">Background Removal</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Remove background from clips
        </p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-3">
        <div className="text-center">
          <p className="text-xs text-muted-foreground mb-4">
            Remove backgrounds from images or video frames
          </p>

          {/* Quality selector */}
          <div className="space-y-2 mb-4">
            <label className="text-xs font-medium text-left block">
              Processing Quality
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['fast', 'balanced', 'high'] as const).map(q => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  disabled={isProcessing}
                  className={`p-2 rounded border text-xs font-medium transition ${
                    quality === q
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted/30 border-border hover:bg-muted/50'
                  }`}
                >
                  {q.charAt(0).toUpperCase() + q.slice(1)}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {quality === 'fast' && 'Faster processing, lower quality'}
              {quality === 'balanced' && 'Balanced speed and quality'}
              {quality === 'high' && 'Best quality, longer processing'}
            </p>
          </div>

          {/* Progress bar */}
          {isProcessing && result && (
            <div className="w-full space-y-2 mb-4">
              <div className="w-full h-2 bg-muted rounded overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${result.progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">{result.progress}%</p>
            </div>
          )}

          {/* Action buttons */}
          <div className="space-y-2 w-full">
            <Button
              onClick={handleRemoveBackground}
              disabled={!mediaUrl || isProcessing}
              className="w-full h-8 text-xs"
              size="sm"
            >
              {isProcessing ? (
                <>
                  <Loader className="w-3 h-3 mr-1 animate-spin" />
                  Processing...
                </>
              ) : (
                'Remove Background'
              )}
            </Button>

            {!isProcessing && mediaUrl && (
              <Button
                onClick={handlePreview}
                variant="outline"
                className="w-full h-8 text-xs"
                size="sm"
              >
                <Eye className="w-3 h-3 mr-1" />
                Preview
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
