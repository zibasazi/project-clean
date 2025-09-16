'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export interface InfiniteScrollOptions {
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
  onLoadMore?: () => Promise<void>;
  onError?: (error: Error) => void;
  hasMore?: boolean;
  isLoading?: boolean;
  direction?: 'up' | 'down';
  reverse?: boolean;
}

export interface InfiniteScrollResult {
  containerRef: React.RefObject<HTMLElement>;
  triggerRef: React.RefObject<HTMLElement>;
  isLoading: boolean;
  hasMore: boolean;
  error: Error | null;
  loadMore: () => Promise<void>;
  reset: () => void;
  retry: () => void;
}

// Hook for infinite scroll
export function useInfiniteScroll(options: InfiniteScrollOptions = {}): InfiniteScrollResult {
  const {
    threshold = 0.1,
    rootMargin = '100px',
    enabled = true,
    onLoadMore,
    onError,
    hasMore = true,
    isLoading: externalIsLoading = false,
    direction = 'down',
    reverse = false
  } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const containerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadMore = useCallback(async () => {
    if (isLoading || externalIsLoading || !hasMore || !onLoadMore) return;

    setIsLoading(true);
    setError(null);

    try {
      await onLoadMore();
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, externalIsLoading, hasMore, onLoadMore, onError]);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  const retry = useCallback(() => {
    setError(null);
    loadMore();
  }, [loadMore]);

  // Set up intersection observer
  useEffect(() => {
    if (!enabled || !triggerRef.current || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading && !externalIsLoading) {
          loadMore();
        }
      },
      {
        threshold,
        rootMargin,
        root: containerRef.current
      }
    );

    observer.observe(triggerRef.current);
    observerRef.current = observer;

    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [enabled, threshold, rootMargin, hasMore, isLoading, externalIsLoading, onLoadMore, loadMore]);

  return {
    containerRef,
    triggerRef,
    isLoading: isLoading || externalIsLoading,
    hasMore,
    error,
    loadMore,
    reset,
    retry
  };
}

// Hook for infinite scroll with pagination
export interface InfiniteScrollPaginationOptions {
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
  onLoadMore?: (page: number) => Promise<any[]>;
  onError?: (error: Error) => void;
  initialPage?: number;
  pageSize?: number;
  direction?: 'up' | 'down';
  reverse?: boolean;
}

export interface InfiniteScrollPaginationResult<T> {
  items: T[];
  containerRef: React.RefObject<HTMLElement>;
  triggerRef: React.RefObject<HTMLElement>;
  isLoading: boolean;
  hasMore: boolean;
  error: Error | null;
  page: number;
  totalPages: number;
  loadMore: () => Promise<void>;
  reset: () => void;
  retry: () => void;
  goToPage: (page: number) => void;
}

export function useInfiniteScrollPagination<T>(
  options: InfiniteScrollPaginationOptions = {}
): InfiniteScrollPaginationResult<T> {
  const {
    threshold = 0.1,
    rootMargin = '100px',
    enabled = true,
    onLoadMore,
    onError,
    initialPage = 1,
    pageSize = 20,
    direction = 'down',
    reverse = false
  } = options;

  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const containerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !onLoadMore) return;

    setIsLoading(true);
    setError(null);

    try {
      const newItems = await onLoadMore(page);
      
      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setItems(prev => {
          if (reverse) {
            return [...newItems, ...prev];
          } else {
            return [...prev, ...newItems];
          }
        });
        setPage(prev => prev + 1);
        setTotalPages(prev => Math.max(prev, page + 1));
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, onLoadMore, page, reverse, onError]);

  const reset = useCallback(() => {
    setItems([]);
    setIsLoading(false);
    setError(null);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
  }, [initialPage]);

  const retry = useCallback(() => {
    setError(null);
    loadMore();
  }, [loadMore]);

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
    setHasMore(true);
    setItems([]);
  }, []);

  // Set up intersection observer
  useEffect(() => {
    if (!enabled || !triggerRef.current || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      {
        threshold,
        rootMargin,
        root: containerRef.current
      }
    );

    observer.observe(triggerRef.current);
    observerRef.current = observer;

    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [enabled, threshold, rootMargin, hasMore, isLoading, onLoadMore, loadMore]);

  return {
    items,
    containerRef,
    triggerRef,
    isLoading,
    hasMore,
    error,
    page,
    totalPages,
    loadMore,
    reset,
    retry,
    goToPage
  };
}

// Hook for infinite scroll with search
export interface InfiniteScrollSearchOptions {
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
  onSearch?: (query: string, page: number) => Promise<any[]>;
  onError?: (error: Error) => void;
  initialPage?: number;
  pageSize?: number;
  debounceMs?: number;
  minQueryLength?: number;
}

export interface InfiniteScrollSearchResult<T> {
  items: T[];
  containerRef: React.RefObject<HTMLElement>;
  triggerRef: React.RefObject<HTMLElement>;
  isLoading: boolean;
  hasMore: boolean;
  error: Error | null;
  page: number;
  totalPages: number;
  query: string;
  setQuery: (query: string) => void;
  search: (query: string) => void;
  loadMore: () => Promise<void>;
  reset: () => void;
  retry: () => void;
}

export function useInfiniteScrollSearch<T>(
  options: InfiniteScrollSearchOptions = {}
): InfiniteScrollSearchResult<T> {
  const {
    threshold = 0.1,
    rootMargin = '100px',
    enabled = true,
    onSearch,
    onError,
    initialPage = 1,
    pageSize = 20,
    debounceMs = 300,
    minQueryLength = 1
  } = options;

  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < minQueryLength || !onSearch) return;

    setQuery(searchQuery);
    setItems([]);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
    setError(null);

    setIsLoading(true);
    try {
      const newItems = await onSearch(searchQuery, initialPage);
      
      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setItems(newItems);
        setPage(initialPage + 1);
        setTotalPages(initialPage + 1);
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [onSearch, initialPage, minQueryLength, onError]);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !onSearch || !query) return;

    setIsLoading(true);
    setError(null);

    try {
      const newItems = await onSearch(query, page);
      
      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setItems(prev => [...prev, ...newItems]);
        setPage(prev => prev + 1);
        setTotalPages(prev => Math.max(prev, page + 1));
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, onSearch, query, page, onError]);

  const reset = useCallback(() => {
    setItems([]);
    setIsLoading(false);
    setError(null);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
    setQuery('');
  }, [initialPage]);

  const retry = useCallback(() => {
    setError(null);
    if (query) {
      search(query);
    } else {
      loadMore();
    }
  }, [query, search, loadMore]);

  // Debounced search
  const debouncedSearch = useCallback((searchQuery: string) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    debounceTimeoutRef.current = setTimeout(() => {
      search(searchQuery);
    }, debounceMs);
  }, [search, debounceMs]);

  // Set up intersection observer
  useEffect(() => {
    if (!enabled || !triggerRef.current || !onSearch || !query) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      {
        threshold,
        rootMargin,
        root: containerRef.current
      }
    );

    observer.observe(triggerRef.current);
    observerRef.current = observer;

    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [enabled, threshold, rootMargin, hasMore, isLoading, onSearch, query, loadMore]);

  // Cleanup debounce timeout
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return {
    items,
    containerRef,
    triggerRef,
    isLoading,
    hasMore,
    error,
    page,
    totalPages,
    query,
    setQuery: debouncedSearch,
    search,
    loadMore,
    reset,
    retry
  };
}

// Hook for infinite scroll with filters
export interface InfiniteScrollFiltersOptions {
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
  onLoadMore?: (page: number, filters: Record<string, any>) => Promise<any[]>;
  onError?: (error: Error) => void;
  initialPage?: number;
  pageSize?: number;
  initialFilters?: Record<string, any>;
}

export interface InfiniteScrollFiltersResult<T> {
  items: T[];
  containerRef: React.RefObject<HTMLElement>;
  triggerRef: React.RefObject<HTMLElement>;
  isLoading: boolean;
  hasMore: boolean;
  error: Error | null;
  page: number;
  totalPages: number;
  filters: Record<string, any>;
  setFilters: (filters: Record<string, any>) => void;
  updateFilter: (key: string, value: any) => void;
  removeFilter: (key: string) => void;
  clearFilters: () => void;
  loadMore: () => Promise<void>;
  reset: () => void;
  retry: () => void;
}

export function useInfiniteScrollFilters<T>(
  options: InfiniteScrollFiltersOptions = {}
): InfiniteScrollFiltersResult<T> {
  const {
    threshold = 0.1,
    rootMargin = '100px',
    enabled = true,
    onLoadMore,
    onError,
    initialPage = 1,
    pageSize = 20,
    initialFilters = {}
  } = options;

  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState<Record<string, any>>(initialFilters);
  const containerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !onLoadMore) return;

    setIsLoading(true);
    setError(null);

    try {
      const newItems = await onLoadMore(page, filters);
      
      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setItems(prev => [...prev, ...newItems]);
        setPage(prev => prev + 1);
        setTotalPages(prev => Math.max(prev, page + 1));
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, onLoadMore, page, filters, onError]);

  const updateFilter = useCallback((key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setItems([]);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
    setError(null);
  }, [initialPage]);

  const removeFilter = useCallback((key: string) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
    setItems([]);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
    setError(null);
  }, [initialPage]);

  const clearFilters = useCallback(() => {
    setFilters({});
    setItems([]);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
    setError(null);
  }, [initialPage]);

  const reset = useCallback(() => {
    setItems([]);
    setIsLoading(false);
    setError(null);
    setPage(initialPage);
    setHasMore(true);
    setTotalPages(0);
    setFilters(initialFilters);
  }, [initialPage, initialFilters]);

  const retry = useCallback(() => {
    setError(null);
    loadMore();
  }, [loadMore]);

  // Set up intersection observer
  useEffect(() => {
    if (!enabled || !triggerRef.current || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      {
        threshold,
        rootMargin,
        root: containerRef.current
      }
    );

    observer.observe(triggerRef.current);
    observerRef.current = observer;

    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [enabled, threshold, rootMargin, hasMore, isLoading, onLoadMore, loadMore]);

  return {
    items,
    containerRef,
    triggerRef,
    isLoading,
    hasMore,
    error,
    page,
    totalPages,
    filters,
    setFilters: updateFilter,
    updateFilter,
    removeFilter,
    clearFilters,
    loadMore,
    reset,
    retry
  };
}
