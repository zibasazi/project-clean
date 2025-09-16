'use client';

import { useCallback, useRef, useEffect, useState } from 'react';

export type SoundType = 
  | 'click' | 'hover' | 'focus' | 'blur'
  | 'success' | 'error' | 'warning' | 'info'
  | 'notification' | 'message' | 'typing' | 'sending'
  | 'swipe' | 'pull' | 'refresh' | 'load'
  | 'keyboard' | 'button' | 'toggle' | 'select'
  | 'open' | 'close' | 'expand' | 'collapse'
  | 'drag' | 'drop' | 'pinch' | 'zoom'
  | 'start' | 'end' | 'pause' | 'resume'
  | 'play' | 'stop' | 'next' | 'previous'
  | 'volume' | 'mute' | 'unmute' | 'settings'
  | 'search' | 'filter' | 'sort' | 'clear'
  | 'save' | 'delete' | 'edit' | 'copy'
  | 'paste' | 'cut' | 'undo' | 'redo'
  | 'back' | 'forward' | 'home' | 'menu'
  | 'tab' | 'enter' | 'escape' | 'space'
  | 'arrow' | 'page' | 'scroll' | 'zoom'
  | 'gesture' | 'touch' | 'swipe' | 'pinch'
  | 'voice' | 'recording' | 'playback' | 'stop'
  | 'call' | 'hangup' | 'answer' | 'reject'
  | 'video' | 'camera' | 'microphone' | 'speaker'
  | 'wifi' | 'bluetooth' | 'battery' | 'charging'
  | 'lock' | 'unlock' | 'login' | 'logout'
  | 'upload' | 'download' | 'sync' | 'refresh'
  | 'error' | 'success' | 'warning' | 'info'
  | 'loading' | 'complete' | 'cancel' | 'confirm'
  | 'yes' | 'no' | 'maybe' | 'unknown'
  | 'custom';

export interface SoundEffect {
  type: SoundType;
  frequency: number;
  duration: number;
  volume: number;
  waveform: 'sine' | 'square' | 'sawtooth' | 'triangle';
  envelope?: {
    attack: number;
    decay: number;
    sustain: number;
    release: number;
  };
  effects?: {
    reverb?: number;
    delay?: number;
    distortion?: number;
    filter?: number;
  };
}

export interface SoundEffectsOptions {
  enabled?: boolean;
  volume?: number;
  masterVolume?: number;
  customSounds?: Record<SoundType, SoundEffect>;
  fallbackToHaptic?: boolean;
  hapticPatterns?: Record<SoundType, number[]>;
  preload?: boolean;
  cache?: boolean;
  throttle?: number;
}

export interface SoundEffectsResult {
  play: (type: SoundType, options?: Partial<SoundEffect>) => void;
  playSequence: (types: SoundType[], delay?: number) => void;
  stop: (type?: SoundType) => void;
  stopAll: () => void;
  setVolume: (volume: number) => void;
  setMasterVolume: (volume: number) => void;
  setEnabled: (enabled: boolean) => void;
  isEnabled: boolean;
  isPlaying: (type: SoundType) => boolean;
  isAnyPlaying: boolean;
  preload: (type: SoundType) => void;
  preloadAll: () => void;
}

// Default sound effects
const DEFAULT_SOUNDS: Record<SoundType, SoundEffect> = {
  click: { type: 'click', frequency: 800, duration: 50, volume: 0.3, waveform: 'sine' },
  hover: { type: 'hover', frequency: 600, duration: 30, volume: 0.2, waveform: 'sine' },
  focus: { type: 'focus', frequency: 1000, duration: 40, volume: 0.2, waveform: 'sine' },
  blur: { type: 'blur', frequency: 800, duration: 40, volume: 0.2, waveform: 'sine' },
  success: { type: 'success', frequency: 1000, duration: 100, volume: 0.4, waveform: 'sine' },
  error: { type: 'error', frequency: 400, duration: 200, volume: 0.5, waveform: 'sawtooth' },
  warning: { type: 'warning', frequency: 600, duration: 150, volume: 0.4, waveform: 'square' },
  info: { type: 'info', frequency: 800, duration: 80, volume: 0.3, waveform: 'sine' },
  notification: { type: 'notification', frequency: 1000, duration: 200, volume: 0.6, waveform: 'sine' },
  message: { type: 'message', frequency: 800, duration: 100, volume: 0.4, waveform: 'sine' },
  typing: { type: 'typing', frequency: 1200, duration: 20, volume: 0.2, waveform: 'square' },
  sending: { type: 'sending', frequency: 1000, duration: 150, volume: 0.3, waveform: 'sine' },
  swipe: { type: 'swipe', frequency: 600, duration: 80, volume: 0.3, waveform: 'sine' },
  pull: { type: 'pull', frequency: 400, duration: 100, volume: 0.3, waveform: 'sine' },
  refresh: { type: 'refresh', frequency: 800, duration: 200, volume: 0.4, waveform: 'sine' },
  load: { type: 'load', frequency: 600, duration: 300, volume: 0.3, waveform: 'sine' },
  keyboard: { type: 'keyboard', frequency: 1000, duration: 30, volume: 0.2, waveform: 'square' },
  button: { type: 'button', frequency: 800, duration: 50, volume: 0.3, waveform: 'sine' },
  toggle: { type: 'toggle', frequency: 600, duration: 60, volume: 0.3, waveform: 'sine' },
  select: { type: 'select', frequency: 1000, duration: 40, volume: 0.3, waveform: 'sine' },
  open: { type: 'open', frequency: 800, duration: 100, volume: 0.3, waveform: 'sine' },
  close: { type: 'close', frequency: 600, duration: 100, volume: 0.3, waveform: 'sine' },
  expand: { type: 'expand', frequency: 1000, duration: 150, volume: 0.3, waveform: 'sine' },
  collapse: { type: 'collapse', frequency: 600, duration: 150, volume: 0.3, waveform: 'sine' },
  drag: { type: 'drag', frequency: 400, duration: 80, volume: 0.2, waveform: 'sine' },
  drop: { type: 'drop', frequency: 800, duration: 100, volume: 0.4, waveform: 'sine' },
  pinch: { type: 'pinch', frequency: 600, duration: 120, volume: 0.3, waveform: 'sine' },
  zoom: { type: 'zoom', frequency: 800, duration: 100, volume: 0.3, waveform: 'sine' },
  start: { type: 'start', frequency: 1000, duration: 100, volume: 0.4, waveform: 'sine' },
  end: { type: 'end', frequency: 600, duration: 100, volume: 0.4, waveform: 'sine' },
  pause: { type: 'pause', frequency: 400, duration: 80, volume: 0.3, waveform: 'sine' },
  resume: { type: 'resume', frequency: 800, duration: 80, volume: 0.3, waveform: 'sine' },
  play: { type: 'play', frequency: 1000, duration: 100, volume: 0.4, waveform: 'sine' },
  stop: { type: 'stop', frequency: 400, duration: 100, volume: 0.4, waveform: 'sine' },
  next: { type: 'next', frequency: 800, duration: 60, volume: 0.3, waveform: 'sine' },
  previous: { type: 'previous', frequency: 600, duration: 60, volume: 0.3, waveform: 'sine' },
  volume: { type: 'volume', frequency: 1000, duration: 50, volume: 0.3, waveform: 'sine' },
  mute: { type: 'mute', frequency: 400, duration: 80, volume: 0.3, waveform: 'sine' },
  unmute: { type: 'unmute', frequency: 800, duration: 80, volume: 0.3, waveform: 'sine' },
  settings: { type: 'settings', frequency: 600, duration: 100, volume: 0.3, waveform: 'sine' },
  search: { type: 'search', frequency: 800, duration: 80, volume: 0.3, waveform: 'sine' },
  filter: { type: 'filter', frequency: 600, duration: 60, volume: 0.3, waveform: 'sine' },
  sort: { type: 'sort', frequency: 1000, duration: 60, volume: 0.3, waveform: 'sine' },
  clear: { type: 'clear', frequency: 400, duration: 80, volume: 0.3, waveform: 'sine' },
  save: { type: 'save', frequency: 1000, duration: 100, volume: 0.4, waveform: 'sine' },
  delete: { type: 'delete', frequency: 400, duration: 120, volume: 0.4, waveform: 'sawtooth' },
  edit: { type: 'edit', frequency: 800, duration: 60, volume: 0.3, waveform: 'sine' },
  copy: { type: 'copy', frequency: 1000, duration: 40, volume: 0.3, waveform: 'sine' },
  paste: { type: 'paste', frequency: 800, duration: 40, volume: 0.3, waveform: 'sine' },
  cut: { type: 'cut', frequency: 600, duration: 40, volume: 0.3, waveform: 'sine' },
  undo: { type: 'undo', frequency: 400, duration: 60, volume: 0.3, waveform: 'sine' },
  redo: { type: 'redo', frequency: 1000, duration: 60, volume: 0.3, waveform: 'sine' },
  back: { type: 'back', frequency: 600, duration: 60, volume: 0.3, waveform: 'sine' },
  forward: { type: 'forward', frequency: 800, duration: 60, volume: 0.3, waveform: 'sine' },
  home: { type: 'home', frequency: 1000, duration: 80, volume: 0.3, waveform: 'sine' },
  menu: { type: 'menu', frequency: 600, duration: 80, volume: 0.3, waveform: 'sine' },
  tab: { type: 'tab', frequency: 800, duration: 30, volume: 0.2, waveform: 'sine' },
  enter: { type: 'enter', frequency: 1000, duration: 50, volume: 0.3, waveform: 'sine' },
  escape: { type: 'escape', frequency: 400, duration: 60, volume: 0.3, waveform: 'sine' },
  space: { type: 'space', frequency: 800, duration: 40, volume: 0.2, waveform: 'sine' },
  arrow: { type: 'arrow', frequency: 600, duration: 30, volume: 0.2, waveform: 'sine' },
  page: { type: 'page', frequency: 800, duration: 60, volume: 0.3, waveform: 'sine' },
  scroll: { type: 'scroll', frequency: 400, duration: 40, volume: 0.2, waveform: 'sine' },
  zoom: { type: 'zoom', frequency: 800, duration: 100, volume: 0.3, waveform: 'sine' },
  gesture: { type: 'gesture', frequency: 600, duration: 80, volume: 0.3, waveform: 'sine' },
  touch: { type: 'touch', frequency: 800, duration: 30, volume: 0.2, waveform: 'sine' },
  swipe: { type: 'swipe', frequency: 600, duration: 80, volume: 0.3, waveform: 'sine' },
  pinch: { type: 'pinch', frequency: 600, duration: 120, volume: 0.3, waveform: 'sine' },
  voice: { type: 'voice', frequency: 1000, duration: 200, volume: 0.4, waveform: 'sine' },
  recording: { type: 'recording', frequency: 800, duration: 300, volume: 0.3, waveform: 'sine' },
  playback: { type: 'playback', frequency: 1000, duration: 100, volume: 0.4, waveform: 'sine' },
  stop: { type: 'stop', frequency: 400, duration: 100, volume: 0.4, waveform: 'sine' },
  call: { type: 'call', frequency: 1000, duration: 200, volume: 0.5, waveform: 'sine' },
  hangup: { type: 'hangup', frequency: 400, duration: 150, volume: 0.4, waveform: 'sine' },
  answer: { type: 'answer', frequency: 800, duration: 100, volume: 0.4, waveform: 'sine' },
  reject: { type: 'reject', frequency: 400, duration: 100, volume: 0.4, waveform: 'sine' },
  video: { type: 'video', frequency: 1000, duration: 120, volume: 0.4, waveform: 'sine' },
  camera: { type: 'camera', frequency: 800, duration: 100, volume: 0.4, waveform: 'sine' },
  microphone: { type: 'microphone', frequency: 600, duration: 80, volume: 0.3, waveform: 'sine' },
  speaker: { type: 'speaker', frequency: 1000, duration: 80, volume: 0.3, waveform: 'sine' },
  wifi: { type: 'wifi', frequency: 800, duration: 100, volume: 0.3, waveform: 'sine' },
  bluetooth: { type: 'bluetooth', frequency: 600, duration: 100, volume: 0.3, waveform: 'sine' },
  battery: { type: 'battery', frequency: 400, duration: 80, volume: 0.3, waveform: 'sine' },
  charging: { type: 'charging', frequency: 1000, duration: 150, volume: 0.3, waveform: 'sine' },
  lock: { type: 'lock', frequency: 400, duration: 100, volume: 0.3, waveform: 'sine' },
  unlock: { type: 'unlock', frequency: 800, duration: 100, volume: 0.3, waveform: 'sine' },
  login: { type: 'login', frequency: 1000, duration: 120, volume: 0.4, waveform: 'sine' },
  logout: { type: 'logout', frequency: 400, duration: 120, volume: 0.4, waveform: 'sine' },
  upload: { type: 'upload', frequency: 800, duration: 200, volume: 0.3, waveform: 'sine' },
  download: { type: 'download', frequency: 600, duration: 200, volume: 0.3, waveform: 'sine' },
  sync: { type: 'sync', frequency: 1000, duration: 300, volume: 0.3, waveform: 'sine' },
  refresh: { type: 'refresh', frequency: 800, duration: 200, volume: 0.4, waveform: 'sine' },
  error: { type: 'error', frequency: 400, duration: 200, volume: 0.5, waveform: 'sawtooth' },
  success: { type: 'success', frequency: 1000, duration: 100, volume: 0.4, waveform: 'sine' },
  warning: { type: 'warning', frequency: 600, duration: 150, volume: 0.4, waveform: 'square' },
  info: { type: 'info', frequency: 800, duration: 80, volume: 0.3, waveform: 'sine' },
  loading: { type: 'loading', frequency: 600, duration: 300, volume: 0.3, waveform: 'sine' },
  complete: { type: 'complete', frequency: 1000, duration: 150, volume: 0.4, waveform: 'sine' },
  cancel: { type: 'cancel', frequency: 400, duration: 100, volume: 0.3, waveform: 'sine' },
  confirm: { type: 'confirm', frequency: 800, duration: 100, volume: 0.4, waveform: 'sine' },
  yes: { type: 'yes', frequency: 1000, duration: 80, volume: 0.3, waveform: 'sine' },
  no: { type: 'no', frequency: 400, duration: 80, volume: 0.3, waveform: 'sine' },
  maybe: { type: 'maybe', frequency: 600, duration: 80, volume: 0.3, waveform: 'sine' },
  unknown: { type: 'unknown', frequency: 500, duration: 100, volume: 0.3, waveform: 'sine' },
  custom: { type: 'custom', frequency: 800, duration: 100, volume: 0.3, waveform: 'sine' }
};

// Hook for sound effects
export function useSoundEffects(options: SoundEffectsOptions = {}): SoundEffectsResult {
  const {
    enabled = true,
    volume = 1,
    masterVolume = 1,
    customSounds = {},
    fallbackToHaptic = true,
    hapticPatterns = {},
    preload = false,
    cache = true,
    throttle = 50
  } = options;

  const [isEnabled, setIsEnabled] = useState(enabled);
  const [currentVolume, setCurrentVolume] = useState(volume);
  const [currentMasterVolume, setCurrentMasterVolume] = useState(masterVolume);
  const [playingSounds, setPlayingSounds] = useState<Set<SoundType>>(new Set());
  const [isAnyPlaying, setIsAnyPlaying] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const soundCacheRef = useRef<Map<SoundType, AudioBuffer>>(new Map());
  const lastPlayTimeRef = useRef<Map<SoundType, number>>(new Map());
  const hapticRef = useRef<any>(null);

  // Initialize audio context
  useEffect(() => {
    if (typeof AudioContext !== 'undefined') {
      audioContextRef.current = new AudioContext();
    }
  }, []);

  // Initialize haptic feedback
  useEffect(() => {
    if (fallbackToHaptic && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      hapticRef.current = navigator.vibrate;
    }
  }, [fallbackToHaptic]);

  // Update playing sounds state
  useEffect(() => {
    setIsAnyPlaying(playingSounds.size > 0);
  }, [playingSounds]);

  // Generate sound
  const generateSound = useCallback((sound: SoundEffect) => {
    if (!audioContextRef.current) return null;

    const audioContext = audioContextRef.current;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filterNode = audioContext.createBiquadFilter();

    // Connect nodes
    oscillator.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Set frequency
    oscillator.frequency.setValueAtTime(sound.frequency, audioContext.currentTime);

    // Set waveform
    oscillator.type = sound.waveform;

    // Set volume
    const finalVolume = sound.volume * currentVolume * currentMasterVolume;
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);

    // Apply envelope
    if (sound.envelope) {
      const { attack, decay, sustain, release } = sound.envelope;
      const attackTime = audioContext.currentTime + attack;
      const decayTime = attackTime + decay;
      const releaseTime = audioContext.currentTime + sound.duration / 1000 - release;

      gainNode.gain.linearRampToValueAtTime(finalVolume, attackTime);
      gainNode.gain.linearRampToValueAtTime(finalVolume * sustain, decayTime);
      gainNode.gain.setValueAtTime(finalVolume * sustain, releaseTime);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + sound.duration / 1000);
    } else {
      gainNode.gain.linearRampToValueAtTime(finalVolume, audioContext.currentTime + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + sound.duration / 1000);
    }

    // Apply effects
    if (sound.effects) {
      if (sound.effects.filter) {
        filterNode.frequency.setValueAtTime(sound.effects.filter, audioContext.currentTime);
      }
    }

    // Start and stop
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration / 1000);

    return oscillator;
  }, [currentVolume, currentMasterVolume]);

  // Play sound
  const play = useCallback((type: SoundType, options: Partial<SoundEffect> = {}) => {
    if (!isEnabled || !audioContextRef.current) return;

    // Throttle
    const now = Date.now();
    const lastPlayTime = lastPlayTimeRef.current.get(type) || 0;
    if (now - lastPlayTime < throttle) return;

    lastPlayTimeRef.current.set(type, now);

    // Get sound configuration
    const customSound = customSounds[type];
    const defaultSound = DEFAULT_SOUNDS[type];
    const sound = { ...defaultSound, ...customSound, ...options };

    // Play sound
    const oscillator = generateSound(sound);
    if (oscillator) {
      setPlayingSounds(prev => new Set(prev).add(type));
      
      // Remove from playing sounds when finished
      setTimeout(() => {
        setPlayingSounds(prev => {
          const newSet = new Set(prev);
          newSet.delete(type);
          return newSet;
        });
      }, sound.duration);
    }

    // Fallback to haptic
    if (!oscillator && fallbackToHaptic && hapticRef.current) {
      const pattern = hapticPatterns[type] || [10];
      hapticRef.current(pattern);
    }
  }, [isEnabled, customSounds, generateSound, fallbackToHaptic, hapticPatterns, throttle]);

  // Play sequence
  const playSequence = useCallback((types: SoundType[], delay: number = 100) => {
    types.forEach((type, index) => {
      setTimeout(() => {
        play(type);
      }, index * delay);
    });
  }, [play]);

  // Stop sound
  const stop = useCallback((type?: SoundType) => {
    if (type) {
      setPlayingSounds(prev => {
        const newSet = new Set(prev);
        newSet.delete(type);
        return newSet;
      });
    } else {
      setPlayingSounds(new Set());
    }
  }, []);

  // Stop all sounds
  const stopAll = useCallback(() => {
    setPlayingSounds(new Set());
  }, []);

  // Set volume
  const setVolume = useCallback((volume: number) => {
    setCurrentVolume(Math.max(0, Math.min(1, volume)));
  }, []);

  // Set master volume
  const setMasterVolume = useCallback((volume: number) => {
    setCurrentMasterVolume(Math.max(0, Math.min(1, volume)));
  }, []);

  // Set enabled
  const setEnabled = useCallback((enabled: boolean) => {
    setIsEnabled(enabled);
  }, []);

  // Check if playing
  const isPlaying = useCallback((type: SoundType) => {
    return playingSounds.has(type);
  }, [playingSounds]);

  // Preload sound
  const preload = useCallback((type: SoundType) => {
    if (!audioContextRef.current || !cache) return;

    const sound = customSounds[type] || DEFAULT_SOUNDS[type];
    // Preload logic would go here
  }, [customSounds, cache]);

  // Preload all sounds
  const preloadAll = useCallback(() => {
    Object.keys(DEFAULT_SOUNDS).forEach(type => {
      preload(type as SoundType);
    });
  }, [preload]);

  // Preload on mount
  useEffect(() => {
    if (preload) {
      preloadAll();
    }
  }, [preload, preloadAll]);

  return {
    play,
    playSequence,
    stop,
    stopAll,
    setVolume,
    setMasterVolume,
    setEnabled,
    isEnabled,
    isPlaying,
    isAnyPlaying,
    preload,
    preloadAll
  };
}

// Hook for specific sound effects
export function useSoundEffectsTypes() {
  const sounds = useSoundEffects();

  return {
    // UI sounds
    click: useCallback(() => sounds.play('click'), [sounds]),
    hover: useCallback(() => sounds.play('hover'), [sounds]),
    focus: useCallback(() => sounds.play('focus'), [sounds]),
    blur: useCallback(() => sounds.play('blur'), [sounds]),
    
    // Feedback sounds
    success: useCallback(() => sounds.play('success'), [sounds]),
    error: useCallback(() => sounds.play('error'), [sounds]),
    warning: useCallback(() => sounds.play('warning'), [sounds]),
    info: useCallback(() => sounds.play('info'), [sounds]),
    
    // Notification sounds
    notification: useCallback(() => sounds.play('notification'), [sounds]),
    message: useCallback(() => sounds.play('message'), [sounds]),
    typing: useCallback(() => sounds.play('typing'), [sounds]),
    sending: useCallback(() => sounds.play('sending'), [sounds]),
    
    // Gesture sounds
    swipe: useCallback(() => sounds.play('swipe'), [sounds]),
    pull: useCallback(() => sounds.play('pull'), [sounds]),
    refresh: useCallback(() => sounds.play('refresh'), [sounds]),
    load: useCallback(() => sounds.play('load'), [sounds]),
    
    // Keyboard sounds
    keyboard: useCallback(() => sounds.play('keyboard'), [sounds]),
    button: useCallback(() => sounds.play('button'), [sounds]),
    toggle: useCallback(() => sounds.play('toggle'), [sounds]),
    select: useCallback(() => sounds.play('select'), [sounds]),
    
    // Navigation sounds
    open: useCallback(() => sounds.play('open'), [sounds]),
    close: useCallback(() => sounds.play('close'), [sounds]),
    expand: useCallback(() => sounds.play('expand'), [sounds]),
    collapse: useCallback(() => sounds.play('collapse'), [sounds]),
    
    // Action sounds
    save: useCallback(() => sounds.play('save'), [sounds]),
    delete: useCallback(() => sounds.play('delete'), [sounds]),
    edit: useCallback(() => sounds.play('edit'), [sounds]),
    copy: useCallback(() => sounds.play('copy'), [sounds]),
    paste: useCallback(() => sounds.play('paste'), [sounds]),
    cut: useCallback(() => sounds.play('cut'), [sounds]),
    undo: useCallback(() => sounds.play('undo'), [sounds]),
    redo: useCallback(() => sounds.play('redo'), [sounds]),
    
    // Media sounds
    play: useCallback(() => sounds.play('play'), [sounds]),
    stop: useCallback(() => sounds.play('stop'), [sounds]),
    pause: useCallback(() => sounds.play('pause'), [sounds]),
    resume: useCallback(() => sounds.play('resume'), [sounds]),
    next: useCallback(() => sounds.play('next'), [sounds]),
    previous: useCallback(() => sounds.play('previous'), [sounds]),
    
    // Communication sounds
    call: useCallback(() => sounds.play('call'), [sounds]),
    hangup: useCallback(() => sounds.play('hangup'), [sounds]),
    answer: useCallback(() => sounds.play('answer'), [sounds]),
    reject: useCallback(() => sounds.play('reject'), [sounds]),
    video: useCallback(() => sounds.play('video'), [sounds]),
    voice: useCallback(() => sounds.play('voice'), [sounds]),
    recording: useCallback(() => sounds.play('recording'), [sounds]),
    playback: useCallback(() => sounds.play('playback'), [sounds])
  };
}
