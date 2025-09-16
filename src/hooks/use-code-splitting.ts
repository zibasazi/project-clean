'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export interface CodeSplittingOptions {
  enabled?: boolean;
  preload?: boolean;
  preloadDelay?: number;
  cache?: boolean;
  cacheSize?: number;
  cacheExpiry?: number;
  retryCount?: number;
  retryDelay?: number;
  timeout?: number;
  onLoad?: (component: any) => void;
  onError?: (error: Error) => void;
  onRetry?: (retryCount: number) => void;
  fallback?: React.ComponentType<any>;
  loading?: React.ComponentType<any>;
  error?: React.ComponentType<any>;
}

export interface CodeSplittingResult {
  component: any;
  isLoading: boolean;
  error: Error | null;
  retryCount: number;
  load: () => Promise<void>;
  retry: () => Promise<void>;
  preload: () => Promise<void>;
  clear: () => void;
  isLoaded: boolean;
  isCached: boolean;
  loadTime: number;
  lastLoaded: Date | null;
}

// Hook for code splitting
export function useCodeSplitting(
  importFn: () => Promise<any>,
  options: CodeSplittingOptions = {}
): CodeSplittingResult {
  const {
    enabled = true,
    preload = false,
    preloadDelay = 0,
    cache = true,
    cacheSize = 50,
    cacheExpiry = 300000, // 5 minutes
    retryCount = 3,
    retryDelay = 1000,
    timeout = 10000,
    onLoad,
    onError,
    onRetry,
    fallback,
    loading,
    error
  } = options;

  const [component, setComponent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [loadTime, setLoadTime] = useState(0);
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null);

  const cacheRef = useRef<Map<string, { component: any; timestamp: number }>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Load component
  const load = useCallback(async () => {
    if (!enabled || isLoading || component) return;

    setIsLoading(true);
    setError(null);

    const startTime = Date.now();
    const cacheKey = importFn.toString();

    try {
      // Check cache
      if (cache && cacheRef.current.has(cacheKey)) {
        const cached = cacheRef.current.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < cacheExpiry) {
          setComponent(cached.component);
          setIsLoaded(true);
          setIsCached(true);
          setLoadTime(Date.now() - startTime);
          setLastLoaded(new Date());
          onLoad?.(cached.component);
          return;
        }
      }

      // Create abort controller
      abortControllerRef.current = new AbortController();

      // Set timeout
      timeoutRef.current = setTimeout(() => {
        abortControllerRef.current?.abort();
        throw new Error('Load timeout');
      }, timeout);

      // Import component
      const importedComponent = await importFn();
      
      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set component
      setComponent(importedComponent);
      setIsLoaded(true);
      setIsCached(false);
      setLoadTime(Date.now() - startTime);
      setLastLoaded(new Date());

      // Cache component
      if (cache) {
        // Remove oldest entries if cache is full
        if (cacheRef.current.size >= cacheSize) {
          const oldestKey = cacheRef.current.keys().next().value;
          cacheRef.current.delete(oldestKey);
        }
        
        cacheRef.current.set(cacheKey, {
          component: importedComponent,
          timestamp: Date.now()
        });
      }

      onLoad?.(importedComponent);
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
      
      // Retry logic
      if (retryCount < retryCount) {
        setRetryCount(prev => prev + 1);
        onRetry?.(retryCount + 1);
        
        setTimeout(() => {
          load();
        }, retryDelay);
      }
    } finally {
      setIsLoading(false);
    }
  }, [enabled, isLoading, component, cache, cacheKey, cacheExpiry, timeout, onLoad, onError, onRetry, retryCount, retryDelay]);

  // Retry load
  const retry = useCallback(async () => {
    setRetryCount(0);
    setError(null);
    await load();
  }, [load]);

  // Preload component
  const preload = useCallback(async () => {
    if (preload && !isLoaded && !isLoading) {
      if (preloadDelay > 0) {
        setTimeout(() => {
          load();
        }, preloadDelay);
      } else {
        load();
      }
    }
  }, [preload, isLoaded, isLoading, preloadDelay, load]);

  // Clear component
  const clear = useCallback(() => {
    setComponent(null);
    setIsLoaded(false);
    setIsCached(false);
    setError(null);
    setRetryCount(0);
    setLoadTime(0);
    setLastLoaded(null);
  }, []);

  // Preload on mount
  useEffect(() => {
    if (preload) {
      preload();
    }
  }, [preload]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    component,
    isLoading,
    error,
    retryCount,
    load,
    retry,
    preload,
    clear,
    isLoaded,
    isCached,
    loadTime,
    lastLoaded
  };
}

// Hook for route-based code splitting
export function useRouteCodeSplitting(
  route: string,
  importFn: () => Promise<any>,
  options: CodeSplittingOptions = {}
) {
  const codeSplitting = useCodeSplitting(importFn, options);

  // Load component when route changes
  useEffect(() => {
    if (route) {
      codeSplitting.load();
    }
  }, [route, codeSplitting.load]);

  return codeSplitting;
}

// Hook for conditional code splitting
export function useConditionalCodeSplitting(
  condition: boolean,
  importFn: () => Promise<any>,
  options: CodeSplittingOptions = {}
) {
  const codeSplitting = useCodeSplitting(importFn, options);

  // Load component when condition becomes true
  useEffect(() => {
    if (condition && !codeSplitting.isLoaded) {
      codeSplitting.load();
    }
  }, [condition, codeSplitting.isLoaded, codeSplitting.load]);

  return codeSplitting;
}

// Hook for lazy component loading
export function useLazyComponent(
  importFn: () => Promise<any>,
  options: CodeSplittingOptions = {}
) {
  const codeSplitting = useCodeSplitting(importFn, options);

  // Load component on demand
  const loadComponent = useCallback(() => {
    if (!codeSplitting.isLoaded && !codeSplitting.isLoading) {
      codeSplitting.load();
    }
  }, [codeSplitting.isLoaded, codeSplitting.isLoading, codeSplitting.load]);

  return {
    ...codeSplitting,
    loadComponent
  };
}

// Hook for preloading multiple components
export function usePreloadComponents(
  components: Array<{ name: string; importFn: () => Promise<any> }>,
  options: CodeSplittingOptions = {}
) {
  const [loadedComponents, setLoadedComponents] = useState<Map<string, any>>(new Map());
  const [loadingComponents, setLoadingComponents] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Map<string, Error>>(new Map());

  const preloadComponent = useCallback(async (name: string, importFn: () => Promise<any>) => {
    if (loadedComponents.has(name) || loadingComponents.has(name)) return;

    setLoadingComponents(prev => new Set(prev).add(name));
    setErrors(prev => {
      const newErrors = new Map(prev);
      newErrors.delete(name);
      return newErrors;
    });

    try {
      const component = await importFn();
      setLoadedComponents(prev => new Map(prev).set(name, component));
    } catch (error) {
      setErrors(prev => new Map(prev).set(name, error as Error));
    } finally {
      setLoadingComponents(prev => {
        const newSet = new Set(prev);
        newSet.delete(name);
        return newSet;
      });
    }
  }, [loadedComponents, loadingComponents]);

  const preloadAll = useCallback(async () => {
    const promises = components.map(({ name, importFn }) => 
      preloadComponent(name, importFn)
    );
    await Promise.all(promises);
  }, [components, preloadComponent]);

  const getComponent = useCallback((name: string) => {
    return loadedComponents.get(name);
  }, [loadedComponents]);

  const isComponentLoaded = useCallback((name: string) => {
    return loadedComponents.has(name);
  }, [loadedComponents]);

  const isComponentLoading = useCallback((name: string) => {
    return loadingComponents.has(name);
  }, [loadingComponents]);

  const getComponentError = useCallback((name: string) => {
    return errors.get(name);
  }, [errors]);

  // Preload all components on mount
  useEffect(() => {
    if (options.preload) {
      preloadAll();
    }
  }, [options.preload, preloadAll]);

  return {
    loadedComponents,
    loadingComponents,
    errors,
    preloadComponent,
    preloadAll,
    getComponent,
    isComponentLoaded,
    isComponentLoading,
    getComponentError
  };
}
