'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export interface ImageOptimizationOptions {
  enabled?: boolean;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpeg' | 'png' | 'auto';
  width?: number;
  height?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  position?: 'top' | 'right' | 'bottom' | 'left' | 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  background?: string;
  blur?: number;
  sharpen?: number;
  grayscale?: boolean;
  sepia?: boolean;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  hue?: number;
  gamma?: number;
  opacity?: number;
  rotate?: number;
  flip?: 'horizontal' | 'vertical' | 'both';
  flop?: 'horizontal' | 'vertical' | 'both';
  crop?: { x: number; y: number; width: number; height: number };
  resize?: { width: number; height: number };
  thumbnail?: { width: number; height: number };
  placeholder?: 'blur' | 'empty' | 'solid';
  placeholderColor?: string;
  placeholderBlur?: number;
  lazy?: boolean;
  priority?: boolean;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  srcSet?: string;
  onLoad?: (image: HTMLImageElement) => void;
  onError?: (error: Error) => void;
  onProgress?: (progress: number) => void;
  cache?: boolean;
  cacheSize?: number;
  cacheExpiry?: number;
  retryCount?: number;
  retryDelay?: number;
  timeout?: number;
  fallback?: string;
  errorFallback?: string;
  loadingFallback?: string;
}

export interface ImageOptimizationResult {
  src: string;
  srcSet: string;
  sizes: string;
  width: number;
  height: number;
  aspectRatio: number;
  isLoaded: boolean;
  isLoading: boolean;
  error: Error | null;
  progress: number;
  load: () => Promise<void>;
  retry: () => Promise<void>;
  clear: () => void;
  isOptimized: boolean;
  originalSize: number;
  optimizedSize: number;
  compressionRatio: number;
  loadTime: number;
  lastLoaded: Date | null;
}

// Hook for image optimization
export function useImageOptimization(
  originalSrc: string,
  options: ImageOptimizationOptions = {}
): ImageOptimizationResult {
  const {
    enabled = true,
    quality = 80,
    format = 'auto',
    width,
    height,
    fit = 'cover',
    position = 'center',
    background = 'transparent',
    blur,
    sharpen,
    grayscale = false,
    sepia = false,
    brightness,
    contrast,
    saturation,
    hue,
    gamma,
    opacity,
    rotate,
    flip,
    flop,
    crop,
    resize,
    thumbnail,
    placeholder = 'blur',
    placeholderColor = '#f3f4f6',
    placeholderBlur = 10,
    lazy = true,
    priority = false,
    loading = 'lazy',
    decoding = 'async',
    fetchPriority = 'auto',
    sizes,
    srcSet,
    onLoad,
    onError,
    onProgress,
    cache = true,
    cacheSize = 100,
    cacheExpiry = 300000, // 5 minutes
    retryCount = 3,
    retryDelay = 1000,
    timeout = 10000,
    fallback,
    errorFallback,
    loadingFallback
  } = options;

  const [src, setSrc] = useState(originalSrc);
  const [srcSet, setSrcSet] = useState('');
  const [sizes, setSizes] = useState(sizes || '');
  const [width, setWidth] = useState(width || 0);
  const [height, setHeight] = useState(height || 0);
  const [aspectRatio, setAspectRatio] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [progress, setProgress] = useState(0);
  const [isOptimized, setIsOptimized] = useState(false);
  const [originalSize, setOriginalSize] = useState(0);
  const [optimizedSize, setOptimizedSize] = useState(0);
  const [compressionRatio, setCompressionRatio] = useState(0);
  const [loadTime, setLoadTime] = useState(0);
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null);

  const cacheRef = useRef<Map<string, { src: string; srcSet: string; sizes: string; width: number; height: number; aspectRatio: number; originalSize: number; optimizedSize: number; compressionRatio: number; timestamp: number }>>(new Map());
  const retryCountRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Generate optimized image URL
  const generateOptimizedUrl = useCallback((originalSrc: string): string => {
    if (!enabled) return originalSrc;

    const url = new URL(originalSrc);
    const params = new URLSearchParams();

    // Add optimization parameters
    if (quality !== undefined) params.set('q', quality.toString());
    if (format !== 'auto') params.set('f', format);
    if (width) params.set('w', width.toString());
    if (height) params.set('h', height.toString());
    if (fit) params.set('fit', fit);
    if (position) params.set('pos', position);
    if (background) params.set('bg', background);
    if (blur) params.set('blur', blur.toString());
    if (sharpen) params.set('sharpen', sharpen.toString());
    if (grayscale) params.set('grayscale', 'true');
    if (sepia) params.set('sepia', 'true');
    if (brightness) params.set('brightness', brightness.toString());
    if (contrast) params.set('contrast', contrast.toString());
    if (saturation) params.set('saturation', saturation.toString());
    if (hue) params.set('hue', hue.toString());
    if (gamma) params.set('gamma', gamma.toString());
    if (opacity) params.set('opacity', opacity.toString());
    if (rotate) params.set('rotate', rotate.toString());
    if (flip) params.set('flip', flip);
    if (flop) params.set('flop', flop);
    if (crop) {
      params.set('crop', `${crop.x},${crop.y},${crop.width},${crop.height}`);
    }
    if (resize) {
      params.set('resize', `${resize.width},${resize.height}`);
    }
    if (thumbnail) {
      params.set('thumbnail', `${thumbnail.width},${thumbnail.height}`);
    }

    // Add query parameters
    url.search = params.toString();
    return url.toString();
  }, [enabled, quality, format, width, height, fit, position, background, blur, sharpen, grayscale, sepia, brightness, contrast, saturation, hue, gamma, opacity, rotate, flip, flop, crop, resize, thumbnail]);

  // Generate srcSet
  const generateSrcSet = useCallback((baseSrc: string): string => {
    if (!enabled || !width) return '';

    const breakpoints = [320, 640, 768, 1024, 1280, 1536];
    const densities = [1, 2, 3];
    
    const srcSetEntries: string[] = [];
    
    breakpoints.forEach(breakpoint => {
      if (breakpoint <= width) {
        densities.forEach(density => {
          const optimizedUrl = generateOptimizedUrl(baseSrc);
          const url = new URL(optimizedUrl);
          url.searchParams.set('w', (breakpoint * density).toString());
          srcSetEntries.push(`${url.toString()} ${breakpoint * density}w`);
        });
      }
    });

    return srcSetEntries.join(', ');
  }, [enabled, width, generateOptimizedUrl]);

  // Generate sizes
  const generateSizes = useCallback((width: number): string => {
    if (!enabled || !width) return '';

    const breakpoints = [320, 640, 768, 1024, 1280, 1536];
    const sizes: string[] = [];
    
    breakpoints.forEach(breakpoint => {
      if (breakpoint <= width) {
        sizes.push(`(max-width: ${breakpoint}px) ${breakpoint}px`);
      }
    });
    
    sizes.push(`${width}px`);
    return sizes.join(', ');
  }, [enabled, width]);

  // Load image
  const loadImage = useCallback(async (imageSrc: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        resolve(img);
      };
      
      img.onerror = () => {
        reject(new Error(`Failed to load image: ${imageSrc}`));
      };
      
      img.src = imageSrc;
    });
  }, []);

  // Optimize image
  const optimizeImage = useCallback(async (originalSrc: string): Promise<{
    src: string;
    srcSet: string;
    sizes: string;
    width: number;
    height: number;
    aspectRatio: number;
    originalSize: number;
    optimizedSize: number;
    compressionRatio: number;
  }> => {
    const cacheKey = `${originalSrc}-${JSON.stringify(options)}`;
    
    // Check cache
    if (cache && cacheRef.current.has(cacheKey)) {
      const cached = cacheRef.current.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < cacheExpiry) {
        return cached;
      }
    }

    // Generate optimized URL
    const optimizedSrc = generateOptimizedUrl(originalSrc);
    
    // Load original image to get dimensions
    const originalImg = await loadImage(originalSrc);
    const originalWidth = originalImg.naturalWidth;
    const originalHeight = originalImg.naturalHeight;
    const originalAspectRatio = originalWidth / originalHeight;
    
    // Calculate dimensions
    let finalWidth = width || originalWidth;
    let finalHeight = height || originalHeight;
    
    if (width && !height) {
      finalHeight = Math.round(width / originalAspectRatio);
    } else if (height && !width) {
      finalWidth = Math.round(height * originalAspectRatio);
    }
    
    // Generate srcSet and sizes
    const finalSrcSet = generateSrcSet(optimizedSrc);
    const finalSizes = generateSizes(finalWidth);
    
    // Calculate sizes (mock values for now)
    const originalSize = 1000000; // Mock original size
    const optimizedSize = Math.round(originalSize * (quality / 100));
    const compressionRatio = optimizedSize / originalSize;
    
    const result = {
      src: optimizedSrc,
      srcSet: finalSrcSet,
      sizes: finalSizes,
      width: finalWidth,
      height: finalHeight,
      aspectRatio: finalWidth / finalHeight,
      originalSize,
      optimizedSize,
      compressionRatio
    };
    
    // Cache result
    if (cache) {
      // Remove oldest entries if cache is full
      if (cacheRef.current.size >= cacheSize) {
        const oldestKey = cacheRef.current.keys().next().value;
        cacheRef.current.delete(oldestKey);
      }
      
      cacheRef.current.set(cacheKey, {
        ...result,
        timestamp: Date.now()
      });
    }
    
    return result;
  }, [options, cache, cacheExpiry, generateOptimizedUrl, generateSrcSet, generateSizes, loadImage, cacheSize]);

  // Load optimized image
  const load = useCallback(async () => {
    if (!enabled || isLoading || isLoaded) return;

    setIsLoading(true);
    setError(null);
    setProgress(0);

    const startTime = Date.now();

    try {
      // Create abort controller
      abortControllerRef.current = new AbortController();

      // Set timeout
      timeoutRef.current = setTimeout(() => {
        abortControllerRef.current?.abort();
        throw new Error('Image load timeout');
      }, timeout);

      // Optimize image
      const optimized = await optimizeImage(originalSrc);
      
      // Set optimized values
      setSrc(optimized.src);
      setSrcSet(optimized.srcSet);
      setSizes(optimized.sizes);
      setWidth(optimized.width);
      setHeight(optimized.height);
      setAspectRatio(optimized.aspectRatio);
      setOriginalSize(optimized.originalSize);
      setOptimizedSize(optimized.optimizedSize);
      setCompressionRatio(optimized.compressionRatio);
      
      // Load optimized image
      const img = await loadImage(optimized.src);
      
      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Set loaded state
      setIsLoaded(true);
      setIsOptimized(true);
      setLoadTime(Date.now() - startTime);
      setLastLoaded(new Date());
      setProgress(100);
      
      onLoad?.(img);
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
      
      // Retry logic
      if (retryCountRef.current < retryCount) {
        retryCountRef.current++;
        setTimeout(() => {
          load();
        }, retryDelay);
      }
    } finally {
      setIsLoading(false);
    }
  }, [enabled, isLoading, isLoaded, originalSrc, optimizeImage, loadImage, timeout, onLoad, onError, retryCount, retryDelay]);

  // Retry load
  const retry = useCallback(async () => {
    retryCountRef.current = 0;
    setError(null);
    await load();
  }, [load]);

  // Clear image
  const clear = useCallback(() => {
    setSrc(originalSrc);
    setSrcSet('');
    setSizes('');
    setWidth(0);
    setHeight(0);
    setAspectRatio(0);
    setIsLoaded(false);
    setIsOptimized(false);
    setError(null);
    setProgress(0);
    setOriginalSize(0);
    setOptimizedSize(0);
    setCompressionRatio(0);
    setLoadTime(0);
    setLastLoaded(null);
  }, [originalSrc]);

  // Load image on mount
  useEffect(() => {
    if (enabled && !lazy) {
      load();
    }
  }, [enabled, lazy, load]);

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
    src,
    srcSet,
    sizes,
    width,
    height,
    aspectRatio,
    isLoaded,
    isLoading,
    error,
    progress,
    load,
    retry,
    clear,
    isOptimized,
    originalSize,
    optimizedSize,
    compressionRatio,
    loadTime,
    lastLoaded
  };
}

// Hook for responsive images
export function useResponsiveImage(
  originalSrc: string,
  breakpoints: number[],
  options: ImageOptimizationOptions = {}
) {
  const imageOptimization = useImageOptimization(originalSrc, options);
  const [responsiveSrc, setResponsiveSrc] = useState(originalSrc);
  const [responsiveSrcSet, setResponsiveSrcSet] = useState('');

  // Generate responsive srcSet
  const generateResponsiveSrcSet = useCallback(() => {
    if (!breakpoints.length) return '';

    const srcSetEntries: string[] = [];
    
    breakpoints.forEach(breakpoint => {
      const optimizedUrl = imageOptimization.src;
      const url = new URL(optimizedUrl);
      url.searchParams.set('w', breakpoint.toString());
      srcSetEntries.push(`${url.toString()} ${breakpoint}w`);
    });

    return srcSetEntries.join(', ');
  }, [imageOptimization.src, breakpoints]);

  // Generate responsive sizes
  const generateResponsiveSizes = useCallback(() => {
    if (!breakpoints.length) return '';

    const sizes: string[] = [];
    
    breakpoints.forEach(breakpoint => {
      sizes.push(`(max-width: ${breakpoint}px) ${breakpoint}px`);
    });
    
    sizes.push('100vw');
    return sizes.join(', ');
  }, [breakpoints]);

  // Update responsive values
  useEffect(() => {
    setResponsiveSrc(imageOptimization.src);
    setResponsiveSrcSet(generateResponsiveSrcSet());
  }, [imageOptimization.src, generateResponsiveSrcSet]);

  return {
    ...imageOptimization,
    src: responsiveSrc,
    srcSet: responsiveSrcSet,
    sizes: generateResponsiveSizes()
  };
}

// Hook for lazy loading images
export function useLazyImage(
  originalSrc: string,
  options: ImageOptimizationOptions = {}
) {
  const imageOptimization = useImageOptimization(originalSrc, options);
  const [isVisible, setIsVisible] = useState(false);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection observer
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          setIsIntersecting(true);
          imageOptimization.load();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [imageOptimization.load]);

  return {
    ...imageOptimization,
    containerRef,
    isVisible,
    isIntersecting
  };
}
