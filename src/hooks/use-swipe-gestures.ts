'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export interface SwipeGestureOptions {
  threshold?: number;
  velocity?: number;
  direction?: 'horizontal' | 'vertical' | 'both';
  preventDefault?: boolean;
  stopPropagation?: boolean;
  enabled?: boolean;
  hapticFeedback?: boolean;
  soundFeedback?: boolean;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeStart?: (direction: string) => void;
  onSwipeEnd?: (direction: string) => void;
  onSwipeCancel?: () => void;
}

export interface SwipeGestureResult {
  containerRef: React.RefObject<HTMLElement>;
  isSwiping: boolean;
  swipeDirection: string | null;
  swipeDistance: number;
  swipeVelocity: number;
  swipeProgress: number;
  startPosition: { x: number; y: number } | null;
  currentPosition: { x: number; y: number } | null;
  endPosition: { x: number; y: number } | null;
  reset: () => void;
}

// Hook for swipe gestures
export function useSwipeGestures(options: SwipeGestureOptions = {}): SwipeGestureResult {
  const {
    threshold = 50,
    velocity = 0.3,
    direction = 'both',
    preventDefault = true,
    stopPropagation = false,
    enabled = true,
    hapticFeedback = true,
    soundFeedback = false,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onSwipeStart,
    onSwipeEnd,
    onSwipeCancel
  } = options;

  const [isSwiping, setIsSwiping] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<string | null>(null);
  const [swipeDistance, setSwipeDistance] = useState(0);
  const [swipeVelocity, setSwipeVelocity] = useState(0);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [startPosition, setStartPosition] = useState<{ x: number; y: number } | null>(null);
  const [currentPosition, setCurrentPosition] = useState<{ x: number; y: number } | null>(null);
  const [endPosition, setEndPosition] = useState<{ x: number; y: number } | null>(null);

  const containerRef = useRef<HTMLElement>(null);
  const touchStartTime = useRef(0);
  const touchStartPosition = useRef({ x: 0, y: 0 });
  const touchCurrentPosition = useRef({ x: 0, y: 0 });
  const touchLastPosition = useRef({ x: 0, y: 0 });
  const touchLastTime = useRef(0);
  const velocityRef = useRef(0);

  // Haptic feedback
  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' = 'light') => {
    if (!hapticFeedback || typeof navigator === 'undefined' || !navigator.vibrate) return;
    
    const patterns = {
      light: [10],
      medium: [20],
      heavy: [30]
    };
    
    navigator.vibrate(patterns[type]);
  }, [hapticFeedback]);

  // Sound feedback
  const triggerSound = useCallback((type: 'swipe' | 'success' | 'error' = 'swipe') => {
    if (!soundFeedback || typeof Audio === 'undefined') return;
    
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    const frequencies = {
      swipe: 600,
      success: 800,
      error: 400
    };
    
    oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  }, [soundFeedback]);

  // Calculate swipe direction
  const calculateDirection = useCallback((deltaX: number, deltaY: number) => {
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);
    
    if (absDeltaX > absDeltaY) {
      return deltaX > 0 ? 'right' : 'left';
    } else {
      return deltaY > 0 ? 'down' : 'up';
    }
  }, []);

  // Calculate swipe distance
  const calculateDistance = useCallback((start: { x: number; y: number }, end: { x: number; y: number }) => {
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  }, []);

  // Calculate swipe velocity
  const calculateVelocity = useCallback((distance: number, time: number) => {
    return time > 0 ? distance / time : 0;
  }, []);

  // Handle swipe
  const handleSwipe = useCallback((direction: string, distance: number, velocity: number) => {
    setSwipeDirection(direction);
    setSwipeDistance(distance);
    setSwipeVelocity(velocity);
    setSwipeProgress(Math.min(distance / threshold, 1));
    
    // Trigger haptic feedback
    triggerHaptic('medium');
    triggerSound('swipe');
    
    // Call appropriate handler
    switch (direction) {
      case 'left':
        onSwipeLeft?.();
        break;
      case 'right':
        onSwipeRight?.();
        break;
      case 'up':
        onSwipeUp?.();
        break;
      case 'down':
        onSwipeDown?.();
        break;
    }
    
    onSwipeEnd?.(direction);
  }, [threshold, triggerHaptic, triggerSound, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onSwipeEnd]);

  // Handle touch start
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled || !containerRef.current) return;
    
    const touch = e.touches[0];
    const startPos = { x: touch.clientX, y: touch.clientY };
    
    touchStartTime.current = Date.now();
    touchStartPosition.current = startPos;
    touchCurrentPosition.current = startPos;
    touchLastPosition.current = startPos;
    touchLastTime.current = Date.now();
    velocityRef.current = 0;
    
    setStartPosition(startPos);
    setCurrentPosition(startPos);
    setEndPosition(null);
    setIsSwiping(false);
    setSwipeDirection(null);
    setSwipeDistance(0);
    setSwipeVelocity(0);
    setSwipeProgress(0);
  }, [enabled]);

  // Handle touch move
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enabled || !containerRef.current) return;
    
    const touch = e.touches[0];
    const currentPos = { x: touch.clientX, y: touch.clientY };
    const currentTime = Date.now();
    
    touchCurrentPosition.current = currentPos;
    
    const deltaX = currentPos.x - touchStartPosition.current.x;
    const deltaY = currentPos.y - touchStartPosition.current.y;
    const deltaTime = currentTime - touchStartTime.current;
    
    // Calculate velocity
    const deltaDistance = calculateDistance(touchLastPosition.current, currentPos);
    const deltaTimeVelocity = currentTime - touchLastTime.current;
    velocityRef.current = calculateVelocity(deltaDistance, deltaTimeVelocity);
    
    touchLastPosition.current = currentPos;
    touchLastTime.current = currentTime;
    
    // Check if we should start swiping
    const distance = calculateDistance(touchStartPosition.current, currentPos);
    const currentDirection = calculateDirection(deltaX, deltaY);
    
    if (distance > 10 && !isSwiping) {
      setIsSwiping(true);
      setSwipeDirection(currentDirection);
      onSwipeStart?.(currentDirection);
    }
    
    if (isSwiping) {
      setCurrentPosition(currentPos);
      setSwipeDistance(distance);
      setSwipeVelocity(velocityRef.current);
      setSwipeProgress(Math.min(distance / threshold, 1));
      
      if (preventDefault) {
        e.preventDefault();
      }
      if (stopPropagation) {
        e.stopPropagation();
      }
    }
  }, [enabled, isSwiping, threshold, preventDefault, stopPropagation, calculateDistance, calculateDirection, calculateVelocity, onSwipeStart]);

  // Handle touch end
  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!enabled || !containerRef.current) return;
    
    const touch = e.changedTouches[0];
    const endPos = { x: touch.clientX, y: touch.clientY };
    const endTime = Date.now();
    
    setEndPosition(endPos);
    
    if (isSwiping) {
      const deltaX = endPos.x - touchStartPosition.current.x;
      const deltaY = endPos.y - touchStartPosition.current.y;
      const distance = calculateDistance(touchStartPosition.current, endPos);
      const time = endTime - touchStartTime.current;
      const finalVelocity = calculateVelocity(distance, time);
      const finalDirection = calculateDirection(deltaX, deltaY);
      
      // Check if swipe meets threshold and velocity requirements
      if (distance >= threshold && finalVelocity >= velocity) {
        handleSwipe(finalDirection, distance, finalVelocity);
      } else {
        onSwipeCancel?.();
      }
    }
    
    setIsSwiping(false);
  }, [enabled, isSwiping, threshold, velocity, calculateDistance, calculateDirection, calculateVelocity, handleSwipe, onSwipeCancel]);

  // Handle touch cancel
  const handleTouchCancel = useCallback(() => {
    if (!enabled) return;
    
    setIsSwiping(false);
    setSwipeDirection(null);
    setSwipeDistance(0);
    setSwipeVelocity(0);
    setSwipeProgress(0);
    onSwipeCancel?.();
  }, [enabled, onSwipeCancel]);

  // Reset function
  const reset = useCallback(() => {
    setIsSwiping(false);
    setSwipeDirection(null);
    setSwipeDistance(0);
    setSwipeVelocity(0);
    setSwipeProgress(0);
    setStartPosition(null);
    setCurrentPosition(null);
    setEndPosition(null);
  }, []);

  // Set up event listeners
  useEffect(() => {
    if (!enabled) return;
    
    const container = containerRef.current;
    if (!container) return;
    
    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    container.addEventListener('touchcancel', handleTouchCancel, { passive: false });
    
    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchCancel);
    };
  }, [enabled, handleTouchStart, handleTouchMove, handleTouchEnd, handleTouchCancel]);

  return {
    containerRef,
    isSwiping,
    swipeDirection,
    swipeDistance,
    swipeVelocity,
    swipeProgress,
    startPosition,
    currentPosition,
    endPosition,
    reset
  };
}

// Hook for specific swipe directions
export function useSwipeDirection(
  direction: 'left' | 'right' | 'up' | 'down',
  handler: () => void,
  options: Omit<SwipeGestureOptions, 'onSwipeLeft' | 'onSwipeRight' | 'onSwipeUp' | 'onSwipeDown'> = {}
) {
  const swipeHandlers = {
    left: direction === 'left' ? handler : undefined,
    right: direction === 'right' ? handler : undefined,
    up: direction === 'up' ? handler : undefined,
    down: direction === 'down' ? handler : undefined
  };

  return useSwipeGestures({
    ...options,
    ...swipeHandlers
  });
}

// Hook for swipe with momentum
export function useSwipeMomentum(options: SwipeGestureOptions = {}): SwipeGestureResult {
  const result = useSwipeGestures(options);
  const [momentum, setMomentum] = useState(0);
  const [isMomentumActive, setIsMomentumActive] = useState(false);

  // Calculate momentum based on velocity
  useEffect(() => {
    if (result.swipeVelocity > 0.5) {
      setMomentum(result.swipeVelocity * 100);
      setIsMomentumActive(true);
      
      // Auto-trigger swipe if momentum is high enough
      if (result.swipeVelocity > 1.0 && result.swipeDirection) {
        const handlers = {
          left: options.onSwipeLeft,
          right: options.onSwipeRight,
          up: options.onSwipeUp,
          down: options.onSwipeDown
        };
        
        const handler = handlers[result.swipeDirection as keyof typeof handlers];
        handler?.();
      }
    } else {
      setMomentum(0);
      setIsMomentumActive(false);
    }
  }, [result.swipeVelocity, result.swipeDirection, options]);

  return {
    ...result,
    momentum,
    isMomentumActive
  };
}
