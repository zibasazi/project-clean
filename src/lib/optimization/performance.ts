// Performance optimization utilities

export class PerformanceOptimizer {
  private static debounceTimers: Map<string, NodeJS.Timeout> = new Map();
  private static throttleTimers: Map<string, NodeJS.Timeout> = new Map();

  static debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number,
    key?: string
  ): T {
    const timerKey = key || func.name || 'anonymous';
    
    return ((...args: Parameters<T>) => {
      const existingTimer = this.debounceTimers.get(timerKey);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      const timer = setTimeout(() => {
        func(...args);
        this.debounceTimers.delete(timerKey);
      }, delay);

      this.debounceTimers.set(timerKey, timer);
    }) as T;
  }

  static throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number,
    key?: string
  ): T {
    const timerKey = key || func.name || 'anonymous';
    
    return ((...args: Parameters<T>) => {
      if (this.throttleTimers.has(timerKey)) {
        return;
      }

      func(...args);

      const timer = setTimeout(() => {
        this.throttleTimers.delete(timerKey);
      }, delay);

      this.throttleTimers.set(timerKey, timer);
    }) as T;
  }

  static memoize<T extends (...args: any[]) => any>(
    func: T,
    keyGenerator?: (...args: Parameters<T>) => string
  ): T {
    const cache = new Map<string, ReturnType<T>>();

    return ((...args: Parameters<T>) => {
      const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
      
      if (cache.has(key)) {
        return cache.get(key);
      }

      const result = func(...args);
      cache.set(key, result);
      return result;
    }) as T;
  }

  static createVirtualScroller<T>(
    items: T[],
    itemHeight: number,
    containerHeight: number,
    overscan: number = 5
  ) {
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const totalHeight = items.length * itemHeight;

    return {
      getVisibleItems: (scrollTop: number) => {
        const startIndex = Math.floor(scrollTop / itemHeight);
        const endIndex = Math.min(
          startIndex + visibleCount + overscan,
          items.length - 1
        );

        return {
          items: items.slice(startIndex, endIndex + 1),
          startIndex,
          endIndex,
          totalHeight,
        };
      },
    };
  }

  static createImageOptimizer() {
    const imageCache = new Map<string, string>();

    return {
      optimizeImage: async (url: string, width?: number, height?: number): Promise<string> => {
        const cacheKey = `${url}-${width}-${height}`;
        
        if (imageCache.has(cacheKey)) {
          return imageCache.get(cacheKey)!;
        }

        // In a real implementation, you would use a service like Cloudinary or ImageKit
        // For now, we'll just return the original URL
        const optimizedUrl = url;
        imageCache.set(cacheKey, optimizedUrl);
        
        return optimizedUrl;
      },
    };
  }

  static createMessageOptimizer() {
    const messageCache = new Map<string, any>();

    return {
      optimizeMessage: (message: any) => {
        const cacheKey = message.id;
        
        if (messageCache.has(cacheKey)) {
          return messageCache.get(cacheKey);
        }

        // Optimize message data
        const optimizedMessage = {
          ...message,
          // Remove unnecessary fields
          // Add computed fields
          displayTime: new Date(message.timestamp).toLocaleTimeString(),
          isOwn: false, // This would be computed based on current user
        };

        messageCache.set(cacheKey, optimizedMessage);
        return optimizedMessage;
      },
    };
  }

  static createBundleOptimizer() {
    return {
      lazyLoadComponent: (importFn: () => Promise<any>) => {
        return React.lazy(importFn);
      },
      preloadComponent: (importFn: () => Promise<any>) => {
        // Preload component
        importFn();
      },
    };
  }

  static cleanup() {
    // Clear all timers
    this.debounceTimers.forEach(timer => clearTimeout(timer));
    this.throttleTimers.forEach(timer => clearTimeout(timer));
    this.debounceTimers.clear();
    this.throttleTimers.clear();
  }
}

// React-specific optimizations
export const ReactOptimizations = {
  createMemoizedComponent: <P extends object>(
    Component: React.ComponentType<P>,
    areEqual?: (prevProps: P, nextProps: P) => boolean
  ) => {
    return React.memo(Component, areEqual);
  },

  createCallback: <T extends (...args: any[]) => any>(
    callback: T,
    deps: React.DependencyList
  ) => {
    return React.useCallback(callback, deps);
  },

  createMemo: <T>(factory: () => T, deps: React.DependencyList) => {
    return React.useMemo(factory, deps);
  },
};

// WebSocket optimizations
export const WebSocketOptimizations = {
  createConnectionPool: (maxConnections: number = 5) => {
    const connections: WebSocket[] = [];
    const queue: Array<{ resolve: (ws: WebSocket) => void; reject: (error: Error) => void }> = [];

    return {
      getConnection: (): Promise<WebSocket> => {
        return new Promise((resolve, reject) => {
          if (connections.length < maxConnections) {
            // Create new connection
            const ws = new WebSocket('ws://localhost:9002');
            connections.push(ws);
            resolve(ws);
          } else {
            // Add to queue
            queue.push({ resolve, reject });
          }
        });
      },

      releaseConnection: (ws: WebSocket) => {
        const index = connections.indexOf(ws);
        if (index > -1) {
          connections.splice(index, 1);
        }

        // Process queue
        if (queue.length > 0) {
          const { resolve } = queue.shift()!;
          const newWs = new WebSocket('ws://localhost:9002');
          connections.push(newWs);
          resolve(newWs);
        }
      },
    };
  },
};
