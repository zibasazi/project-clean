// Logging and monitoring utilities

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: any;
  userId?: string;
  requestId?: string;
  error?: Error;
}

export class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;

  constructor(logLevel: LogLevel = LogLevel.INFO) {
    this.logLevel = logLevel;
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.logLevel;
  }

  private formatLog(level: LogLevel, message: string, context?: any, error?: Error): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
    };
  }

  private addLog(entry: LogEntry): void {
    this.logs.push(entry);
    
    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // In production, you would send logs to a service like LogRocket, Sentry, or CloudWatch
    if (process.env.NODE_ENV === 'production') {
      this.sendToExternalService(entry);
    }
  }

  private sendToExternalService(entry: LogEntry): void {
    // Implement external logging service integration
    console.log('Sending log to external service:', entry);
  }

  debug(message: string, context?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      const entry = this.formatLog(LogLevel.DEBUG, message, context);
      this.addLog(entry);
      console.debug(`[DEBUG] ${message}`, context);
    }
  }

  info(message: string, context?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      const entry = this.formatLog(LogLevel.INFO, message, context);
      this.addLog(entry);
      console.info(`[INFO] ${message}`, context);
    }
  }

  warn(message: string, context?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      const entry = this.formatLog(LogLevel.WARN, message, context);
      this.addLog(entry);
      console.warn(`[WARN] ${message}`, context);
    }
  }

  error(message: string, error?: Error, context?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const entry = this.formatLog(LogLevel.ERROR, message, context, error);
      this.addLog(entry);
      console.error(`[ERROR] ${message}`, error, context);
    }
  }

  fatal(message: string, error?: Error, context?: any): void {
    if (this.shouldLog(LogLevel.FATAL)) {
      const entry = this.formatLog(LogLevel.FATAL, message, context, error);
      this.addLog(entry);
      console.error(`[FATAL] ${message}`, error, context);
    }
  }

  getLogs(level?: LogLevel, limit?: number): LogEntry[] {
    let filteredLogs = this.logs;
    
    if (level !== undefined) {
      filteredLogs = this.logs.filter(log => log.level >= level);
    }
    
    if (limit) {
      filteredLogs = filteredLogs.slice(-limit);
    }
    
    return filteredLogs;
  }

  clearLogs(): void {
    this.logs = [];
  }

  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number[]> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTimer(name: string): () => void {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (!this.metrics.has(name)) {
        this.metrics.set(name, []);
      }
      
      this.metrics.get(name)!.push(duration);
      
      // Keep only the last 100 measurements
      const measurements = this.metrics.get(name)!;
      if (measurements.length > 100) {
        measurements.splice(0, measurements.length - 100);
      }
    };
  }

  getMetrics(name: string): { average: number; min: number; max: number; count: number } {
    const measurements = this.metrics.get(name) || [];
    
    if (measurements.length === 0) {
      return { average: 0, min: 0, max: 0, count: 0 };
    }
    
    const sum = measurements.reduce((a, b) => a + b, 0);
    const average = sum / measurements.length;
    const min = Math.min(...measurements);
    const max = Math.max(...measurements);
    
    return { average, min, max, count: measurements.length };
  }

  getAllMetrics(): { [name: string]: { average: number; min: number; max: number; count: number } } {
    const result: { [name: string]: { average: number; min: number; max: number; count: number } } = {};
    
    for (const [name] of this.metrics) {
      result[name] = this.getMetrics(name);
    }
    
    return result;
  }

  clearMetrics(): void {
    this.metrics.clear();
  }
}

export class ErrorTracker {
  private static instance: ErrorTracker;
  private errors: Error[] = [];

  static getInstance(): ErrorTracker {
    if (!ErrorTracker.instance) {
      ErrorTracker.instance = new ErrorTracker();
    }
    return ErrorTracker.instance;
  }

  trackError(error: Error, context?: any): void {
    this.errors.push(error);
    
    // In production, send to error tracking service
    if (process.env.NODE_ENV === 'production') {
      this.sendToErrorService(error, context);
    }
    
    Logger.getInstance().error('Error tracked', error, context);
  }

  private sendToErrorService(error: Error, context?: any): void {
    // Implement error tracking service integration (e.g., Sentry, Bugsnag)
    console.log('Sending error to tracking service:', error, context);
  }

  getErrors(): Error[] {
    return [...this.errors];
  }

  clearErrors(): void {
    this.errors = [];
  }
}

// Global error handler
export function setupGlobalErrorHandling(): void {
  const logger = Logger.getInstance();
  const errorTracker = ErrorTracker.getInstance();

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    logger.fatal('Uncaught Exception', error);
    errorTracker.trackError(error);
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    const error = reason instanceof Error ? reason : new Error(String(reason));
    logger.fatal('Unhandled Promise Rejection', error);
    errorTracker.trackError(error);
  });

  // Handle client-side errors
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      const error = new Error(event.message);
      error.stack = event.error?.stack;
      logger.error('Client Error', error);
      errorTracker.trackError(error);
    });

    window.addEventListener('unhandledrejection', (event) => {
      const error = new Error(String(event.reason));
      logger.error('Client Unhandled Rejection', error);
      errorTracker.trackError(error);
    });
  }
}
