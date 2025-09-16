// Health check and monitoring utilities

export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  services: {
    [serviceName: string]: {
      status: 'healthy' | 'unhealthy' | 'degraded';
      responseTime?: number;
      error?: string;
      lastChecked: string;
    };
  };
  metrics: {
    uptime: number;
    memoryUsage: NodeJS.MemoryUsage;
    cpuUsage?: NodeJS.CpuUsage;
  };
}

export class HealthChecker {
  private static instance: HealthChecker;
  private startTime: number;
  private checks: Map<string, () => Promise<{ status: 'healthy' | 'unhealthy' | 'degraded'; responseTime?: number; error?: string }>> = new Map();

  constructor() {
    this.startTime = Date.now();
  }

  static getInstance(): HealthChecker {
    if (!HealthChecker.instance) {
      HealthChecker.instance = new HealthChecker();
    }
    return HealthChecker.instance;
  }

  addCheck(name: string, checkFn: () => Promise<{ status: 'healthy' | 'unhealthy' | 'degraded'; responseTime?: number; error?: string }>): void {
    this.checks.set(name, checkFn);
  }

  async runHealthCheck(): Promise<HealthCheckResult> {
    const services: { [serviceName: string]: any } = {};
    let overallStatus: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';

    // Run all health checks
    for (const [serviceName, checkFn] of this.checks) {
      try {
        const startTime = Date.now();
        const result = await checkFn();
        const responseTime = Date.now() - startTime;

        services[serviceName] = {
          ...result,
          responseTime,
          lastChecked: new Date().toISOString(),
        };

        // Update overall status
        if (result.status === 'unhealthy') {
          overallStatus = 'unhealthy';
        } else if (result.status === 'degraded' && overallStatus === 'healthy') {
          overallStatus = 'degraded';
        }
      } catch (error) {
        services[serviceName] = {
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Unknown error',
          lastChecked: new Date().toISOString(),
        };
        overallStatus = 'unhealthy';
      }
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      services,
      metrics: {
        uptime: Date.now() - this.startTime,
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage(),
      },
    };
  }

  // Default health checks
  addDefaultChecks(): void {
    // Database health check
    this.addCheck('database', async () => {
      try {
        // This would be a real database check in production
        const startTime = Date.now();
        // Simulate database check
        await new Promise(resolve => setTimeout(resolve, 10));
        const responseTime = Date.now() - startTime;
        
        return {
          status: 'healthy',
          responseTime,
        };
      } catch (error) {
        return {
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Database connection failed',
        };
      }
    });

    // Redis health check
    this.addCheck('redis', async () => {
      try {
        // This would be a real Redis check in production
        const startTime = Date.now();
        // Simulate Redis check
        await new Promise(resolve => setTimeout(resolve, 5));
        const responseTime = Date.now() - startTime;
        
        return {
          status: 'healthy',
          responseTime,
        };
      } catch (error) {
        return {
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Redis connection failed',
        };
      }
    });

    // WebSocket health check
    this.addCheck('websocket', async () => {
      try {
        // This would be a real WebSocket check in production
        const startTime = Date.now();
        // Simulate WebSocket check
        await new Promise(resolve => setTimeout(resolve, 8));
        const responseTime = Date.now() - startTime;
        
        return {
          status: 'healthy',
          responseTime,
        };
      } catch (error) {
        return {
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'WebSocket connection failed',
        };
      }
    });

    // External API health check
    this.addCheck('external_api', async () => {
      try {
        const startTime = Date.now();
        // Simulate external API check
        await new Promise(resolve => setTimeout(resolve, 15));
        const responseTime = Date.now() - startTime;
        
        return {
          status: 'healthy',
          responseTime,
        };
      } catch (error) {
        return {
          status: 'degraded',
          error: error instanceof Error ? error.message : 'External API unavailable',
        };
      }
    });
  }
}

export class MetricsCollector {
  private static instance: MetricsCollector;
  private metrics: Map<string, number> = new Map();
  private counters: Map<string, number> = new Map();
  private timers: Map<string, number[]> = new Map();

  static getInstance(): MetricsCollector {
    if (!MetricsCollector.instance) {
      MetricsCollector.instance = new MetricsCollector();
    }
    return MetricsCollector.instance;
  }

  incrementCounter(name: string, value: number = 1): void {
    const current = this.counters.get(name) || 0;
    this.counters.set(name, current + value);
  }

  setGauge(name: string, value: number): void {
    this.metrics.set(name, value);
  }

  recordTimer(name: string, value: number): void {
    if (!this.timers.has(name)) {
      this.timers.set(name, []);
    }
    this.timers.get(name)!.push(value);
    
    // Keep only the last 1000 measurements
    const measurements = this.timers.get(name)!;
    if (measurements.length > 1000) {
      measurements.splice(0, measurements.length - 1000);
    }
  }

  getCounter(name: string): number {
    return this.counters.get(name) || 0;
  }

  getGauge(name: string): number {
    return this.metrics.get(name) || 0;
  }

  getTimerStats(name: string): { count: number; average: number; min: number; max: number } {
    const measurements = this.timers.get(name) || [];
    
    if (measurements.length === 0) {
      return { count: 0, average: 0, min: 0, max: 0 };
    }
    
    const sum = measurements.reduce((a, b) => a + b, 0);
    const average = sum / measurements.length;
    const min = Math.min(...measurements);
    const max = Math.max(...measurements);
    
    return { count: measurements.length, average, min, max };
  }

  getAllMetrics(): { [name: string]: any } {
    const result: { [name: string]: any } = {};
    
    // Counters
    for (const [name, value] of this.counters) {
      result[`counter.${name}`] = value;
    }
    
    // Gauges
    for (const [name, value] of this.metrics) {
      result[`gauge.${name}`] = value;
    }
    
    // Timers
    for (const [name] of this.timers) {
      result[`timer.${name}`] = this.getTimerStats(name);
    }
    
    return result;
  }

  reset(): void {
    this.metrics.clear();
    this.counters.clear();
    this.timers.clear();
  }
}

// API endpoint for health check
export async function GET() {
  const healthChecker = HealthChecker.getInstance();
  healthChecker.addDefaultChecks();
  
  const result = await healthChecker.runHealthCheck();
  
  return new Response(JSON.stringify(result), {
    status: result.status === 'healthy' ? 200 : 503,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
