# Om Video Editor - Quick Start Guide

## What's New in Phase 1

### For Users
1. **Keyboard Shortcuts**: Press `?` in the timeline to see all shortcuts
2. **Quick Editing**: 
   - `S` to split clips
   - `Delete` to remove clips
   - `Ctrl+Z` to undo
3. **Tools Palette**: Small toolbar in timeline header for common operations
4. **Audio Tools** (coming soon): Volume, pan, and waveform visualization

### For Developers

#### Running the Project
```bash
cd /vercel/share/v0-project
npm run dev
# Open http://localhost:5173
```

#### Key Files to Know
- **Timeline Management**: `app/hooks/useTimeline.ts` (1000+ lines, comprehensive)
- **Media Handling**: `app/hooks/useMediaBin.ts`
- **Keyboard Events**: `app/hooks/useKeyboardShortcuts.ts` (new)
- **Audio Engine**: `app/hooks/useAudioEngine.ts` (new)
- **Main Editor**: `app/routes/home.tsx`

#### Common Tasks

**Add a New Keyboard Shortcut**:
```typescript
// In home.tsx, in the useKeyboardShortcuts call:
useKeyboardShortcuts([
  {
    key: 'e',
    callback: () => {
      console.log('E pressed!');
      // Your code here
    },
  },
  // ... other shortcuts
]);
```

**Create a New Editor Tool**:
```typescript
// 1. Create component in app/components/editor/MyTool.tsx
// 2. Add button to EditorToolsPalette or create new toolbar
// 3. Connect to useTimeline hooks for state management

const MyTool = ({ onAction }) => {
  return (
    <Button onClick={onAction}>
      My Tool
    </Button>
  );
};
```

**Integrate Audio Engine**:
```typescript
// In any component:
import { useAudioEngine } from '~/hooks/useAudioEngine';

const MyAudioComponent = () => {
  const { 
    getAudioContext,
    decodeAudioFile,
    extractWaveformData,
    setTrackVolume,
  } = useAudioEngine();

  const handleAudioUpload = async (file) => {
    const buffer = await file.arrayBuffer();
    const audioBuffer = await decodeAudioFile(buffer);
    const waveform = extractWaveformData(audioBuffer);
    // Use waveform data...
  };

  return <div>Audio Component</div>;
};
```

#### File Organization Pattern

```
app/
├── components/          # React components
│   ├── editor/         # Editor UI components
│   ├── audio/          # Audio components
│   ├── timeline/       # Timeline components
│   └── ui/             # Generic UI components
├── hooks/              # Custom React hooks
│   ├── useTimeline.ts     (state management)
│   ├── useAudioEngine.ts  (audio handling)
│   └── useKeyboardShortcuts.ts (input handling)
├── lib/                # Utilities & helpers
│   └── effects/        # Effect implementations
├── routes/             # Page routes
├── video-compositions/ # Remotion compositions
└── utils/              # Helper functions
```

## Architecture Overview

### State Flow

```
useTimeline (central state)
  ├── timeline data (tracks, scrubbers, transitions)
  ├── undo/redo stacks
  ├── zoom/pan state
  └── methods: handleUpdateScrubber, handleDeleteScrubber, etc.

home.tsx (main component)
  ├── useTimeline hooks
  ├── useMediaBin hooks
  ├── useRuler hooks
  ├── useRenderer hooks
  ├── useKeyboardShortcuts hooks
  └── JSX rendering (panels, controls, player)

Components consume from home.tsx:
  ├── TimelineTracks (display clips)
  ├── VideoPlayer (preview)
  ├── MediaBin (media library)
  ├── EditorToolsPalette (quick actions)
  └── AudioMixerPanel (audio control)
```

### Data Models

**Timeline Structure**:
```typescript
TimelineState {
  tracks: [{
    id: string
    muted: boolean
    solo: boolean
    scrubbers: [{
      id: string
      mediaType: 'video' | 'audio' | 'image' | 'text'
      left: number // pixels
      width: number // pixels
      trimBefore: number // frames
      trimAfter: number // frames
      left_transition_id?: string
      right_transition_id?: string
    }]
    transitions: [{
      id: string
      presentation: 'fade' | 'wipe' | etc.
      leftScrubberId?: string
      rightScrubberId?: string
      durationInFrames: number
    }]
  }]
}
```

**Waveform Data**:
```typescript
WaveformData {
  channelData: Float32Array[] // PCM samples
  duration: number // seconds
  sampleRate: number // Hz (typically 44100 or 48000)
}
```

## Debugging Tips

### Check the Timeline State
```typescript
// In console:
// Add this to home.tsx temporarily:
useEffect(() => {
  console.log('[v0] Timeline state:', getTimelineState());
}, [timeline]);
```

### Monitor Keyboard Events
```typescript
// useKeyboardShortcuts has logging built in
// Watch console for shortcut triggers
```

### Test Audio Engine
```javascript
// In browser console:
const context = new AudioContext();
console.log('AudioContext created:', context);
console.log('Sample rate:', context.sampleRate);
```

### Performance Profiling
```javascript
// React DevTools Profiler
// 1. Open React DevTools
// 2. Go to Profiler tab
// 3. Record interactions
// 4. Look for components with long render times
```

## Common Errors & Solutions

### "Cannot read property 'clips' of undefined"
- Ensure timeline state is initialized
- Check that useTimeline hook is called in parent component

### "Audio context not initialized"
- Call `getAudioContext()` before using audio methods
- AudioContext requires user interaction to start

### "Keyboard shortcut not firing"
- Check if target is input/textarea (shortcuts disabled)
- Verify shortcut key in useKeyboardShortcuts array
- Open DevTools and check console for errors

### "Waveform not rendering"
- Ensure WaveformData is not null
- Check canvas size (width > 0 and height > 0)
- Verify browser supports Canvas API

## Next Phase (Phase 2)

When ready to implement Phase 2 (Effects & Color Grading):

1. **Transition Library**:
   - See `FEATURE_ROADMAP.md` section 2.1
   - Create `app/components/transitions/TransitionLibrary.tsx`
   - Add to `EditorToolsPalette`

2. **Video Effects**:
   - Create `app/lib/effects/videoEffects.ts`
   - Create `app/components/effects/EffectsBrowser.tsx`
   - Connect to Scrubber component

3. **Color Grading**:
   - Create `app/components/grading/ColorGradingPanel.tsx`
   - Create `app/lib/effects/colorGrading.ts`
   - Add to timeline controls

## Resources

- **Remotion Docs**: https://www.remotion.dev
- **Web Audio API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- **React Hooks**: https://react.dev/reference/react/hooks
- **TypeScript**: https://www.typescriptlang.org/docs

## Getting Help

1. Check `PHASE_1_IMPLEMENTATION.md` for Phase 1 details
2. Check `FEATURE_ROADMAP.md` for upcoming phases
3. Review existing components in `app/components`
4. Look at hook implementations in `app/hooks`
5. Check console logs with `[v0]` prefix

---

**Last Updated**: Phase 1 Complete  
**Next Phase**: Phase 2 - Effects & Transitions (Ready to start)
