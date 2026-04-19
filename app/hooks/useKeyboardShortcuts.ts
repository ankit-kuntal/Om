import { useEffect, useCallback } from 'react';

interface ShortcutConfig {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  callback: () => void;
  enabled?: boolean;
}

/**
 * Hook to manage keyboard shortcuts globally
 * Call this in your main editor component
 */
export const useKeyboardShortcuts = (shortcuts: ShortcutConfig[]) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const enabled = shortcut.enabled !== false;
        if (!enabled) continue;

        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatch = shortcut.ctrlKey ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
        const shiftMatch = shortcut.shiftKey ? event.shiftKey : !event.shiftKey;
        const altMatch = shortcut.altKey ? event.altKey : !event.altKey;

        if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
          event.preventDefault();
          shortcut.callback();
          break;
        }
      }
    },
    [shortcuts],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};

/**
 * Utility to safely check if we should allow keyboard shortcuts
 * (e.g., don't trigger shortcuts if user is typing in an input)
 */
export const shouldTriggerShortcut = (event: KeyboardEvent): boolean => {
  const target = event.target as HTMLElement;
  const tagName = target?.tagName?.toLowerCase();
  const isEditable = target?.contentEditable === 'true';

  // Don't trigger if user is typing in input/textarea
  if (
    tagName === 'input' ||
    tagName === 'textarea' ||
    isEditable
  ) {
    // Allow only Ctrl+Z/Y/A for undo/redo/select
    const allowedKeys = ['z', 'y', 'a'];
    const isAllowed = event.key.toLowerCase() && 
      (event.ctrlKey || event.metaKey) && 
      allowedKeys.includes(event.key.toLowerCase());
    
    return isAllowed;
  }

  return true;
};
