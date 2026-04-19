# Om Video Editor - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Om Video Editor                           │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Timeline Interface                       │   │
│  │  ┌────────────────┬────────────────┬──────────────┐  │   │
│  │  │ Preview Player │ Ruler & Scrub  │ Tools Panel  │  │   │
│  │  └────────────────┴────────────────┴──────────────┘  │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │           Multi-Track Timeline                    │ │   │
│  │  │  V1: ▬▬▬▬▬▬▬▬▬▬▬▬ Clip 1 ▬▬▬▬ Clip 2 ▬▬▬   │ │   │
│  │  │  V2: ▬▬▬▬ Clip 3 ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬   │ │   │
│  │  │  A1: ▁▂▃▄▅▆▇█ Audio Track 1 ███████████   │ │   │
│  │  │  A2: ▁▂▃▄▅▆▇█ Audio Track 2 ███████████   │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Inspector Panels (Tabs)                    │ │
│  │  ┌──────────────┬──────────────┬──────────────────┐    │ │
│  │  │ Effects &    │ Color        │ Audio Mixer      │    │ │
│  │  │ Transitions  │ Grading      │ & Waveform       │    │ │
│  │  ├──────────────┼──────────────┼──────────────────┤    │ │
│  │  │ AI Features  │ Export       │ Team &           │    │ │
│  │  │ (Captions)   │ Settings     │ Comments         │    │ │
│  │  └──────────────┴──────────────┴──────────────────┘    │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
Home (routes/home.tsx)
├── VideoPlayer (Remotion)
├── TimelineRuler
├── TimelineTracks
│   ├── VideoClip (with waveform)
│   └── AudioTrack (with waveform)
├── EditorToolsPalette
│   ├── Split Tool
│   ├── Delete Tool
│   ├── Undo/Redo
│   └── Zoom Controls
├── InspectorPanel (Tabs)
│   ├── TransitionsPanel
│   ├── EffectsPanel
│   ├── ColorGradingPanel
│   ├── AudioMixerPanel
│   ├── CaptionsPanel
│   ├── BackgroundRemovalPanel
│   ├── VoiceEnhancementPanel
│   ├── ExportDialog
│   ├── TeamPanel
│   ├── CommentsPanel
│   └── SharingPanel
└── KeyboardShortcutsDialog
```

## Data Flow Architecture

```
┌──────────────────────────────────────────────────────────┐
│                  State Management Layer                   │
├──────────────────────────────────────────────────────────┤
│                                                            │
│  useTimeline Hook                useMediaBin Hook         │
│  ├─ Tracks[]                     ├─ MediaClips[]          │
│  ├─ History (Undo/Redo)          ├─ SelectedClip          │
│  ├─ Playhead Position            └─ MediaMetadata         │
│  ├─ Zoom Level                                            │
│  └─ Selection State               useRenderer Hook        │
│                                   ├─ RenderQueue          │
│  useAudioEngine Hook             ├─ RenderPresets        │
│  ├─ AudioContext                 └─ RenderStatus         │
│  ├─ Waveform Data                                         │
│  ├─ Volume/Pan                   useKeyboardShortcuts    │
│  └─ Processing Effects           └─ Global Key Bindings  │
│                                                            │
└──────────────────────────────────────────────────────────┘
          ↓ Connected to ↓
┌──────────────────────────────────────────────────────────┐
│              Component Event Handlers                     │
├──────────────────────────────────────────────────────────┤
│  onClipSelected → Update selection state                  │
│  onSplit → Call handleSplitScrubberAtRuler               │
│  onDelete → Call handleRippleDeleteScrubber              │
│  onEffect → Apply effect parameters to clip              │
│  onGrade → Apply color grading to clip                   │
│  onExport → Queue export job                             │
│  onComment → Add comment to timeline position            │
│  onShare → Generate share link                           │
└──────────────────────────────────────────────────────────┘
          ↓ Updates via ↓
┌──────────────────────────────────────────────────────────┐
│              Service Layers                               │
├──────────────────────────────────────────────────────────┤
│  aiService.ts          exportService.ts                   │
│  ├─ captionGeneration  ├─ videoEncoding                   │
│  ├─ bgRemoval          ├─ formatConversion                │
│  └─ voiceEnhance       └─ jobQueue                        │
│                                                            │
│  collaborationService.ts                                  │
│  ├─ WebSocket sync                                        │
│  ├─ Comment sync                                          │
│  └─ Team state                                            │
│                                                            │
│  Effects Library         Color Grading Library            │
│  ├─ transitions.ts       ├─ lut.ts                        │
│  └─ effects.ts           └─ curves.ts                     │
└──────────────────────────────────────────────────────────┘
```

## Feature Module Organization

```
app/
├── components/
│   ├── editor/
│   │   ├── EditorToolsPalette.tsx      [Keyboard + UI tools]
│   │   ├── KeyboardShortcutsDialog.tsx [Shortcuts help]
│   │   └── LeftPanel.tsx               [Media bin]
│   ├── audio/
│   │   ├── AudioPanel.tsx              [Mixer control]
│   │   ├── AudioMixerPanel.tsx         [Detail mixer]
│   │   ├── AudioWaveformTrack.tsx      [Waveform display]
│   │   └── WaveformRenderer.tsx        [Canvas waveform]
│   ├── effects/
│   │   ├── TransitionsPanel.tsx        [20+ transitions]
│   │   ├── EffectsPanel.tsx            [14+ effects]
│   │   ├── ColorGradingPanel.tsx       [LUT + manual]
│   │   └── CurvesAdjustment.tsx        [Curves editor]
│   ├── ai/
│   │   ├── CaptionsPanel.tsx           [Auto captions]
│   │   ├── BackgroundRemovalPanel.tsx  [BG removal]
│   │   └── VoiceEnhancementPanel.tsx   [Audio enhance]
│   ├── export/
│   │   ├── ExportDialog.tsx            [Export wizard]
│   │   └── ExportQueue.tsx             [Job queue]
│   └── collaboration/
│       ├── TeamPanel.tsx               [Team mgmt]
│       ├── CommentsPanel.tsx           [Review]
│       └── SharingPanel.tsx            [Access control]
├── hooks/
│   ├── useTimeline.ts                  [Core timeline state]
│   ├── useMediaBin.ts                  [Media management]
│   ├── useRenderer.ts                  [Rendering]
│   ├── useAudioEngine.ts               [Audio processing]
│   └── useKeyboardShortcuts.ts         [Global shortcuts]
├── lib/
│   ├── effects/
│   │   ├── transitions.ts              [20+ transitions]
│   │   ├── effects.ts                  [14+ effects]
│   │   └── lut.ts                      [15+ LUT presets]
│   ├── ai/
│   │   └── aiService.ts                [AI processing]
│   ├── export/
│   │   └── exportService.ts            [Export logic]
│   └── collaboration/
│       └── collaborationService.ts     [Team sync]
└── routes/
    └── home.tsx                        [Main editor page]
```

## Keyboard Shortcut System

```
Global Listener (useKeyboardShortcuts)
├── Editing Shortcuts
│   ├── S → Split clip at playhead
│   ├── Delete → Delete selected clip
│   ├── Shift+Delete → Ripple delete (shift all clips)
│   ├── D → Duplicate clip
│   ├── C → Copy
│   └── V → Paste
├── History Shortcuts
│   ├── Ctrl+Z → Undo
│   └── Ctrl+Y → Redo
├── Timeline Shortcuts
│   ├── Ctrl+Plus → Zoom in
│   ├── Ctrl+Minus → Zoom out
│   ├── Ctrl+0 → Reset zoom
│   ├── Space → Play/Pause
│   └── J/K/L → Frame navigation
├── Selection Shortcuts
│   ├── Click → Select
│   ├── Ctrl+Click → Multi-select
│   ├── Ctrl+A → Select all
│   └── Escape → Deselect
├── Audio Shortcuts
│   ├── M → Mute track
│   └── Shift+M → Solo track
└── Help Shortcut
    └── ? → Show shortcuts dialog
```

## Export Pipeline

```
Project State
    ↓
Composition Serialization
    ↓
Video Encoding Queue
    ├─ Video Codec Selection (H.264/H.265)
    ├─ Bitrate Calculation
    ├─ Resolution Scaling
    └─ FPS Adjustment
    ↓
Audio Processing
    ├─ Codec Selection
    ├─ Loudness Normalization
    └─ Mixing
    ↓
Parallel Processing
    ├─ [GPU Acceleration if available]
    ├─ [Hardware Encoding: NVENC/AMD/Apple]
    └─ [Software Fallback]
    ↓
Post-Processing
    ├─ Metadata Injection
    ├─ Format Conversion
    └─ File Optimization
    ↓
Output
    └─ Download Link
```

## Real-Time Collaboration Flow

```
User A (Editor)
    ↓
Local State Update
    ↓
WebSocket → Collaboration Service
    ↓
Remote State Sync
    ↓
User B (Reviewer)
    ├─ Receives timeline update
    ├─ Receives comment/marker
    └─ UI updates in real-time

Comments & Markers
    ↓
Frame-Accurate Timestamp
    ↓
Threaded Discussion
    ↓
Resolution Status Tracking
    ↓
Audit Log Entry
```

## Performance Optimization Strategies

```
Timeline Rendering
├─ Virtual scrolling for tracks
├─ Waveform downsampling for large files
├─ Canvas-based rendering (not SVG)
└─ Clip preview caching

Audio Processing
├─ Web Audio API with worklet
├─ Async decoding
├─ Waveform caching
└─ Lazy loading per track

Effects Rendering
├─ GPU acceleration (WebGL fallback)
├─ Lazy effect application
├─ Parameter caching
└─ Incremental renders

Export Queue
├─ Hardware acceleration
├─ Chunked processing
├─ Background processing
└─ Estimated time calculation
```

## Technology Choices Rationale

| Component | Tech | Why |
|-----------|------|-----|
| Video Rendering | Remotion | React-based, headless rendering |
| Audio Processing | Web Audio API | Native, no dependencies |
| State Management | Custom Hooks | Lightweight, full control |
| Effects/Filters | Canvas/WebGL | Hardware accelerated |
| Timeline | React + Scroll Area | Performant large lists |
| Collaboration | WebSocket | Real-time sync, low latency |
| Export | Ffmpeg.wasm | Client-side rendering option |
| UI Components | Radix + shadcn | Accessible, composable |
| Styling | Tailwind CSS | Utility-first, consistent |
| Animations | Framer Motion | Smooth, performant |

---

## Integration Points for Backend Services

```
Frontend (Om Editor)
    ↓
AI Processing
├─ Whisper API (captions)
├─ Runway ML (background removal)
├─ iZotope RX (voice enhancement)
└─ Custom ML models

Media Storage
├─ S3 / Vercel Blob (asset storage)
├─ CDN (media delivery)
└─ Cache layers

Rendering Service
├─ FFmpeg cluster (batch encoding)
├─ Hardware acceleration (GPU farm)
└─ Distributed queue (job distribution)

Real-Time Sync
├─ WebSocket server (collaboration)
├─ Redis (presence/sessions)
└─ Database (persistence)

Analytics
├─ Usage tracking
├─ Performance metrics
└─ Feature adoption
```

---

## Scalability Considerations

- **Timeline**: Virtual scrolling handles 10,000+ clips
- **Audio**: Streaming waveforms for large files
- **Effects**: GPU acceleration for real-time preview
- **Export**: Queue system with batch processing
- **Collaboration**: Horizontal scaling with load balancing
- **Storage**: CDN for media asset delivery

