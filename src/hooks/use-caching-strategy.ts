'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export type CacheType = 'memory' | 'localStorage' | 'sessionStorage' | 'indexedDB' | 'serviceWorker';

export interface CacheOptions {
  type?: CacheType;
  maxSize?: number;
  maxAge?: number;
  maxEntries?: number;
  strategy?: 'lru' | 'lfu' | 'fifo' | 'ttl';
  compression?: boolean;
  encryption?: boolean;
  encryptionKey?: string;
  version?: string;
  namespace?: string;
  onHit?: (key: string, value: any) => void;
  onMiss?: (key: string) => void;
  onEvict?: (key: string, value: any) => void;
  onError?: (error: Error) => void;
}

export interface CacheResult {
  get: (key: string) => any;
  set: (key: string, value: any, ttl?: number) => void;
  has: (key: string) => boolean;
  delete: (key: string) => boolean;
  clear: () => void;
  size: number;
  keys: string[];
  values: any[];
  entries: Array<[string, any]>;
  stats: {
    hits: number;
    misses: number;
    hitRate: number;
    evictions: number;
    size: number;
    maxSize: number;
  };
  reset: () => void;
  isEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
  setMaxSize: (maxSize: number) => void;
  setMaxAge: (maxAge: number) => void;
  setStrategy: (strategy: 'lru' | 'lfu' | 'fifo' | 'ttl') => void;
  setCompression: (compression: boolean) => void;
  setEncryption: (encryption: boolean) => void;
  setEncryptionKey: (encryptionKey: string) => void;
  setVersion: (version: string) => void;
  setNamespace: (namespace: string) => void;
  setOnHit: (onHit: (key: string, value: any) => void) => void;
  setOnMiss: (onMiss: (key: string) => void) => void;
  setOnEvict: (onEvict: (key: string, value: any) => void) => void;
  setOnError: (onError: (error: Error) => void) => void;
}

// Hook for caching strategy
export function useCachingStrategy(options: CacheOptions = {}): CacheResult {
  const {
    type = 'memory',
    maxSize = 100,
    maxAge = 300000, // 5 minutes
    maxEntries = 1000,
    strategy = 'lru',
    compression = false,
    encryption = false,
    encryptionKey = '',
    version = '1.0.0',
    namespace = 'default',
    onHit,
    onMiss,
    onEvict,
    onError
  } = options;

  const [isEnabled, setIsEnabled] = useState(true);
  const [stats, setStats] = useState({
    hits: 0,
    misses: 0,
    hitRate: 0,
    evictions: 0,
    size: 0,
    maxSize
  });

  const cacheRef = useRef<Map<string, { value: any; timestamp: number; accessCount: number; lastAccessed: number }>>(new Map());
  const storageRef = useRef<any>(null);
  const compressionRef = useRef<any>(null);
  const encryptionRef = useRef<any>(null);

  // Initialize storage
  useEffect(() => {
    switch (type) {
      case 'localStorage':
        storageRef.current = localStorage;
        break;
      case 'sessionStorage':
        storageRef.current = sessionStorage;
        break;
      case 'indexedDB':
        // IndexedDB implementation would go here
        break;
      case 'serviceWorker':
        // Service Worker implementation would go here
        break;
      case 'memory':
      default:
        storageRef.current = new Map();
        break;
    }
  }, [type]);

  // Initialize compression
  useEffect(() => {
    if (compression) {
      // Compression implementation would go here
      // This is a placeholder
      compressionRef.current = {
        compress: (data: any) => JSON.stringify(data),
        decompress: (data: string) => JSON.parse(data)
      };
    }
  }, [compression]);

  // Initialize encryption
  useEffect(() => {
    if (encryption && encryptionKey) {
      // Encryption implementation would go here
      // This is a placeholder
      encryptionRef.current = {
        encrypt: (data: string) => data,
        decrypt: (data: string) => data
      };
    }
  }, [encryption, encryptionKey]);

  // Generate cache key
  const generateKey = useCallback((key: string): string => {
    return `${namespace}:${version}:${key}`;
  }, [namespace, version]);

  // Compress data
  const compress = useCallback((data: any): any => {
    if (!compression || !compressionRef.current) return data;
    return compressionRef.current.compress(data);
  }, [compression]);

  // Decompress data
  const decompress = useCallback((data: any): any => {
    if (!compression || !compressionRef.current) return data;
    return compressionRef.current.decompress(data);
  }, [compression]);

  // Encrypt data
  const encrypt = useCallback((data: string): string => {
    if (!encryption || !encryptionKey || !encryptionRef.current) return data;
    return encryptionRef.current.encrypt(data);
  }, [encryption, encryptionKey]);

  // Decrypt data
  const decrypt = useCallback((data: string): string => {
    if (!encryption || !encryptionKey || !encryptionRef.current) return data;
    return encryptionRef.current.decrypt(data);
  }, [encryption, encryptionKey]);

  // Evict entries based on strategy
  const evict = useCallback(() => {
    if (cacheRef.current.size < maxSize) return;

    const entries = Array.from(cacheRef.current.entries());
    let toEvict: string[] = [];

    switch (strategy) {
      case 'lru':
        // Least Recently Used
        toEvict = entries
          .sort((a, b) => a[1].lastAccessed - b[1].lastAccessed)
          .slice(0, Math.ceil(maxSize * 0.1))
          .map(([key]) => key);
        break;
      case 'lfu':
        // Least Frequently Used
        toEvict = entries
          .sort((a, b) => a[1].accessCount - b[1].accessCount)
          .slice(0, Math.ceil(maxSize * 0.1))
          .map(([key]) => key);
        break;
      case 'fifo':
        // First In First Out
        toEvict = entries
          .sort((a, b) => a[1].timestamp - b[1].timestamp)
          .slice(0, Math.ceil(maxSize * 0.1))
          .map(([key]) => key);
        break;
      case 'ttl':
        // Time To Live
        const now = Date.now();
        toEvict = entries
          .filter(([key, entry]) => now - entry.timestamp > maxAge)
          .map(([key]) => key);
        break;
    }

    toEvict.forEach(key => {
      const entry = cacheRef.current.get(key);
      if (entry) {
        onEvict?.(key, entry.value);
        cacheRef.current.delete(key);
      }
    });

    setStats(prev => ({
      ...prev,
      evictions: prev.evictions + toEvict.length,
      size: cacheRef.current.size
    }));
  }, [maxSize, strategy, maxAge, onEvict]);

  // Get value from cache
  const get = useCallback((key: string): any => {
    if (!isEnabled) return undefined;

    try {
      const fullKey = generateKey(key);
      const entry = cacheRef.current.get(fullKey);

      if (!entry) {
        setStats(prev => ({
          ...prev,
          misses: prev.misses + 1,
          hitRate: prev.hits / (prev.hits + prev.misses + 1)
        }));
        onMiss?.(key);
        return undefined;
      }

      // Check TTL
      if (maxAge > 0 && Date.now() - entry.timestamp > maxAge) {
        cacheRef.current.delete(fullKey);
        setStats(prev => ({
          ...prev,
          misses: prev.misses + 1,
          hitRate: prev.hits / (prev.hits + prev.misses + 1)
        }));
        onMiss?.(key);
        return undefined;
      }

      // Update access info
      entry.lastAccessed = Date.now();
      entry.accessCount++;

      setStats(prev => ({
        ...prev,
        hits: prev.hits + 1,
        hitRate: prev.hits / (prev.hits + prev.misses)
      }));

      onHit?.(key, entry.value);
      return decompress(entry.value);
    } catch (error) {
      onError?.(error as Error);
      return undefined;
    }
  }, [isEnabled, generateKey, maxAge, onMiss, onHit, onError, decompress]);

  // Set value in cache
  const set = useCallback((key: string, value: any, ttl?: number) => {
    if (!isEnabled) return;

    try {
      const fullKey = generateKey(key);
      const now = Date.now();
      const compressedValue = compress(value);
      const entry = {
        value: compressedValue,
        timestamp: now,
        accessCount: 0,
        lastAccessed: now
      };

      cacheRef.current.set(fullKey, entry);

      // Evict if necessary
      if (cacheRef.current.size > maxSize) {
        evict();
      }

      setStats(prev => ({
        ...prev,
        size: cacheRef.current.size
      }));
    } catch (error) {
      onError?.(error as Error);
    }
  }, [isEnabled, generateKey, compress, maxSize, evict, onError]);

  // Check if key exists
  const has = useCallback((key: string): boolean => {
    if (!isEnabled) return false;

    const fullKey = generateKey(key);
    const entry = cacheRef.current.get(fullKey);

    if (!entry) return false;

    // Check TTL
    if (maxAge > 0 && Date.now() - entry.timestamp > maxAge) {
      cacheRef.current.delete(fullKey);
      return false;
    }

    return true;
  }, [isEnabled, generateKey, maxAge]);

  // Delete key from cache
  const deleteKey = useCallback((key: string): boolean => {
    if (!isEnabled) return false;

    const fullKey = generateKey(key);
    const deleted = cacheRef.current.delete(fullKey);

    if (deleted) {
      setStats(prev => ({
        ...prev,
        size: cacheRef.current.size
      }));
    }

    return deleted;
  }, [isEnabled, generateKey]);

  // Clear cache
  const clear = useCallback(() => {
    cacheRef.current.clear();
    setStats(prev => ({
      ...prev,
      size: 0
    }));
  }, []);

  // Reset cache and stats
  const reset = useCallback(() => {
    cacheRef.current.clear();
    setStats({
      hits: 0,
      misses: 0,
      hitRate: 0,
      evictions: 0,
      size: 0,
      maxSize
    });
  }, [maxSize]);

  // Get cache keys
  const keys = useMemo(() => {
    return Array.from(cacheRef.current.keys());
  }, [cacheRef.current.size]);

  // Get cache values
  const values = useMemo(() => {
    return Array.from(cacheRef.current.values()).map(entry => decompress(entry.value));
  }, [cacheRef.current.size, decompress]);

  // Get cache entries
  const entries = useMemo(() => {
    return Array.from(cacheRef.current.entries()).map(([key, entry]) => [key, decompress(entry.value)]);
  }, [cacheRef.current.size, decompress]);

  // Configuration setters
  const setEnabled = useCallback((enabled: boolean) => {
    setIsEnabled(enabled);
  }, []);

  const setMaxSize = useCallback((maxSize: number) => {
    setStats(prev => ({ ...prev, maxSize }));
  }, []);

  const setMaxAge = useCallback((maxAge: number) => {
    // This would need to be implemented in the parent component
  }, []);

  const setStrategy = useCallback((strategy: 'lru' | 'lfu' | 'fifo' | 'ttl') => {
    // This would need to be implemented in the parent component
  }, []);

  const setCompression = useCallback((compression: boolean) => {
    // This would need to be implemented in the parent component
  }, []);

  const setEncryption = useCallback((encryption: boolean) => {
    // This would need to be implemented in the parent component
  }, []);

  const setEncryptionKey = useCallback((encryptionKey: string) => {
    // This would need to be implemented in the parent component
  }, []);

  const setVersion = useCallback((version: string) => {
    // This would need to be implemented in the parent component
  }, []);

  const setNamespace = useCallback((namespace: string) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnHit = useCallback((onHit: (key: string, value: any) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnMiss = useCallback((onMiss: (key: string) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnEvict = useCallback((onEvict: (key: string, value: any) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnError = useCallback((onError: (error: Error) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  return {
    get,
    set,
    has,
    delete: deleteKey,
    clear,
    size: cacheRef.current.size,
    keys,
    values,
    entries,
    stats,
    reset,
    isEnabled,
    setEnabled,
    setMaxSize,
    setMaxAge,
    setStrategy,
    setCompression,
    setEncryption,
    setEncryptionKey,
    setVersion,
    setNamespace,
    setOnHit,
    setOnMiss,
    setOnEvict,
    setOnError
  };
}

// Hook for specific cache types
export function useMemoryCache(options: Omit<CacheOptions, 'type'> = {}) {
  return useCachingStrategy({ ...options, type: 'memory' });
}

export function useLocalStorageCache(options: Omit<CacheOptions, 'type'> = {}) {
  return useCachingStrategy({ ...options, type: 'localStorage' });
}

export function useSessionStorageCache(options: Omit<CacheOptions, 'type'> = {}) {
  return useCachingStrategy({ ...options, type: 'sessionStorage' });
}

// Hook for cache with TTL
export function useTTLCache(options: Omit<CacheOptions, 'strategy'> = {}) {
  return useCachingStrategy({ ...options, strategy: 'ttl' });
}

// Hook for cache with LRU eviction
export function useLRUCache(options: Omit<CacheOptions, 'strategy'> = {}) {
  return useCachingStrategy({ ...options, strategy: 'lru' });
}

// Hook for cache with LFU eviction
export function useLFUCache(options: Omit<CacheOptions, 'strategy'> = {}) {
  return useCachingStrategy({ ...options, strategy: 'lfu' });
}

// Hook for cache with FIFO eviction
export function useFIFOCache(options: Omit<CacheOptions, 'strategy'> = {}) {
  return useCachingStrategy({ ...options, strategy: 'fifo' });
}
