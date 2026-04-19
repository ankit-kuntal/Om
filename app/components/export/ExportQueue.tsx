'use client';

import React, { useState } from 'react';
import { formatFileSize } from '~/lib/export/exportService';
import { type ExportJob } from '~/lib/export/exportService';
import { Button } from '~/components/ui/button';
import { Loader, CheckCircle2, AlertCircle, Trash2, Pause, Play } from 'lucide-react';

interface ExportQueueProps {
  jobs: ExportJob[];
  onCancelJob?: (jobId: string) => void;
  onPauseJob?: (jobId: string) => void;
  onResumeJob?: (jobId: string) => void;
}

/**
 * Export queue manager showing active and completed exports
 */
export const ExportQueue: React.FC<ExportQueueProps> = ({
  jobs,
  onCancelJob,
  onPauseJob,
  onResumeJob,
}) => {
  const [expandedJob, setExpandedJob] = useState<string | null>(null);

  const activeJobs = jobs.filter(j => j.status === 'queued' || j.status === 'processing');
  const completedJobs = jobs.filter(j => j.status === 'completed' || j.status === 'failed');

  const formatTime = (seconds?: number): string => {
    if (!seconds) return '-';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) return `${hours}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  const renderJobStatus = (job: ExportJob) => {
    switch (job.status) {
      case 'processing':
        return <Loader className="w-4 h-4 animate-spin text-primary" />;
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'cancelled':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Loader className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Active Exports */}
      {activeJobs.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Active Exports</h3>
          {activeJobs.map(job => (
            <div key={job.id} className="bg-muted/30 rounded-lg border border-border p-3">
              {/* Header */}
              <div className="flex items-center gap-3">
                {renderJobStatus(job)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {job.settings.preset} - {job.settings.width}x{job.settings.height}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {job.settings.format.toUpperCase()} • {formatFileSize(job.outputSize || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{job.progress}%</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime(job.elapsedTime)}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-2 w-full h-1.5 bg-muted rounded overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${job.progress}%` }}
                />
              </div>

              {/* Expanded details */}
              {expandedJob === job.id && (
                <div className="mt-3 space-y-2 border-t border-border pt-3">
                  <p className="text-xs text-muted-foreground">
                    Time remaining: {formatTime(job.estimatedTime)}
                  </p>
                  {job.error && (
                    <p className="text-xs text-red-500">{job.error}</p>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="mt-3 flex gap-2">
                <Button
                  onClick={() =>
                    setExpandedJob(expandedJob === job.id ? null : job.id)
                  }
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                >
                  {expandedJob === job.id ? 'Hide' : 'Details'}
                </Button>
                {job.status === 'processing' && (
                  <Button
                    onClick={() => onPauseJob?.(job.id)}
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                  >
                    <Pause className="w-3 h-3 mr-1" />
                    Pause
                  </Button>
                )}
                {job.status === 'queued' && (
                  <Button
                    onClick={() => onCancelJob?.(job.id)}
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-destructive"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed/Failed Exports */}
      {completedJobs.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Completed</h3>
          {completedJobs.map(job => (
            <div key={job.id} className="bg-muted/20 rounded-lg border border-border p-3">
              {/* Header */}
              <div className="flex items-center gap-3">
                {renderJobStatus(job)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {job.settings.preset} - {job.settings.width}x{job.settings.height}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {job.settings.format.toUpperCase()} •{' '}
                    {formatFileSize(job.outputSize || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground capitalize">
                    {job.status}
                  </p>
                  {job.completedAt && (
                    <p className="text-xs text-muted-foreground">
                      {new Date(job.completedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              {job.status === 'completed' && job.outputUrl && (
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={() => window.open(job.outputUrl, '_blank')}
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs flex-1"
                  >
                    Download
                  </Button>
                  <Button
                    onClick={() => onCancelJob?.(job.id)}
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {jobs.length === 0 && (
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground">
            No export jobs yet. Click Export to get started.
          </p>
        </div>
      )}
    </div>
  );
};
