'use client';

import { useState, useEffect, useRef, useCallback, RefObject } from 'react';

export interface LazyLoadingOptions {
  root?: Element | null;
  rootMargin?: string;
  threshold?: number | number[];
  triggerOnce?: boolean;
  skip?: boolean;
}

export interface LazyLoadingResult {
  isVisible: boolean;
  isLoaded: boolean;
  ref: RefObject<HTMLElement>;
  load: () => void;
}

// Hook for lazy loading with Intersection Observer
export function useLazyLoading(options: LazyLoadingOptions = {}): LazyLoadingResult {
  const {
    root = null,
    rootMargin = '50px',
    threshold = 0.1,
    triggerOnce = true,
    skip = false
  } = options;

  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const load = useCallback(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (skip || !ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.disconnect();
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      {
        root,
        rootMargin,
        threshold
      }
    );

    observer.observe(ref.current);

    return () => {
      observer.disconnect();
    };
  }, [root, rootMargin, threshold, triggerOnce, skip]);

  return {
    isVisible,
    isLoaded,
    ref,
    load
  };
}

// Hook for lazy loading images
export interface LazyImageOptions extends LazyLoadingOptions {
  placeholder?: string;
  error?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export interface LazyImageResult {
  src: string;
  isLoaded: boolean;
  isError: boolean;
  ref: RefObject<HTMLImageElement>;
  load: () => void;
}

export function useLazyImage(
  src: string,
  options: LazyImageOptions = {}
): LazyImageResult {
  const {
    placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PC9zdmc+',
    error = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZWY0NDQ0Ii8+PC9zdmc+',
    onLoad,
    onError,
    ...lazyOptions
  } = options;

  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(placeholder);
  const ref = useRef<HTMLImageElement>(null);

  const { isVisible, ref: lazyRef } = useLazyLoading(lazyOptions);

  // Combine refs
  useEffect(() => {
    if (ref.current && lazyRef.current) {
      ref.current = lazyRef.current;
    }
  }, [lazyRef]);

  const load = useCallback(() => {
    if (isLoaded || isError) return;

    const img = new Image();
    img.onload = () => {
      setCurrentSrc(src);
      setIsLoaded(true);
      onLoad?.();
    };
    img.onerror = () => {
      setCurrentSrc(error);
      setIsError(true);
      onError?.();
    };
    img.src = src;
  }, [src, isLoaded, isError, onLoad, onError, error]);

  useEffect(() => {
    if (isVisible && !isLoaded && !isError) {
      load();
    }
  }, [isVisible, isLoaded, isError, load]);

  return {
    src: currentSrc,
    isLoaded,
    isError,
    ref,
    load
  };
}

// Hook for lazy loading components
export interface LazyComponentOptions extends LazyLoadingOptions {
  fallback?: React.ReactNode;
  error?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
}

export interface LazyComponentResult {
  isVisible: boolean;
  isLoaded: boolean;
  isError: boolean;
  ref: RefObject<HTMLElement>;
  load: () => void;
  retry: () => void;
}

export function useLazyComponent(
  loadComponent: () => Promise<React.ComponentType<any>>,
  options: LazyComponentOptions = {}
): LazyComponentResult {
  const {
    fallback = null,
    error = null,
    onLoad,
    onError,
    ...lazyOptions
  } = options;

  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const ref = useRef<HTMLElement>(null);

  const { isVisible, ref: lazyRef } = useLazyLoading(lazyOptions);

  // Combine refs
  useEffect(() => {
    if (ref.current && lazyRef.current) {
      ref.current = lazyRef.current;
    }
  }, [lazyRef]);

  const load = useCallback(async () => {
    if (isLoaded || isError) return;

    try {
      const LoadedComponent = await loadComponent();
      setComponent(LoadedComponent);
      setIsLoaded(true);
      onLoad?.();
    } catch (err) {
      setIsError(true);
      onError?.();
    }
  }, [loadComponent, isLoaded, isError, onLoad, onError]);

  const retry = useCallback(() => {
    setIsError(false);
    setIsLoaded(false);
    setComponent(null);
    load();
  }, [load]);

  useEffect(() => {
    if (isVisible && !isLoaded && !isError) {
      load();
    }
  }, [isVisible, isLoaded, isError, load]);

  return {
    isVisible,
    isLoaded,
    isError,
    ref,
    load,
    retry
  };
}

// Hook for lazy loading data
export interface LazyDataOptions extends LazyLoadingOptions {
  onLoad?: (data: any) => void;
  onError?: (error: Error) => void;
}

export interface LazyDataResult<T> {
  data: T | null;
  isLoaded: boolean;
  isError: boolean;
  isLoading: boolean;
  ref: RefObject<HTMLElement>;
  load: () => void;
  retry: () => void;
}

export function useLazyData<T>(
  loadData: () => Promise<T>,
  options: LazyDataOptions = {}
): LazyDataResult<T> {
  const {
    onLoad,
    onError,
    ...lazyOptions
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const { isVisible, ref: lazyRef } = useLazyLoading(lazyOptions);

  // Combine refs
  useEffect(() => {
    if (ref.current && lazyRef.current) {
      ref.current = lazyRef.current;
    }
  }, [lazyRef]);

  const load = useCallback(async () => {
    if (isLoaded || isError || isLoading) return;

    setIsLoading(true);
    try {
      const result = await loadData();
      setData(result);
      setIsLoaded(true);
      onLoad?.(result);
    } catch (err) {
      setIsError(true);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [loadData, isLoaded, isError, isLoading, onLoad, onError]);

  const retry = useCallback(() => {
    setIsError(false);
    setIsLoaded(false);
    setData(null);
    load();
  }, [load]);

  useEffect(() => {
    if (isVisible && !isLoaded && !isError && !isLoading) {
      load();
    }
  }, [isVisible, isLoaded, isError, isLoading, load]);

  return {
    data,
    isLoaded,
    isError,
    isLoading,
    ref,
    load,
    retry
  };
}

// Hook for lazy loading with delay
export interface LazyDelayOptions extends LazyLoadingOptions {
  delay?: number;
  onLoad?: () => void;
  onError?: () => void;
}

export interface LazyDelayResult {
  isVisible: boolean;
  isLoaded: boolean;
  isDelayed: boolean;
  ref: RefObject<HTMLElement>;
  load: () => void;
}

export function useLazyDelay(
  options: LazyDelayOptions = {}
): LazyDelayResult {
  const {
    delay = 1000,
    onLoad,
    onError,
    ...lazyOptions
  } = options;

  const [isLoaded, setIsLoaded] = useState(false);
  const [isDelayed, setIsDelayed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const { isVisible, ref: lazyRef } = useLazyLoading(lazyOptions);

  // Combine refs
  useEffect(() => {
    if (ref.current && lazyRef.current) {
      ref.current = lazyRef.current;
    }
  }, [lazyRef]);

  const load = useCallback(() => {
    if (isLoaded) return;

    setIsDelayed(true);
    timeoutRef.current = setTimeout(() => {
      setIsLoaded(true);
      onLoad?.();
    }, delay);
  }, [isLoaded, delay, onLoad]);

  useEffect(() => {
    if (isVisible && !isLoaded) {
      load();
    }
  }, [isVisible, isLoaded, load]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    isVisible,
    isLoaded,
    isDelayed,
    ref,
    load
  };
}

// Hook for lazy loading with retry
export interface LazyRetryOptions extends LazyLoadingOptions {
  maxRetries?: number;
  retryDelay?: number;
  onLoad?: () => void;
  onError?: (error: Error, retryCount: number) => void;
  onRetry?: (retryCount: number) => void;
}

export interface LazyRetryResult {
  isVisible: boolean;
  isLoaded: boolean;
  isError: boolean;
  retryCount: number;
  ref: RefObject<HTMLElement>;
  load: () => void;
  retry: () => void;
}

export function useLazyRetry(
  loadFn: () => Promise<void>,
  options: LazyRetryOptions = {}
): LazyRetryResult {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    onLoad,
    onError,
    onRetry,
    ...lazyOptions
  } = options;

  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const { isVisible, ref: lazyRef } = useLazyLoading(lazyOptions);

  // Combine refs
  useEffect(() => {
    if (ref.current && lazyRef.current) {
      ref.current = lazyRef.current;
    }
  }, [lazyRef]);

  const load = useCallback(async () => {
    if (isLoaded) return;

    try {
      await loadFn();
      setIsLoaded(true);
      setIsError(false);
      setRetryCount(0);
      onLoad?.();
    } catch (err) {
      if (retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
        onRetry?.(retryCount + 1);
        
        timeoutRef.current = setTimeout(() => {
          load();
        }, retryDelay);
      } else {
        setIsError(true);
        onError?.(err as Error, retryCount);
      }
    }
  }, [loadFn, isLoaded, retryCount, maxRetries, retryDelay, onLoad, onError, onRetry]);

  const retry = useCallback(() => {
    setIsError(false);
    setIsLoaded(false);
    setRetryCount(0);
    load();
  }, [load]);

  useEffect(() => {
    if (isVisible && !isLoaded && !isError) {
      load();
    }
  }, [isVisible, isLoaded, isError, load]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    isVisible,
    isLoaded,
    isError,
    retryCount,
    ref,
    load,
    retry
  };
}
