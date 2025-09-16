'use client';

import { useCallback, useRef, useEffect } from 'react';

export interface TouchPoint {
  x: number;
  y: number;
  id: number;
  timestamp: number;
}

export interface TouchGesture {
  type: 'swipe' | 'pinch' | 'pan' | 'tap' | 'longpress' | 'doubletap';
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  velocity?: number;
  scale?: number;
  center?: { x: number; y: number };
  duration?: number;
}

export interface TouchGestureOptions {
  onSwipe?: (gesture: TouchGesture) => void;
  onPinch?: (gesture: TouchGesture) => void;
  onPan?: (gesture: TouchGesture) => void;
  onTap?: (gesture: TouchGesture) => void;
  onLongPress?: (gesture: TouchGesture) => void;
  onDoubleTap?: (gesture: TouchGesture) => void;
  swipeThreshold?: number;
  pinchThreshold?: number;
  panThreshold?: number;
  tapThreshold?: number;
  longPressDelay?: number;
  doubleTapDelay?: number;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

export function useTouchGestures(options: TouchGestureOptions = {}) {
  const {
    onSwipe,
    onPinch,
    onPan,
    onTap,
    onLongPress,
    onDoubleTap,
    swipeThreshold = 50,
    pinchThreshold = 0.1,
    panThreshold = 10,
    tapThreshold = 10,
    longPressDelay = 500,
    doubleTapDelay = 300,
    preventDefault = true,
    stopPropagation = false
  } = options;

  const touchesRef = useRef<TouchPoint[]>([]);
  const startTimeRef = useRef<number>(0);
  const lastTapRef = useRef<number>(0);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startDistanceRef = useRef<number>(0);
  const startScaleRef = useRef<number>(1);

  const getDistance = useCallback((touch1: TouchPoint, touch2: TouchPoint) => {
    const dx = touch1.x - touch2.x;
    const dy = touch1.y - touch2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  const getCenter = useCallback((touches: TouchPoint[]) => {
    const x = touches.reduce((sum, touch) => sum + touch.x, 0) / touches.length;
    const y = touches.reduce((sum, touch) => sum + touch.y, 0) / touches.length;
    return { x, y };
  }, []);

  const getAngle = useCallback((touch1: TouchPoint, touch2: TouchPoint) => {
    const dx = touch2.x - touch1.x;
    const dy = touch2.y - touch1.y;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  }, []);

  const getDirection = useCallback((start: TouchPoint, end: TouchPoint) => {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > absDy) {
      return dx > 0 ? 'right' : 'left';
    } else {
      return dy > 0 ? 'down' : 'up';
    }
  }, []);

  const handleTouchStart = useCallback((event: TouchEvent) => {
    if (preventDefault) event.preventDefault();
    if (stopPropagation) event.stopPropagation();

    const now = Date.now();
    startTimeRef.current = now;
    touchesRef.current = Array.from(event.touches).map(touch => ({
      x: touch.clientX,
      y: touch.clientY,
      id: touch.identifier,
      timestamp: now
    }));

    // Start long press timer
    if (touchesRef.current.length === 1) {
      longPressTimerRef.current = setTimeout(() => {
        const touch = touchesRef.current[0];
        if (touch) {
          onLongPress?.({
            type: 'longpress',
            center: { x: touch.x, y: touch.y },
            duration: Date.now() - touch.timestamp
          });
        }
      }, longPressDelay);
    }

    // Handle pinch start
    if (touchesRef.current.length === 2) {
      startDistanceRef.current = getDistance(touchesRef.current[0], touchesRef.current[1]);
      startScaleRef.current = 1;
    }
  }, [preventDefault, stopPropagation, onLongPress, longPressDelay, getDistance]);

  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (preventDefault) event.preventDefault();
    if (stopPropagation) event.stopPropagation();

    const now = Date.now();
    const currentTouches = Array.from(event.touches).map(touch => ({
      x: touch.clientX,
      y: touch.clientY,
      id: touch.identifier,
      timestamp: now
    }));

    // Clear long press timer on move
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    // Handle pan gesture
    if (currentTouches.length === 1 && touchesRef.current.length === 1) {
      const startTouch = touchesRef.current[0];
      const currentTouch = currentTouches[0];
      const distance = getDistance(startTouch, currentTouch);

      if (distance > panThreshold) {
        onPan?.({
          type: 'pan',
          distance,
          center: { x: currentTouch.x, y: currentTouch.y },
          duration: now - startTimeRef.current
        });
      }
    }

    // Handle pinch gesture
    if (currentTouches.length === 2 && touchesRef.current.length === 2) {
      const currentDistance = getDistance(currentTouches[0], currentTouches[1]);
      const scale = currentDistance / startDistanceRef.current;
      const scaleChange = scale - startScaleRef.current;

      if (Math.abs(scaleChange) > pinchThreshold) {
        onPinch?.({
          type: 'pinch',
          scale,
          center: getCenter(currentTouches),
          duration: now - startTimeRef.current
        });
      }
    }

    touchesRef.current = currentTouches;
  }, [preventDefault, stopPropagation, panThreshold, pinchThreshold, onPan, onPinch, getDistance, getCenter]);

  const handleTouchEnd = useCallback((event: TouchEvent) => {
    if (preventDefault) event.preventDefault();
    if (stopPropagation) event.stopPropagation();

    const now = Date.now();
    const duration = now - startTimeRef.current;

    // Clear long press timer
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    // Handle tap gestures
    if (touchesRef.current.length === 1) {
      const startTouch = touchesRef.current[0];
      const endTouch = event.changedTouches[0];
      const distance = Math.sqrt(
        Math.pow(endTouch.clientX - startTouch.x, 2) + 
        Math.pow(endTouch.clientY - startTouch.y, 2)
      );

      if (distance < tapThreshold && duration < 300) {
        // Check for double tap
        if (now - lastTapRef.current < doubleTapDelay) {
          onDoubleTap?.({
            type: 'doubletap',
            center: { x: endTouch.clientX, y: endTouch.clientY },
            duration
          });
        } else {
          onTap?.({
            type: 'tap',
            center: { x: endTouch.clientX, y: endTouch.clientY },
            duration
          });
        }
        lastTapRef.current = now;
      }

      // Handle swipe gesture
      if (distance > swipeThreshold && duration < 500) {
        const direction = getDirection(startTouch, {
          x: endTouch.clientX,
          y: endTouch.clientY,
          id: endTouch.identifier,
          timestamp: now
        });

        onSwipe?.({
          type: 'swipe',
          direction,
          distance,
          velocity: distance / duration,
          center: { x: endTouch.clientX, y: endTouch.clientY },
          duration
        });
      }
    }

    touchesRef.current = [];
  }, [preventDefault, stopPropagation, tapThreshold, doubleTapDelay, swipeThreshold, onTap, onDoubleTap, onSwipe, getDirection]);

  const handleTouchCancel = useCallback((event: TouchEvent) => {
    if (preventDefault) event.preventDefault();
    if (stopPropagation) event.stopPropagation();

    // Clear long press timer
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    touchesRef.current = [];
  }, [preventDefault, stopPropagation]);

  useEffect(() => {
    const element = document.body;
    
    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: false });
    element.addEventListener('touchcancel', handleTouchCancel, { passive: false });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchcancel', handleTouchCancel);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, handleTouchCancel]);

  return {
    touches: touchesRef.current,
    isTouching: touchesRef.current.length > 0
  };
}

// Hook for swipe gestures specifically
export function useSwipeGesture(
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  onSwipeUp?: () => void,
  onSwipeDown?: () => void,
  threshold: number = 50
) {
  const handleSwipe = useCallback((gesture: TouchGesture) => {
    if (gesture.type === 'swipe' && gesture.direction) {
      switch (gesture.direction) {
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
    }
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]);

  return useTouchGestures({
    onSwipe: handleSwipe,
    swipeThreshold: threshold
  });
}

// Hook for pull to refresh
export function usePullToRefresh(
  onRefresh: () => void,
  threshold: number = 100
) {
  const handleSwipeDown = useCallback(() => {
    onRefresh();
  }, [onRefresh]);

  return useSwipeGesture(undefined, undefined, undefined, handleSwipeDown, threshold);
}
