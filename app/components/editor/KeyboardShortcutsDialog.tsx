'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '~/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';

interface Shortcut {
  keys: string;
  action: string;
}

interface ShortcutCategory {
  name: string;
  shortcuts: Shortcut[];
}

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const shortcutCategories: ShortcutCategory[] = [
  {
    name: 'Editing',
    shortcuts: [
      { keys: 'S', action: 'Split clip at playhead' },
      { keys: 'Delete', action: 'Delete selected clip' },
      { keys: 'Shift + Delete', action: 'Ripple delete (close gap)' },
      { keys: 'D', action: 'Duplicate selected clip' },
      { keys: 'C', action: 'Copy selected clip' },
      { keys: 'V', action: 'Paste clip' },
    ],
  },
  {
    name: 'History',
    shortcuts: [
      { keys: 'Ctrl + Z', action: 'Undo' },
      { keys: 'Ctrl + Y', action: 'Redo' },
      { keys: 'Ctrl + Shift + Z', action: 'Redo (alternative)' },
    ],
  },
  {
    name: 'Timeline',
    shortcuts: [
      { keys: 'Ctrl + +', action: 'Zoom in' },
      { keys: 'Ctrl + -', action: 'Zoom out' },
      { keys: 'Ctrl + 0', action: 'Reset zoom' },
      { keys: 'Space', action: 'Play / Pause' },
      { keys: 'J', action: 'Previous frame' },
      { keys: 'K', action: 'Pause' },
      { keys: 'L', action: 'Next frame' },
    ],
  },
  {
    name: 'Selection',
    shortcuts: [
      { keys: 'Click', action: 'Select clip' },
      { keys: 'Ctrl + Click', action: 'Multi-select clips' },
      { keys: 'Ctrl + A', action: 'Select all clips' },
      { keys: 'Escape', action: 'Deselect all' },
    ],
  },
  {
    name: 'Audio',
    shortcuts: [
      { keys: 'M', action: 'Mute/Unmute track' },
      { keys: 'Shift + M', action: 'Solo track' },
      { keys: 'Shift + S', action: 'Unsolo all' },
    ],
  },
  {
    name: 'Timeline Navigation',
    shortcuts: [
      { keys: 'Home', action: 'Go to start' },
      { keys: 'End', action: 'Go to end' },
      { keys: 'Left Arrow', action: 'Move playhead left' },
      { keys: 'Right Arrow', action: 'Move playhead right' },
      { keys: 'Ctrl + Left', action: 'Jump to previous clip' },
      { keys: 'Ctrl + Right', action: 'Jump to next clip' },
    ],
  },
];

export const KeyboardShortcutsDialog: React.FC<KeyboardShortcutsDialogProps> = ({
  open,
  onOpenChange,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Master the timeline with these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="Editing" className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6">
            {shortcutCategories.map((category) => (
              <TabsTrigger key={category.name} value={category.name} className="text-xs">
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {shortcutCategories.map((category) => (
            <TabsContent key={category.name} value={category.name}>
              <div className="space-y-3 mt-4">
                {category.shortcuts.map((shortcut, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 hover:bg-muted rounded">
                    <span className="text-sm font-medium">{shortcut.action}</span>
                    <kbd className="px-2 py-1 bg-muted border border-border rounded text-xs font-mono">
                      {shortcut.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
