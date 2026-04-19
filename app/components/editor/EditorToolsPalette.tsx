'use client';

import React, { useState } from 'react';
import {
  Scissors,
  Trash2,
  Copy,
  Layers,
  RotateCcw,
  RotateCw,
  HelpCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '~/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '~/components/ui/tooltip';

interface EditorToolsPaletteProps {
  selectedScrubberId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onSplit: () => void;
  onDelete: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onShowShortcuts: () => void;
}

export const EditorToolsPalette: React.FC<EditorToolsPaletteProps> = ({
  selectedScrubberId,
  canUndo,
  canRedo,
  onSplit,
  onDelete,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onShowShortcuts,
}) => {
  const [showTooltips, setShowTooltips] = useState(true);

  const tools = [
    {
      icon: Scissors,
      label: 'Split (S)',
      tooltip: 'Split clip at playhead position',
      onClick: onSplit,
      disabled: !selectedScrubberId,
      shortcut: 'S',
    },
    {
      icon: Trash2,
      label: 'Delete (Del)',
      tooltip: 'Delete selected clip',
      onClick: onDelete,
      disabled: !selectedScrubberId,
      shortcut: 'Delete',
    },
    {
      icon: Copy,
      label: 'Duplicate (D)',
      tooltip: 'Duplicate selected clip',
      onClick: () => {},
      disabled: !selectedScrubberId,
      shortcut: 'D',
      hidden: true, // Coming in future update
    },
    {
      icon: Layers,
      label: 'Ripple Delete (Shift+Del)',
      tooltip: 'Delete and close gap in timeline',
      onClick: onDelete,
      disabled: !selectedScrubberId,
      shortcut: 'Shift+Delete',
    },
  ];

  const controls = [
    {
      icon: RotateCcw,
      label: 'Undo',
      tooltip: 'Undo last action',
      onClick: onUndo,
      disabled: !canUndo,
      shortcut: 'Ctrl+Z',
    },
    {
      icon: RotateCw,
      label: 'Redo',
      tooltip: 'Redo last undone action',
      onClick: onRedo,
      disabled: !canRedo,
      shortcut: 'Ctrl+Y',
    },
    {
      icon: ZoomIn,
      label: 'Zoom In',
      tooltip: 'Zoom in on timeline',
      onClick: onZoomIn,
      disabled: false,
      shortcut: 'Ctrl++',
    },
    {
      icon: ZoomOut,
      label: 'Zoom Out',
      tooltip: 'Zoom out on timeline',
      onClick: onZoomOut,
      disabled: false,
      shortcut: 'Ctrl+-',
    },
  ];

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-2 p-2 bg-background border border-border rounded-lg">
        {/* Editing Tools */}
        <div className="flex gap-1 flex-wrap">
          {tools.map((tool) => {
            if (tool.hidden) return null;
            const Icon = tool.icon;
            return (
              <Tooltip key={tool.label} delayDuration={showTooltips ? 200 : 10000}>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={tool.onClick}
                    disabled={tool.disabled}
                    title={tool.shortcut}
                    className="h-8 w-8 p-0"
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs">
                  <p>{tool.label}</p>
                  <p className="text-muted-foreground text-xs">{tool.tooltip}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Control Tools */}
        <div className="flex gap-1 flex-wrap">
          {controls.map((control) => {
            const Icon = control.icon;
            return (
              <Tooltip key={control.label} delayDuration={showTooltips ? 200 : 10000}>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={control.onClick}
                    disabled={control.disabled}
                    title={control.shortcut}
                    className="h-8 w-8 p-0"
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs">
                  <p>{control.label}</p>
                  <p className="text-muted-foreground text-xs">{control.shortcut}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {/* Help Button */}
        <div className="h-px bg-border" />
        <Tooltip delayDuration={showTooltips ? 200 : 10000}>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              onClick={onShowShortcuts}
              className="h-8 w-8 p-0"
            >
              <HelpCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="text-xs">
            Keyboard Shortcuts
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};
