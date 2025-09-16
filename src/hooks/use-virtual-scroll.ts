'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export interface VirtualScrollOptions {
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
  scrollToIndex?: number;
  onScroll?: (scrollTop: number) => void;
  onVisibleRangeChange?: (start: number, end: number) => void;
}

export interface VirtualScrollResult<T> {
  items: T[];
  containerRef: React.RefObject<HTMLDivElement>;
  scrollTop: number;
  visibleRange: { start: number; end: number };
  totalHeight: number;
  scrollToIndex: (index: number) => void;
  scrollToTop: () => void;
  scrollToBottom: () => void;
  isScrolling: boolean;
}

export function useVirtualScroll<T>(
  allItems: T[],
  options: VirtualScrollOptions
): VirtualScrollResult<T> {
  const {
    itemHeight,
    containerHeight,
    overscan = 5,
    scrollToIndex: initialScrollToIndex,
    onScroll,
    onVisibleRangeChange
  } = options;

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // Calculate visible range
  const visibleRange = useMemo(() => {
    const start = Math.floor(scrollTop / itemHeight);
    const end = Math.min(
      start + Math.ceil(containerHeight / itemHeight) + overscan,
      allItems.length
    );
    return {
      start: Math.max(0, start - overscan),
      end
    };
  }, [scrollTop, itemHeight, containerHeight, overscan, allItems.length]);

  // Get visible items
  const items = useMemo(() => {
    return allItems.slice(visibleRange.start, visibleRange.end);
  }, [allItems, visibleRange.start, visibleRange.end]);

  // Calculate total height
  const totalHeight = allItems.length * itemHeight;

  // Handle scroll
  const handleScroll = useCallback((event: Event) => {
    const target = event.target as HTMLDivElement;
    const newScrollTop = target.scrollTop;
    
    setScrollTop(newScrollTop);
    onScroll?.(newScrollTop);
    onVisibleRangeChange?.(visibleRange.start, visibleRange.end);

    // Set scrolling state
    setIsScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, [onScroll, onVisibleRangeChange, visibleRange.start, visibleRange.end]);

  // Scroll to specific index
  const scrollToIndex = useCallback((index: number) => {
    if (!containerRef.current) return;
    
    const targetScrollTop = index * itemHeight;
    containerRef.current.scrollTop = targetScrollTop;
    setScrollTop(targetScrollTop);
  }, [itemHeight]);

  // Scroll to top
  const scrollToTop = useCallback(() => {
    scrollToIndex(0);
  }, [scrollToIndex]);

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    scrollToIndex(allItems.length - 1);
  }, [scrollToIndex, allItems.length]);

  // Set up scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Initial scroll to index
  useEffect(() => {
    if (initialScrollToIndex !== undefined) {
      scrollToIndex(initialScrollToIndex);
    }
  }, [initialScrollToIndex, scrollToIndex]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    items,
    containerRef,
    scrollTop,
    visibleRange,
    totalHeight,
    scrollToIndex,
    scrollToTop,
    scrollToBottom,
    isScrolling
  };
}

// Hook for dynamic height virtual scrolling
export interface DynamicVirtualScrollOptions {
  containerHeight: number;
  overscan?: number;
  estimatedItemHeight?: number;
  onScroll?: (scrollTop: number) => void;
  onVisibleRangeChange?: (start: number, end: number) => void;
}

export interface DynamicVirtualScrollResult<T> {
  items: T[];
  containerRef: React.RefObject<HTMLDivElement>;
  scrollTop: number;
  visibleRange: { start: number; end: number };
  totalHeight: number;
  scrollToIndex: (index: number) => void;
  scrollToTop: () => void;
  scrollToBottom: () => void;
  isScrolling: boolean;
  itemHeights: number[];
  setItemHeight: (index: number, height: number) => void;
}

export function useDynamicVirtualScroll<T>(
  allItems: T[],
  options: DynamicVirtualScrollOptions
): DynamicVirtualScrollResult<T> {
  const {
    containerHeight,
    overscan = 5,
    estimatedItemHeight = 50,
    onScroll,
    onVisibleRangeChange
  } = options;

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const [itemHeights, setItemHeights] = useState<number[]>(
    new Array(allItems.length).fill(estimatedItemHeight)
  );
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // Calculate cumulative heights
  const cumulativeHeights = useMemo(() => {
    const heights: number[] = [0];
    for (let i = 0; i < itemHeights.length; i++) {
      heights.push(heights[i] + itemHeights[i]);
    }
    return heights;
  }, [itemHeights]);

  // Calculate total height
  const totalHeight = cumulativeHeights[cumulativeHeights.length - 1];

  // Find visible range
  const visibleRange = useMemo(() => {
    const start = findStartIndex(scrollTop, cumulativeHeights);
    const end = findEndIndex(scrollTop + containerHeight, cumulativeHeights, start);
    
    return {
      start: Math.max(0, start - overscan),
      end: Math.min(end + overscan, allItems.length)
    };
  }, [scrollTop, containerHeight, cumulativeHeights, overscan, allItems.length]);

  // Get visible items
  const items = useMemo(() => {
    return allItems.slice(visibleRange.start, visibleRange.end);
  }, [allItems, visibleRange.start, visibleRange.end]);

  // Set item height
  const setItemHeight = useCallback((index: number, height: number) => {
    setItemHeights(prev => {
      const newHeights = [...prev];
      newHeights[index] = height;
      return newHeights;
    });
  }, []);

  // Handle scroll
  const handleScroll = useCallback((event: Event) => {
    const target = event.target as HTMLDivElement;
    const newScrollTop = target.scrollTop;
    
    setScrollTop(newScrollTop);
    onScroll?.(newScrollTop);
    onVisibleRangeChange?.(visibleRange.start, visibleRange.end);

    // Set scrolling state
    setIsScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, [onScroll, onVisibleRangeChange, visibleRange.start, visibleRange.end]);

  // Scroll to specific index
  const scrollToIndex = useCallback((index: number) => {
    if (!containerRef.current) return;
    
    const targetScrollTop = cumulativeHeights[index];
    containerRef.current.scrollTop = targetScrollTop;
    setScrollTop(targetScrollTop);
  }, [cumulativeHeights]);

  // Scroll to top
  const scrollToTop = useCallback(() => {
    scrollToIndex(0);
  }, [scrollToIndex]);

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    scrollToIndex(allItems.length - 1);
  }, [scrollToIndex, allItems.length]);

  // Set up scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    items,
    containerRef,
    scrollTop,
    visibleRange,
    totalHeight,
    scrollToIndex,
    scrollToTop,
    scrollToBottom,
    isScrolling,
    itemHeights,
    setItemHeight
  };
}

// Helper functions
function findStartIndex(scrollTop: number, cumulativeHeights: number[]): number {
  let start = 0;
  let end = cumulativeHeights.length - 1;
  
  while (start <= end) {
    const mid = Math.floor((start + end) / 2);
    if (cumulativeHeights[mid] <= scrollTop) {
      start = mid + 1;
    } else {
      end = mid - 1;
    }
  }
  
  return Math.max(0, start - 1);
}

function findEndIndex(scrollBottom: number, cumulativeHeights: number[], startIndex: number): number {
  let start = startIndex;
  let end = cumulativeHeights.length - 1;
  
  while (start <= end) {
    const mid = Math.floor((start + end) / 2);
    if (cumulativeHeights[mid] < scrollBottom) {
      start = mid + 1;
    } else {
      end = mid - 1;
    }
  }
  
  return Math.min(start, cumulativeHeights.length - 1);
}

// Hook for horizontal virtual scrolling
export interface HorizontalVirtualScrollOptions {
  itemWidth: number;
  containerWidth: number;
  overscan?: number;
  onScroll?: (scrollLeft: number) => void;
  onVisibleRangeChange?: (start: number, end: number) => void;
}

export interface HorizontalVirtualScrollResult<T> {
  items: T[];
  containerRef: React.RefObject<HTMLDivElement>;
  scrollLeft: number;
  visibleRange: { start: number; end: number };
  totalWidth: number;
  scrollToIndex: (index: number) => void;
  scrollToStart: () => void;
  scrollToEnd: () => void;
  isScrolling: boolean;
}

export function useHorizontalVirtualScroll<T>(
  allItems: T[],
  options: HorizontalVirtualScrollOptions
): HorizontalVirtualScrollResult<T> {
  const {
    itemWidth,
    containerWidth,
    overscan = 5,
    onScroll,
    onVisibleRangeChange
  } = options;

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // Calculate visible range
  const visibleRange = useMemo(() => {
    const start = Math.floor(scrollLeft / itemWidth);
    const end = Math.min(
      start + Math.ceil(containerWidth / itemWidth) + overscan,
      allItems.length
    );
    return {
      start: Math.max(0, start - overscan),
      end
    };
  }, [scrollLeft, itemWidth, containerWidth, overscan, allItems.length]);

  // Get visible items
  const items = useMemo(() => {
    return allItems.slice(visibleRange.start, visibleRange.end);
  }, [allItems, visibleRange.start, visibleRange.end]);

  // Calculate total width
  const totalWidth = allItems.length * itemWidth;

  // Handle scroll
  const handleScroll = useCallback((event: Event) => {
    const target = event.target as HTMLDivElement;
    const newScrollLeft = target.scrollLeft;
    
    setScrollLeft(newScrollLeft);
    onScroll?.(newScrollLeft);
    onVisibleRangeChange?.(visibleRange.start, visibleRange.end);

    // Set scrolling state
    setIsScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, [onScroll, onVisibleRangeChange, visibleRange.start, visibleRange.end]);

  // Scroll to specific index
  const scrollToIndex = useCallback((index: number) => {
    if (!containerRef.current) return;
    
    const targetScrollLeft = index * itemWidth;
    containerRef.current.scrollLeft = targetScrollLeft;
    setScrollLeft(targetScrollLeft);
  }, [itemWidth]);

  // Scroll to start
  const scrollToStart = useCallback(() => {
    scrollToIndex(0);
  }, [scrollToIndex]);

  // Scroll to end
  const scrollToEnd = useCallback(() => {
    scrollToIndex(allItems.length - 1);
  }, [scrollToIndex, allItems.length]);

  // Set up scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    items,
    containerRef,
    scrollLeft,
    visibleRange,
    totalWidth,
    scrollToIndex,
    scrollToStart,
    scrollToEnd,
    isScrolling
  };
}