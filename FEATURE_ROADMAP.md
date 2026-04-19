# Om Video Editor - Complete Feature Roadmap

## Phase 1: Core Timeline Tools & Audio Engine ✅ COMPLETE
**Duration**: Weeks 1-2  
**Status**: Delivered

### Completed Deliverables
- [x] Trim/Split/Delete/Ripple Delete tools
- [x] Undo/Redo system (100-state history)
- [x] Keyboard shortcut system (30+ shortcuts)
- [x] Editor tools palette
- [x] Audio engine hook (Web Audio API)
- [x] Waveform renderer component
- [x] Audio mixer UI component
- [x] Timeline zoom in/out/reset

### Key Files
- `app/components/editor/EditorToolsPalette.tsx`
- `app/components/editor/KeyboardShortcutsDialog.tsx`
- `app/hooks/useKeyboardShortcuts.ts`
- `app/hooks/useAudioEngine.ts`
- `app/components/audio/WaveformRenderer.tsx`
- `app/components/audio/AudioMixerPanel.tsx`

**Current Phase**: Phase 1: Audio Engine & Waveform Visualization

---

## Phase 2: Effects, Transitions & Color Grading 🔄 IN PROGRESS
**Duration**: Weeks 3-4  
**Status**: Planned

### 2.1: Enhanced Transitions System
**Priority**: High

#### What to build:
- [ ] Transition duration adjustment UI (currently fixed)
- [ ] Transition timing presets (ease-in, ease-out, linear, spring)
- [ ] Transition preview before applying
- [ ] Transition library panel with icons
- [ ] New transitions:
  - [ ] Cross dissolve (improve existing)
  - [ ] Fade (improve existing)
  - [ ] Zoom in/out
  - [ ] Slide (8 directions)
  - [ ] Spin/rotate
  - [ ] Wipe variants
  - [ ] Push/pull transitions

**Files to Create**:
- `app/components/transitions/TransitionLibrary.tsx`
- `app/components/transitions/TransitionPreview.tsx`
- `app/components/transitions/TransitionSettings.tsx`
- `app/lib/effects/transitions.ts` (transition definitions)

**Integration Points**:
- Connect to existing `TransitionOverlay.tsx`
- Update `handleAddTransitionToTrack` in `useTimeline.ts`

#### Technical Approach:
```typescript
// Transition library structure
interface TransitionEffect {
  id: string;
  name: string;
  category: 'dissolve' | 'wipe' | 'geometric' | '3d';
  duration: number; // default milliseconds
  easing: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'spring';
  properties: Record<string, unknown>; // effect-specific params
  preview?: () => Promise<Buffer>; // preview thumbnail
}

// Support dynamic timing
type TransitionTiming = 'spring' | 'linear' | (keyof EasingFunctions);
```

---

### 2.2: Basic Video Effects
**Priority**: High

#### What to build:
- [ ] Blur effect (with strength slider 0-100)
- [ ] Sharpen effect
- [ ] Glow/Bloom effect
- [ ] Brightness/Contrast controls
- [ ] Saturation/Hue shift
- [ ] Speed ramping (slow-mo, fast-forward)
- [ ] Effects can be stacked on single clip

**Files to Create**:
- `app/lib/effects/videoEffects.ts` (effect definitions)
- `app/components/effects/EffectsBrowser.tsx`
- `app/components/effects/EffectSettings.tsx`

**Files to Modify**:
- `app/components/timeline/Scrubber.tsx` (add effect indicator)
- VideoPlayer composition to apply effects

#### Technical Approach:
Use Remotion's `Composition` API to apply CSS filters and canvas transformations:

```typescript
// Effect system architecture
interface VideoEffect {
  id: string;
  type: 'blur' | 'sharpen' | 'glow' | 'brightness' | 'contrast' | 'saturate' | 'hue' | 'speed';
  intensity: number; // 0-100
  appliedAt: number; // frame index
  removedAt?: number; // optional end frame
}

// In Remotion composition
const applyEffects = (frame: number, effects: VideoEffect[]): CSSProperties => {
  let filters = '';
  effects.forEach(effect => {
    if (frame >= effect.appliedAt && (!effect.removedAt || frame < effect.removedAt)) {
      // Build filter string based on effect type
    }
  });
  return { filter: filters };
};
```

---

### 2.3: Color Grading Fundamentals
**Priority**: Medium

#### What to build:
- [ ] Basic color correction controls:
  - [ ] Brightness slider (-100 to +100)
  - [ ] Contrast slider (0.5 to 2.0)
  - [ ] Exposure control
  - [ ] Saturation slider (0 to 2.0)
  - [ ] Temperature (warm/cool, -100 to +100)
  - [ ] Shadows/Highlights recovery
- [ ] LUT support (Lookup Table application)
  - [ ] Load .cube LUT files
  - [ ] LUT library panel
  - [ ] Blend LUT with opacity
- [ ] Simple curves editor
  - [ ] RGB curves (4-point cubic curve)
  - [ ] Histogram display (optional)

**Files to Create**:
- `app/components/grading/ColorGradingPanel.tsx`
- `app/components/grading/LUTBrowser.tsx`
- `app/components/grading/CurvesEditor.tsx`
- `app/lib/effects/colorGrading.ts`
- `app/lib/effects/lutProcessor.ts`

#### Technical Approach:
```typescript
// Color grading data structure
interface ColorGrading {
  brightness: number; // -100 to 100
  contrast: number; // 0.5 to 2.0
  exposure: number; // -2 to 2
  saturation: number; // 0 to 2.0
  temperature: number; // -100 to 100
  shadows: number; // 0 to 100
  highlights: number; // 0 to 100
  lut?: { name: string; data: Uint8Array }; // LUT file
  lutOpacity: number; // 0 to 1
  curves?: {
    r: Array<[number, number]>; // Red channel points
    g: Array<[number, number]>; // Green channel
    b: Array<[number, number]>; // Blue channel
    rgb: Array<[number, number]>; // Master curve
  };
}

// Apply grading in Remotion
const applyGrading = (canvas: CanvasRenderingContext2D, grading: ColorGrading) => {
  // Use canvas filters and image data manipulation
};
```

---

## Phase 3: AI Features & Advanced Tools 🎯 UPCOMING
**Duration**: Weeks 5-8  
**Status**: Planned

### 3.1: Auto Captions / Speech-to-Text
- [ ] Integrate speech recognition API (Google Cloud Speech-to-Text, Groq, or Whisper)
- [ ] Auto-generate captions from audio
- [ ] Caption editor with timing adjustment
- [ ] Style captions (font, size, position, color)
- [ ] Multi-language support
- [ ] SRT export

**Estimated Complexity**: High  
**Dependencies**: Cloud API setup required

### 3.2: AI Background Removal
- [ ] Integrate image segmentation API
- [ ] Background removal without green screen
- [ ] Replace background (blur, solid color, image)
- [ ] Refine mask edges
- [ ] Real-time preview

**Estimated Complexity**: High  
**Dependencies**: ML model inference (TensorFlow.js or cloud API)

### 3.3: Voice Enhancement
- [ ] Noise reduction
- [ ] Voice clarity enhancement
- [ ] Normalize audio levels (LUFS)
- [ ] De-esser
- [ ] Real-time waveform feedback

**Estimated Complexity**: Medium

### 3.4: Advanced Editing Tools
- [ ] Multicam editing with sync
- [ ] Masking system (shapes + animation)
- [ ] Object tracking
- [ ] Text-based search in timeline

**Estimated Complexity**: Medium-High

---

## Phase 4: Export & Collaboration 🚀 UPCOMING
**Duration**: Weeks 9-10  
**Status**: Planned

### 4.1: Multi-Format Export
- [ ] MP4 (H.264, H.265)
- [ ] MOV (ProRes, DNxHD)
- [ ] WebM (VP9)
- [ ] GIF animation
- [ ] Image sequence

**Current Status**: MP4 partial support via Remotion

### 4.2: Quality Presets
- [ ] Social media presets:
  - [ ] YouTube (1080p, 2160p)
  - [ ] TikTok (1080x1920, 9:16)
  - [ ] Instagram (1080x1350, 1.91:1 landscape)
  - [ ] Twitter (16:9, 1200x675)
- [ ] Custom resolution/bitrate
- [ ] GPU acceleration (NVENC, AMD VCE, Apple VideoToolbox)

### 4.3: Cloud Rendering
- [ ] Queue jobs to render server-side
- [ ] Progress tracking
- [ ] Download when ready
- [ ] Batch export

### 4.4: Collaboration Features
- [ ] Comments at timeline positions
- [ ] Version history
- [ ] Team project sharing
- [ ] Permission levels (view, edit, comment)
- [ ] Real-time sync (WebSocket)

---

## Technology Stack Summary

### Frontend
- **Framework**: React 19 + React Router
- **Video Engine**: Remotion 4.0
- **Audio**: Web Audio API
- **UI Components**: Radix UI + shadcn/ui
- **Styling**: Tailwind CSS
- **State Management**: React hooks (useState, useContext)

### Backend (Optional Enhancements)
- **Server**: Express.js
- **Database**: PostgreSQL (existing)
- **Authentication**: better-auth (existing)
- **File Storage**: S3/Vercel Blob (for exports)

### External APIs (for future phases)
- **Speech-to-Text**: Google Cloud, Groq, OpenAI Whisper
- **Object Detection**: TensorFlow.js, MediaPipe, or cloud API
- **Image Segmentation**: RemBG, Rembg API, or cloud service
- **Video Processing**: FFmpeg (node), server-side rendering

---

## Performance Optimization Targets

| Operation | Target | Current |
|-----------|--------|---------|
| Timeline pan/scroll | 60 FPS | ~50 FPS |
| Clip drag & drop | 60 FPS | ~45 FPS |
| Waveform render | < 100ms | Not yet rendered |
| Split operation | < 50ms | ~30ms |
| Undo/Redo | < 50ms | ~20ms |
| Zoom in/out | 60 FPS | ~60 FPS |
| Export (1080p) | 5-10 min | Depends on effects |

---

## Metrics & Success Criteria

### Phase 1 ✅
- [x] 30+ keyboard shortcuts implemented
- [x] 100-state undo/redo system
- [x] Audio engine ready for integration
- [x] Tools palette functional

### Phase 2 🎯
- [ ] 8+ transitions available
- [ ] 6+ video effects working
- [ ] Basic color grading operational
- [ ] LUT loading functional

### Phase 3
- [ ] Auto captions generating < 5s per minute audio
- [ ] Background removal working with 80%+ accuracy
- [ ] Voice enhancement reducing noise 20dB+
- [ ] Multicam switching working

### Phase 4
- [ ] 5+ export formats supported
- [ ] Social presets auto-formatting correctly
- [ ] Cloud rendering queuing jobs
- [ ] Real-time collaboration sync < 1s latency

---

## Developer Notes

### Common Pitfalls to Avoid
1. **State Management**: Keep state in hooks, not components
2. **Performance**: Use memoization for expensive calculations
3. **Audio Sync**: Web Audio API timing must match video timeline
4. **Effect Chaining**: Support multiple effects per clip
5. **Undo Complexity**: Don't forget to snapshot before mutations

### Testing Strategy
- Unit tests for hooks (useTimeline, useAudioEngine)
- Component tests for UI controls
- Integration tests for editing operations
- Performance tests for render cycles

### Code Style
- TypeScript strict mode
- Functional components with hooks
- Props destructuring
- Console.log with [v0] prefix for debugging
