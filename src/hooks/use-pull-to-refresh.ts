'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export interface PullToRefreshOptions {
  threshold?: number;
  resistance?: number;
  maxPullDistance?: number;
  refreshThreshold?: number;
  onRefresh?: () => Promise<void>;
  onError?: (error: Error) => void;
  enabled?: boolean;
  disabled?: boolean;
  hapticFeedback?: boolean;
  soundFeedback?: boolean;
  visualFeedback?: boolean;
  refreshText?: string;
  releaseText?: string;
  refreshingText?: string;
  errorText?: string;
  successText?: string;
  icon?: React.ReactNode;
  refreshIcon?: React.ReactNode;
  successIcon?: React.ReactNode;
  errorIcon?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface PullToRefreshResult {
  containerRef: React.RefObject<HTMLElement>;
  isRefreshing: boolean;
  isPulling: boolean;
  pullDistance: number;
  progress: number;
  canRefresh: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  reset: () => void;
  retry: () => void;
}

// Hook for pull to refresh
export function usePullToRefresh(options: PullToRefreshOptions = {}): PullToRefreshResult {
  const {
    threshold = 60,
    resistance = 0.5,
    maxPullDistance = 120,
    refreshThreshold = 80,
    onRefresh,
    onError,
    enabled = true,
    disabled = false,
    hapticFeedback = true,
    soundFeedback = false,
    visualFeedback = true,
    refreshText = 'کشیدن برای تازه‌سازی',
    releaseText = 'رها کردن برای تازه‌سازی',
    refreshingText = 'در حال تازه‌سازی...',
    errorText = 'خطا در تازه‌سازی',
    successText = 'تازه‌سازی شد',
    icon,
    refreshIcon,
    successIcon,
    errorIcon,
    className,
    style
  } = options;

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [progress, setProgress] = useState(0);
  const [canRefresh, setCanRefresh] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAtTop, setIsAtTop] = useState(false);

  const containerRef = useRef<HTMLElement>(null);
  const touchStartY = useRef(0);
  const touchCurrentY = useRef(0);
  const lastTouchY = useRef(0);
  const velocity = useRef(0);
  const lastTime = useRef(0);
  const animationFrame = useRef<number>();

  // Check if container is at top
  const checkIfAtTop = useCallback(() => {
    if (!containerRef.current) return false;
    return containerRef.current.scrollTop === 0;
  }, []);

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
  const triggerSound = useCallback((type: 'refresh' | 'success' | 'error' = 'refresh') => {
    if (!soundFeedback || typeof Audio === 'undefined') return;
    
    // Create audio context for sound generation
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    const frequencies = {
      refresh: 800,
      success: 1000,
      error: 400
    };
    
    oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  }, [soundFeedback]);

  // Update progress and can refresh state
  const updateProgress = useCallback((distance: number) => {
    const newProgress = Math.min(distance / threshold, 1);
    const newCanRefresh = distance >= refreshThreshold;
    
    setProgress(newProgress);
    setCanRefresh(newCanRefresh);
    
    // Trigger haptic feedback when threshold is reached
    if (newCanRefresh && !canRefresh) {
      triggerHaptic('medium');
    }
  }, [threshold, refreshThreshold, canRefresh, triggerHaptic]);

  // Handle touch start
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled || disabled || isRefreshing) return;
    
    const touch = e.touches[0];
    touchStartY.current = touch.clientY;
    touchCurrentY.current = touch.clientY;
    lastTouchY.current = touch.clientY;
    lastTime.current = Date.now();
    velocity.current = 0;
    
    if (checkIfAtTop()) {
      setIsAtTop(true);
      setStartY(touch.clientY);
      setCurrentY(touch.clientY);
    }
  }, [enabled, disabled, isRefreshing, checkIfAtTop]);

  // Handle touch move
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enabled || disabled || isRefreshing || !isAtTop) return;
    
    const touch = e.touches[0];
    const currentTime = Date.now();
    const deltaTime = currentTime - lastTime.current;
    const deltaY = touch.clientY - lastTouchY.current;
    
    if (deltaTime > 0) {
      velocity.current = deltaY / deltaTime;
    }
    
    lastTouchY.current = touch.clientY;
    lastTime.current = currentTime;
    
    const delta = touch.clientY - touchStartY.current;
    
    if (delta > 0) {
      e.preventDefault();
      
      const resistanceFactor = Math.min(delta / maxPullDistance, 1);
      const resistanceValue = 1 - (resistanceFactor * resistance);
      const newDistance = delta * resistanceValue;
      
      setPullDistance(newDistance);
      setCurrentY(touch.clientY);
      setIsPulling(true);
      
      updateProgress(newDistance);
      
      // Trigger haptic feedback when pulling starts
      if (newDistance > 10 && !isPulling) {
        triggerHaptic('light');
      }
    }
  }, [enabled, disabled, isRefreshing, isAtTop, maxPullDistance, resistance, isPulling, updateProgress, triggerHaptic]);

  // Handle touch end
  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!enabled || disabled || isRefreshing || !isAtTop) return;
    
    setIsPulling(false);
    setIsAtTop(false);
    
    if (canRefresh && onRefresh) {
      refresh();
    } else {
      // Animate back to original position
      animatePullDistance(0);
    }
  }, [enabled, disabled, isRefreshing, isAtTop, canRefresh, onRefresh]);

  // Animate pull distance
  const animatePullDistance = useCallback((targetDistance: number) => {
    const startDistance = pullDistance;
    const startTime = Date.now();
    const duration = 300;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const newDistance = startDistance + (targetDistance - startDistance) * easeOut;
      
      setPullDistance(newDistance);
      updateProgress(newDistance);
      
      if (progress < 1) {
        animationFrame.current = requestAnimationFrame(animate);
      }
    };
    
    animate();
  }, [pullDistance, updateProgress]);

  // Refresh function
  const refresh = useCallback(async () => {
    if (isRefreshing || !onRefresh) return;
    
    setIsRefreshing(true);
    setError(null);
    
    // Trigger haptic feedback
    triggerHaptic('heavy');
    triggerSound('refresh');
    
    try {
      await onRefresh();
      triggerSound('success');
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
      triggerSound('error');
    } finally {
      setIsRefreshing(false);
      animatePullDistance(0);
    }
  }, [isRefreshing, onRefresh, onError, triggerHaptic, triggerSound, animatePullDistance]);

  // Reset function
  const reset = useCallback(() => {
    setIsRefreshing(false);
    setIsPulling(false);
    setPullDistance(0);
    setProgress(0);
    setCanRefresh(false);
    setError(null);
    setIsAtTop(false);
  }, []);

  // Retry function
  const retry = useCallback(() => {
    setError(null);
    refresh();
  }, [refresh]);

  // Set up event listeners
  useEffect(() => {
    if (!enabled || disabled) return;
    
    const container = containerRef.current;
    if (!container) return;
    
    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    
    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [enabled, disabled, handleTouchStart, handleTouchMove, handleTouchEnd]);

  // Cleanup animation frame
  useEffect(() => {
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, []);

  return {
    containerRef,
    isRefreshing,
    isPulling,
    pullDistance,
    progress,
    canRefresh,
    error,
    refresh,
    reset,
    retry
  };
}

// Hook for pull to refresh with custom trigger
export interface PullToRefreshTriggerOptions extends PullToRefreshOptions {
  triggerElement?: React.RefObject<HTMLElement>;
  triggerThreshold?: number;
  triggerDistance?: number;
}

export function usePullToRefreshTrigger(options: PullToRefreshTriggerOptions = {}): PullToRefreshResult {
  const {
    triggerElement,
    triggerThreshold = 100,
    triggerDistance = 50,
    ...pullToRefreshOptions
  } = options;

  const result = usePullToRefresh(pullToRefreshOptions);
  const [isTriggered, setIsTriggered] = useState(false);

  // Check if trigger element is visible
  useEffect(() => {
    if (!triggerElement?.current || !result.containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsTriggered(true);
        } else {
          setIsTriggered(false);
        }
      },
      {
        threshold: triggerThreshold / 100,
        root: result.containerRef.current
      }
    );

    observer.observe(triggerElement.current);

    return () => {
      observer.disconnect();
    };
  }, [triggerElement, triggerThreshold, result.containerRef]);

  // Auto refresh when triggered
  useEffect(() => {
    if (isTriggered && !result.isRefreshing) {
      result.refresh();
    }
  }, [isTriggered, result.isRefreshing, result.refresh]);

  return result;
}

// Hook for pull to refresh with momentum
export interface PullToRefreshMomentumOptions extends PullToRefreshOptions {
  momentumThreshold?: number;
  momentumFactor?: number;
  maxMomentum?: number;
}

export function usePullToRefreshMomentum(options: PullToRefreshMomentumOptions = {}): PullToRefreshResult {
  const {
    momentumThreshold = 0.5,
    momentumFactor = 0.8,
    maxMomentum = 200,
    ...pullToRefreshOptions
  } = options;

  const result = usePullToRefresh(pullToRefreshOptions);
  const [momentum, setMomentum] = useState(0);
  const [isMomentumActive, setIsMomentumActive] = useState(false);

  // Calculate momentum
  const calculateMomentum = useCallback((velocity: number, distance: number) => {
    if (velocity > momentumThreshold) {
      const momentumValue = Math.min(velocity * momentumFactor * distance, maxMomentum);
      setMomentum(momentumValue);
      setIsMomentumActive(true);
      
      // Auto refresh if momentum is high enough
      if (momentumValue > pullToRefreshOptions.refreshThreshold || 80) {
        result.refresh();
      }
    } else {
      setMomentum(0);
      setIsMomentumActive(false);
    }
  }, [momentumThreshold, momentumFactor, maxMomentum, pullToRefreshOptions.refreshThreshold, result.refresh]);

  return {
    ...result,
    momentum,
    isMomentumActive
  };
}

// Hook for pull to refresh with custom animation
export interface PullToRefreshAnimationOptions extends PullToRefreshOptions {
  animationType?: 'spring' | 'ease' | 'bounce' | 'elastic';
  animationDuration?: number;
  animationDelay?: number;
}

export function usePullToRefreshAnimation(options: PullToRefreshAnimationOptions = {}): PullToRefreshResult {
  const {
    animationType = 'spring',
    animationDuration = 300,
    animationDelay = 0,
    ...pullToRefreshOptions
  } = options;

  const result = usePullToRefresh(pullToRefreshOptions);
  const [animationProgress, setAnimationProgress] = useState(0);

  // Animation easing functions
  const easingFunctions = {
    spring: (t: number) => 1 - Math.pow(1 - t, 3),
    ease: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    bounce: (t: number) => {
      if (t < 1 / 2.75) {
        return 7.5625 * t * t;
      } else if (t < 2 / 2.75) {
        return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
      } else if (t < 2.5 / 2.75) {
        return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
      } else {
        return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
      }
    },
    elastic: (t: number) => {
      if (t === 0 || t === 1) return t;
      return Math.pow(2, -10 * t) * Math.sin((t - 0.1) * (2 * Math.PI) / 0.4) + 1;
    }
  };

  // Animate with custom easing
  const animateWithEasing = useCallback((targetDistance: number) => {
    const startDistance = result.pullDistance;
    const startTime = Date.now();
    const duration = animationDuration;
    const delay = animationDelay;
    
    const animate = () => {
      const elapsed = Date.now() - startTime - delay;
      const progress = Math.min(elapsed / duration, 1);
      
      const easingFunction = easingFunctions[animationType];
      const easedProgress = easingFunction(progress);
      const newDistance = startDistance + (targetDistance - startDistance) * easedProgress;
      
      setAnimationProgress(easedProgress);
      result.setPullDistance?.(newDistance);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    if (delay > 0) {
      setTimeout(animate, delay);
    } else {
      animate();
    }
  }, [result.pullDistance, animationDuration, animationDelay, animationType, easingFunctions]);

  return {
    ...result,
    animationProgress
  };
}
