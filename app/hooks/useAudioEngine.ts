import { useCallback, useRef, useEffect, useState } from 'react';

export interface AudioTrack {
  id: string;
  source?: AudioBufferSourceNode;
  volume: number;
  pan: number;
  muted: boolean;
}

export interface WaveformData {
  channelData: Float32Array[];
  duration: number;
  sampleRate: number;
}

/**
 * Hook for Web Audio API integration
 * Handles audio playback, volume/pan control, and waveform analysis
 */
export const useAudioEngine = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const tracksRef = useRef<Map<string, AudioTrack>>(new Map());
  const gainNodesRef = useRef<Map<string, GainNode>>(new Map());
  const panNodesRef = useRef<Map<string, StereoPannerNode>>(new Map());
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Audio Context
  const initializeAudioContext = useCallback(() => {
    if (audioContextRef.current) return audioContextRef.current;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const context = new AudioContextClass();
      audioContextRef.current = context;
      setIsInitialized(true);
      return context;
    } catch (error) {
      console.error('[v0] Failed to initialize AudioContext:', error);
      return null;
    }
  }, []);

  // Create or get Audio Context
  const getAudioContext = useCallback((): AudioContext | null => {
    if (!audioContextRef.current) {
      return initializeAudioContext();
    }
    return audioContextRef.current;
  }, [initializeAudioContext]);

  // Decode audio file to PCM data
  const decodeAudioFile = useCallback(
    async (arrayBuffer: ArrayBuffer): Promise<AudioBuffer | null> => {
      const context = getAudioContext();
      if (!context) return null;

      try {
        const audioBuffer = await context.decodeAudioData(arrayBuffer);
        return audioBuffer;
      } catch (error) {
        console.error('[v0] Failed to decode audio:', error);
        return null;
      }
    },
    [getAudioContext],
  );

  // Extract waveform data from audio buffer
  const extractWaveformData = useCallback(
    (audioBuffer: AudioBuffer): WaveformData => {
      const channelData: Float32Array[] = [];

      // Get raw PCM data from each channel
      for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
        channelData.push(audioBuffer.getChannelData(i));
      }

      return {
        channelData,
        duration: audioBuffer.duration,
        sampleRate: audioBuffer.sampleRate,
      };
    },
    [],
  );

  // Create audio source node
  const createAudioSource = useCallback(
    (audioBuffer: AudioBuffer): AudioBufferSourceNode | null => {
      const context = getAudioContext();
      if (!context) return null;

      const source = context.createBufferSource();
      source.buffer = audioBuffer;
      return source;
    },
    [getAudioContext],
  );

  // Set volume for a track
  const setTrackVolume = useCallback((trackId: string, volume: number) => {
    const gainNode = gainNodesRef.current.get(trackId);
    if (gainNode) {
      gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), 0);
    }

    const track = tracksRef.current.get(trackId);
    if (track) {
      track.volume = volume;
    }
  }, []);

  // Set pan for a track (-1 = left, 0 = center, 1 = right)
  const setTrackPan = useCallback((trackId: string, pan: number) => {
    const panNode = panNodesRef.current.get(trackId);
    if (panNode) {
      panNode.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), 0);
    }

    const track = tracksRef.current.get(trackId);
    if (track) {
      track.pan = pan;
    }
  }, []);

  // Mute/unmute track
  const setTrackMuted = useCallback((trackId: string, muted: boolean) => {
    const gainNode = gainNodesRef.current.get(trackId);
    if (gainNode) {
      gainNode.gain.setValueAtTime(muted ? 0 : (tracksRef.current.get(trackId)?.volume ?? 1), 0);
    }

    const track = tracksRef.current.get(trackId);
    if (track) {
      track.muted = muted;
    }
  }, []);

  // Create fade in animation
  const createFadeIn = useCallback(
    (gainNode: GainNode, duration: number = 1): void => {
      const context = getAudioContext();
      if (!context) return;

      gainNode.gain.setValueAtTime(0, context.currentTime);
      gainNode.gain.linearRampToValueAtTime(1, context.currentTime + duration);
    },
    [getAudioContext],
  );

  // Create fade out animation
  const createFadeOut = useCallback(
    (gainNode: GainNode, duration: number = 1): void => {
      const context = getAudioContext();
      if (!context) return;

      const currentValue = gainNode.gain.value;
      gainNode.gain.setValueAtTime(currentValue, context.currentTime);
      gainNode.gain.linearRampToValueAtTime(0, context.currentTime + duration);
    },
    [getAudioContext],
  );

  // Get master volume meter value
  const getMasterVolume = useCallback((): number => {
    const context = getAudioContext();
    if (!context) return 0;

    let totalVolume = 0;
    let count = 0;

    tracksRef.current.forEach((track) => {
      if (!track.muted) {
        totalVolume += track.volume;
        count++;
      }
    });

    return count > 0 ? totalVolume / count : 0;
  }, [getAudioContext]);

  // Calculate loudness (LUFS-like measurement)
  const calculateLoudness = useCallback((waveformData: WaveformData): number => {
    if (!waveformData.channelData.length) return -Infinity;

    let sumSquares = 0;
    let sampleCount = 0;

    // Process first channel for loudness calculation
    const channelData = waveformData.channelData[0];
    for (let i = 0; i < channelData.length; i++) {
      const sample = channelData[i];
      sumSquares += sample * sample;
      sampleCount++;
    }

    const meanSquare = sumSquares / sampleCount;
    const rms = Math.sqrt(meanSquare);
    const dbfs = rms > 0 ? 20 * Math.log10(rms) : -Infinity;

    // Simplified LUFS-like calculation (normally requires frequency weighting)
    return dbfs;
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch((e) => {
          console.error('[v0] Error closing AudioContext:', e);
        });
      }
    };
  }, []);

  return {
    isInitialized,
    getAudioContext,
    initializeAudioContext,
    decodeAudioFile,
    extractWaveformData,
    createAudioSource,
    setTrackVolume,
    setTrackPan,
    setTrackMuted,
    createFadeIn,
    createFadeOut,
    getMasterVolume,
    calculateLoudness,
    tracksRef,
    gainNodesRef,
    panNodesRef,
  };
};
