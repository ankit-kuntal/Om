'use client';

import React, { useState } from 'react';
import { captionService, type Caption } from '~/lib/ai/aiService';
import { Button } from '~/components/ui/button';
import { Loader, Download, Edit2, Trash2, Copy, Check } from 'lucide-react';

interface CaptionsPanelProps {
  mediaUrl?: string;
  onCaptionsGenerated?: (captions: Caption[]) => void;
  onApplyCaptions?: (captions: Caption[]) => void;
}

/**
 * AI Captions generation panel
 * Generates automatic captions from video/audio
 */
export const CaptionsPanel: React.FC<CaptionsPanelProps> = ({
  mediaUrl,
  onCaptionsGenerated,
  onApplyCaptions,
}) => {
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerateCaptions = async () => {
    if (!mediaUrl) {
      console.error('[v0] No media URL provided');
      return;
    }

    setIsGenerating(true);
    try {
      const generatedCaptions = await captionService.generateCaptions(mediaUrl, {
        language: selectedLanguage,
      });
      setCaptions(generatedCaptions);
      onCaptionsGenerated?.(generatedCaptions);
    } catch (error) {
      console.error('[v0] Caption generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditCaption = (caption: Caption) => {
    setEditingCaption(caption.id);
    setEditingText(caption.text);
  };

  const handleSaveEdit = (captionId: string) => {
    setCaptions(captions =>
      captions.map(c =>
        c.id === captionId ? { ...c, text: editingText } : c,
      ),
    );
    setEditingCaption(null);
  };

  const handleDeleteCaption = (captionId: string) => {
    setCaptions(captions => captions.filter(c => c.id !== captionId));
  };

  const handleCopyCaption = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApply = () => {
    onApplyCaptions?.(captions);
  };

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    const h = hours.toString().padStart(2, '0');
    const m = (minutes % 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');

    return `${h}:${m}:${s}`;
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold">Auto Captions</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Generate captions from audio
        </p>
      </div>

      {captions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-3">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-2">
              Generate captions from your video or audio
            </p>

            <div className="space-y-2 mb-4">
              <label className="text-xs font-medium text-left block">
                Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full h-8 rounded border border-border bg-background px-2 text-xs"
                disabled={isGenerating}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="ja">Japanese</option>
                <option value="zh">Chinese</option>
              </select>
            </div>

            <Button
              onClick={handleGenerateCaptions}
              disabled={!mediaUrl || isGenerating}
              className="w-full h-8 text-xs"
              size="sm"
            >
              {isGenerating ? (
                <>
                  <Loader className="w-3 h-3 mr-1 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Captions'
              )}
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Captions list */}
          <div className="flex-1 overflow-y-auto space-y-1 p-3 border-b border-border">
            {captions.map((caption) => (
              <div
                key={caption.id}
                className="p-2 rounded bg-muted/30 border border-border/50 space-y-1"
              >
                {/* Time and confidence */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {formatTime(caption.startTime)} → {formatTime(caption.endTime)}
                  </span>
                  <span className="bg-background px-1.5 py-0.5 rounded text-xs">
                    {Math.round(caption.confidence * 100)}%
                  </span>
                </div>

                {/* Caption text */}
                {editingCaption === caption.id ? (
                  <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="w-full h-12 p-1.5 rounded border border-primary bg-background text-xs"
                    autoFocus
                  />
                ) : (
                  <p className="text-xs text-foreground">{caption.text}</p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {editingCaption === caption.id ? (
                    <>
                      <Button
                        onClick={() => handleSaveEdit(caption.id)}
                        size="sm"
                        variant="default"
                        className="h-6 px-2 text-xs flex-1"
                      >
                        Save
                      </Button>
                      <Button
                        onClick={() => setEditingCaption(null)}
                        size="sm"
                        variant="outline"
                        className="h-6 px-2 text-xs flex-1"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={() => handleEditCaption(caption)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                      >
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button
                        onClick={() => handleCopyCaption(caption.text)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                      >
                        {copiedId === caption.text ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                      <Button
                        onClick={() => handleDeleteCaption(caption.id)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-destructive"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Apply button */}
          <div className="p-3 border-t border-border bg-muted/30 space-y-2">
            <Button
              onClick={handleApply}
              className="w-full h-8 text-xs"
              size="sm"
            >
              <Download className="w-3 h-3 mr-1" />
              Apply Captions
            </Button>
            <Button
              onClick={() => setCaptions([])}
              variant="outline"
              className="w-full h-8 text-xs"
              size="sm"
            >
              Clear & Regenerate
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
