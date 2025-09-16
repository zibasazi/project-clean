'use client';

import { useCallback, useRef, useEffect } from 'react';

export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection' | 'impact' | 'notification';

export interface HapticPattern {
  type: HapticType;
  pattern: number[];
  duration?: number;
  intensity?: number;
}

export interface HapticFeedbackOptions {
  enabled?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  customPatterns?: Record<HapticType, number[]>;
  fallbackToSound?: boolean;
  soundPatterns?: Record<HapticType, string>;
}

export interface HapticFeedbackResult {
  trigger: (type: HapticType, customPattern?: number[]) => void;
  triggerPattern: (pattern: HapticPattern) => void;
  triggerSequence: (patterns: HapticPattern[]) => void;
  isSupported: boolean;
  isEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
  setIntensity: (intensity: 'low' | 'medium' | 'high') => void;
}

// Default haptic patterns
const DEFAULT_PATTERNS: Record<HapticType, number[]> = {
  light: [10],
  medium: [20],
  heavy: [30],
  success: [10, 20, 10],
  warning: [20, 10, 20],
  error: [30, 10, 30],
  selection: [5],
  impact: [25],
  notification: [15, 10, 15]
};

// Default sound patterns (frequencies in Hz)
const DEFAULT_SOUND_PATTERNS: Record<HapticType, string> = {
  light: '800',
  medium: '1000',
  heavy: '1200',
  success: '1000,1200,1000',
  warning: '800,1000,800',
  error: '600,800,600',
  selection: '900',
  impact: '1100',
  notification: '1000,1200,1000'
};

// Hook for haptic feedback
export function useHapticFeedback(options: HapticFeedbackOptions = {}): HapticFeedbackResult {
  const {
    enabled = true,
    intensity = 'medium',
    customPatterns = {},
    fallbackToSound = true,
    soundPatterns = DEFAULT_SOUND_PATTERNS
  } = options;

  const isSupportedRef = useRef(false);
  const isEnabledRef = useRef(enabled);
  const intensityRef = useRef(intensity);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Check if haptic feedback is supported
  useEffect(() => {
    isSupportedRef.current = typeof navigator !== 'undefined' && 'vibrate' in navigator;
  }, []);

  // Initialize audio context for sound fallback
  useEffect(() => {
    if (fallbackToSound && typeof AudioContext !== 'undefined') {
      audioContextRef.current = new AudioContext();
    }
  }, [fallbackToSound]);

  // Update refs when props change
  useEffect(() => {
    isEnabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  // Get intensity multiplier
  const getIntensityMultiplier = useCallback((intensity: 'low' | 'medium' | 'high') => {
    const multipliers = {
      low: 0.5,
      medium: 1,
      high: 1.5
    };
    return multipliers[intensity];
  }, []);

  // Generate sound for haptic feedback
  const generateSound = useCallback((frequencies: string, duration: number = 100) => {
    if (!audioContextRef.current || !fallbackToSound) return;

    const audioContext = audioContextRef.current;
    const freqArray = frequencies.split(',').map(f => parseFloat(f.trim()));
    
    freqArray.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
      
      oscillator.start(audioContext.currentTime + (index * duration / 1000));
      oscillator.stop(audioContext.currentTime + (index * duration / 1000) + duration / 1000);
    });
  }, [fallbackToSound]);

  // Trigger haptic feedback
  const trigger = useCallback((type: HapticType, customPattern?: number[]) => {
    if (!isEnabledRef.current) return;

    const pattern = customPattern || customPatterns[type] || DEFAULT_PATTERNS[type];
    const intensityMultiplier = getIntensityMultiplier(intensityRef.current);
    const adjustedPattern = pattern.map(duration => Math.round(duration * intensityMultiplier));

    if (isSupportedRef.current) {
      navigator.vibrate(adjustedPattern);
    } else if (fallbackToSound) {
      const soundPattern = soundPatterns[type];
      generateSound(soundPattern, adjustedPattern[0] || 100);
    }
  }, [customPatterns, getIntensityMultiplier, fallbackToSound, soundPatterns, generateSound]);

  // Trigger custom pattern
  const triggerPattern = useCallback((pattern: HapticPattern) => {
    if (!isEnabledRef.current) return;

    const intensityMultiplier = getIntensityMultiplier(intensityRef.current);
    const adjustedPattern = pattern.pattern.map(duration => Math.round(duration * intensityMultiplier));

    if (isSupportedRef.current) {
      navigator.vibrate(adjustedPattern);
    } else if (fallbackToSound) {
      const soundPattern = soundPatterns[pattern.type];
      generateSound(soundPattern, adjustedPattern[0] || 100);
    }
  }, [getIntensityMultiplier, fallbackToSound, soundPatterns, generateSound]);

  // Trigger sequence of patterns
  const triggerSequence = useCallback((patterns: HapticPattern[]) => {
    if (!isEnabledRef.current) return;

    patterns.forEach((pattern, index) => {
      setTimeout(() => {
        triggerPattern(pattern);
      }, index * 200); // 200ms delay between patterns
    });
  }, [triggerPattern]);

  // Set enabled state
  const setEnabled = useCallback((enabled: boolean) => {
    isEnabledRef.current = enabled;
  }, []);

  // Set intensity
  const setIntensity = useCallback((intensity: 'low' | 'medium' | 'high') => {
    intensityRef.current = intensity;
  }, []);

  return {
    trigger,
    triggerPattern,
    triggerSequence,
    isSupported: isSupportedRef.current,
    isEnabled: isEnabledRef.current,
    setEnabled,
    setIntensity
  };
}

// Hook for specific haptic feedback types
export function useHapticFeedbackTypes() {
  const haptic = useHapticFeedback();

  return {
    // Light feedback
    light: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Medium feedback
    medium: useCallback(() => haptic.trigger('medium'), [haptic]),
    
    // Heavy feedback
    heavy: useCallback(() => haptic.trigger('heavy'), [haptic]),
    
    // Success feedback
    success: useCallback(() => haptic.trigger('success'), [haptic]),
    
    // Warning feedback
    warning: useCallback(() => haptic.trigger('warning'), [haptic]),
    
    // Error feedback
    error: useCallback(() => haptic.trigger('error'), [haptic]),
    
    // Selection feedback
    selection: useCallback(() => haptic.trigger('selection'), [haptic]),
    
    // Impact feedback
    impact: useCallback(() => haptic.trigger('impact'), [haptic]),
    
    // Notification feedback
    notification: useCallback(() => haptic.trigger('notification'), [haptic])
  };
}

// Hook for haptic feedback with gestures
export function useHapticGestures() {
  const haptic = useHapticFeedback();

  return {
    // Swipe gestures
    onSwipeStart: useCallback(() => haptic.trigger('light'), [haptic]),
    onSwipeEnd: useCallback(() => haptic.trigger('medium'), [haptic]),
    onSwipeLeft: useCallback(() => haptic.trigger('selection'), [haptic]),
    onSwipeRight: useCallback(() => haptic.trigger('selection'), [haptic]),
    onSwipeUp: useCallback(() => haptic.trigger('selection'), [haptic]),
    onSwipeDown: useCallback(() => haptic.trigger('selection'), [haptic]),
    
    // Touch gestures
    onTouchStart: useCallback(() => haptic.trigger('light'), [haptic]),
    onTouchEnd: useCallback(() => haptic.trigger('light'), [haptic]),
    onTouchMove: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Pull to refresh
    onPullStart: useCallback(() => haptic.trigger('light'), [haptic]),
    onPullThreshold: useCallback(() => haptic.trigger('medium'), [haptic]),
    onPullRelease: useCallback(() => haptic.trigger('heavy'), [haptic]),
    
    // Button interactions
    onButtonPress: useCallback(() => haptic.trigger('selection'), [haptic]),
    onButtonRelease: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Form interactions
    onInputFocus: useCallback(() => haptic.trigger('light'), [haptic]),
    onInputBlur: useCallback(() => haptic.trigger('light'), [haptic]),
    onInputChange: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Navigation
    onPageChange: useCallback(() => haptic.trigger('medium'), [haptic]),
    onTabChange: useCallback(() => haptic.trigger('selection'), [haptic]),
    onMenuOpen: useCallback(() => haptic.trigger('light'), [haptic]),
    onMenuClose: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Actions
    onActionSuccess: useCallback(() => haptic.trigger('success'), [haptic]),
    onActionError: useCallback(() => haptic.trigger('error'), [haptic]),
    onActionWarning: useCallback(() => haptic.trigger('warning'), [haptic]),
    
    // Notifications
    onNotification: useCallback(() => haptic.trigger('notification'), [haptic]),
    onMessageReceived: useCallback(() => haptic.trigger('notification'), [haptic]),
    onMessageSent: useCallback(() => haptic.trigger('success'), [haptic])
  };
}

// Hook for haptic feedback with accessibility
export function useHapticAccessibility() {
  const haptic = useHapticFeedback();

  return {
    // Focus management
    onFocusIn: useCallback(() => haptic.trigger('light'), [haptic]),
    onFocusOut: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Screen reader
    onScreenReaderStart: useCallback(() => haptic.trigger('light'), [haptic]),
    onScreenReaderEnd: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // Keyboard navigation
    onKeyPress: useCallback(() => haptic.trigger('selection'), [haptic]),
    onKeyRelease: useCallback(() => haptic.trigger('light'), [haptic]),
    
    // ARIA announcements
    onAriaAnnounce: useCallback(() => haptic.trigger('light'), [haptic]),
    onAriaAlert: useCallback(() => haptic.trigger('warning'), [haptic]),
    
    // Error states
    onError: useCallback(() => haptic.trigger('error'), [haptic]),
    onSuccess: useCallback(() => haptic.trigger('success'), [haptic]),
    onWarning: useCallback(() => haptic.trigger('warning'), [haptic])
  };
}

// Hook for haptic feedback with performance
export function useHapticPerformance() {
  const haptic = useHapticFeedback();
  const lastTriggerTime = useRef(0);
  const throttleDelay = 100; // 100ms throttle

  const throttledTrigger = useCallback((type: HapticType) => {
    const now = Date.now();
    if (now - lastTriggerTime.current > throttleDelay) {
      haptic.trigger(type);
      lastTriggerTime.current = now;
    }
  }, [haptic, throttleDelay]);

  return {
    // Throttled triggers
    light: useCallback(() => throttledTrigger('light'), [throttledTrigger]),
    medium: useCallback(() => throttledTrigger('medium'), [throttledTrigger]),
    heavy: useCallback(() => throttledTrigger('heavy'), [throttledTrigger]),
    success: useCallback(() => throttledTrigger('success'), [throttledTrigger]),
    warning: useCallback(() => throttledTrigger('warning'), [throttledTrigger]),
    error: useCallback(() => throttledTrigger('error'), [throttledTrigger]),
    selection: useCallback(() => throttledTrigger('selection'), [throttledTrigger]),
    impact: useCallback(() => throttledTrigger('impact'), [throttledTrigger]),
    notification: useCallback(() => throttledTrigger('notification'), [throttledTrigger])
  };
}
