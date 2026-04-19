'use client';

import React, { useState, useEffect } from 'react';
import {
  exportPresets,
  formatSpecs,
  estimateFileSize,
  estimateRenderingTime,
  formatFileSize,
  startExport,
  createExportSettings,
  type ExportFormat,
  type ExportPreset,
  type ExportSettings,
  type ExportJob,
} from '~/lib/export/exportService';
import { Button } from '~/components/ui/button';
import { Loader, Download, CheckCircle2, AlertCircle, X } from 'lucide-react';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectTitle?: string;
  durationSeconds?: number;
  onExportComplete?: (job: ExportJob) => void;
}

/**
 * Export dialog for rendering video with various options
 * Supports multiple formats, presets, and quality settings
 */
export const ExportDialog: React.FC<ExportDialogProps> = ({
  isOpen,
  onClose,
  projectTitle = 'Untitled Project',
  durationSeconds = 60,
  onExportComplete,
}) => {
  const [step, setStep] = useState<'preset' | 'format' | 'settings' | 'progress'>('preset');
  const [selectedPreset, setSelectedPreset] = useState<ExportPreset>('hd');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('mp4');
  const [settings, setSettings] = useState<ExportSettings>(
    createExportSettings('hd', 'mp4'),
  );
  const [exportJob, setExportJob] = useState<ExportJob | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const estimatedSize = estimateFileSize(durationSeconds, settings.bitrate);
  const estimatedTime = estimateRenderingTime(durationSeconds, selectedPreset);

  const handleSelectPreset = (preset: ExportPreset) => {
    setSelectedPreset(preset);
    const newSettings = createExportSettings(preset, selectedFormat);
    setSettings(newSettings);
    setStep('format');
  };

  const handleSelectFormat = (format: ExportFormat) => {
    setSelectedFormat(format);
    const newSettings = createExportSettings(selectedPreset, format);
    setSettings(newSettings);
    setStep('settings');
  };

  const handleStartExport = async () => {
    setIsExporting(true);
    setStep('progress');

    try {
      const job = await startExport(settings, durationSeconds, (progress) => {
        setExportJob(prev =>
          prev ? { ...prev, progress } : null,
        );
      });
      setExportJob(job);
      onExportComplete?.(job);
    } catch (error) {
      console.error('[v0] Export error:', error);
      setExportJob(prev =>
        prev
          ? {
              ...prev,
              status: 'failed',
              error: 'Export failed',
            }
          : null,
      );
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg border border-border shadow-lg w-full max-w-md max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Export Project</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {step === 'preset' && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground mb-4">
                Select a preset for quick export, or customize later.
              </p>

              {Object.entries(exportPresets).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => handleSelectPreset(key as ExportPreset)}
                  className="w-full p-3 text-left rounded-lg border border-border hover:bg-muted/50 transition"
                >
                  <p className="text-sm font-medium capitalize">{key}</p>
                  <p className="text-xs text-muted-foreground">
                    {preset.width}x{preset.height} @ {preset.frameRate}fps
                  </p>
                </button>
              ))}
            </div>
          )}

          {step === 'format' && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground mb-4">
                Choose export format
              </p>

              {Object.entries(formatSpecs).map(([key, spec]) => (
                <button
                  key={key}
                  onClick={() => handleSelectFormat(key as ExportFormat)}
                  className="w-full p-3 text-left rounded-lg border border-border hover:bg-muted/50 transition"
                >
                  <p className="text-sm font-medium">{spec.label}</p>
                  <p className="text-xs text-muted-foreground">{spec.ext}</p>
                </button>
              ))}
            </div>
          )}

          {step === 'settings' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Resolution</label>
                <p className="text-xs text-muted-foreground">
                  {settings.width}x{settings.height}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Frame Rate</label>
                <p className="text-xs text-muted-foreground">
                  {settings.frameRate} fps
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Video Bitrate</label>
                <p className="text-xs text-muted-foreground">
                  {settings.bitrate}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Audio Bitrate</label>
                <p className="text-xs text-muted-foreground">
                  {settings.audioBitrate}
                </p>
              </div>

              <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                <p className="text-xs font-medium">Export Summary</p>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>Estimated size: {formatFileSize(estimatedSize)}</p>
                  <p>Estimated time: ~{estimatedTime}s</p>
                  <p>Duration: {durationSeconds}s</p>
                </div>
              </div>
            </div>
          )}

          {step === 'progress' && exportJob && (
            <div className="space-y-4">
              <div className="text-center">
                {exportJob.status === 'processing' && (
                  <>
                    <Loader className="w-8 h-8 animate-spin mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">Exporting...</p>
                  </>
                )}
                {exportJob.status === 'completed' && (
                  <>
                    <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">Export Complete!</p>
                  </>
                )}
                {exportJob.status === 'failed' && (
                  <>
                    <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">Export Failed</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {exportJob.error}
                    </p>
                  </>
                )}
              </div>

              {/* Progress bar */}
              {exportJob.status !== 'completed' && exportJob.status !== 'failed' && (
                <div className="space-y-2">
                  <div className="w-full h-2 bg-muted rounded overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${exportJob.progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    {exportJob.progress}%
                  </p>
                </div>
              )}

              {/* Details */}
              <div className="bg-muted/30 rounded-lg p-3 space-y-1 text-xs">
                <p>
                  <span className="text-muted-foreground">Format:</span>{' '}
                  {formatSpecs[settings.format].label}
                </p>
                <p>
                  <span className="text-muted-foreground">Size:</span>{' '}
                  {formatFileSize(exportJob.outputSize || estimatedSize)}
                </p>
                {exportJob.elapsedTime && (
                  <p>
                    <span className="text-muted-foreground">Time:</span>{' '}
                    {exportJob.elapsedTime}s
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 bg-muted/30 flex gap-2">
          {step === 'progress' && exportJob?.status === 'completed' ? (
            <>
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1 h-10"
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  if (exportJob.outputUrl) {
                    window.open(exportJob.outputUrl, '_blank');
                  }
                }}
                className="flex-1 h-10"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={() => {
                  if (step === 'preset') onClose();
                  else if (step === 'format') setStep('preset');
                  else if (step === 'settings') setStep('format');
                }}
                variant="outline"
                className="flex-1 h-10"
                disabled={isExporting}
              >
                Back
              </Button>
              <Button
                onClick={() => {
                  if (step === 'preset') return;
                  if (step === 'format') return;
                  handleStartExport();
                }}
                className="flex-1 h-10"
                disabled={step === 'preset' || step === 'format' || isExporting}
              >
                {step === 'settings' ? 'Export' : 'Next'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
