'use client';

import { create } from 'zustand';

export type LogLevel = 'log' | 'info' | 'warn' | 'error';

export interface LogEntry {
  id: string;
  level: LogLevel;
  message: string;
  data?: any;
  stack?: string;
  timestamp: number;
  source?: string;
}

interface DebugState {
  logs: LogEntry[];
  connected: boolean | null;
  addLog: (entry: Omit<LogEntry, 'id' | 'timestamp'> & { timestamp?: number }) => void;
  clearLogs: () => void;
  setConnected: (connected: boolean) => void;
}

export const useDebugStore = create<DebugState>((set) => ({
  logs: [],
  connected: null,
  addLog: (entry) => set((state) => ({
    logs: [
      ...state.logs,
      {
        id: `${Date.now()}-${Math.random()}`,
        timestamp: entry.timestamp ?? Date.now(),
        ...entry,
      },
    ].slice(-500), // cap to last 500
  })),
  clearLogs: () => set({ logs: [] }),
  setConnected: (connected) => set({ connected }),
}));

type InstallOptions = {
  captureConsole?: boolean;
  captureErrors?: boolean;
  captureFetch?: boolean;
};

export function installDebugHooks(opts: InstallOptions = {}) {
  const { captureConsole = true, captureErrors = true, captureFetch = true } = opts;

  if (captureConsole) {
    const orig = { ...console } as any;
    (['log', 'info', 'warn', 'error'] as LogLevel[]).forEach((level) => {
      const original = orig[level]?.bind(console) ?? (() => {});
      (console as any)[level] = (...args: any[]) => {
        try {
          const message = args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ');
          useDebugStore.getState().addLog({ level, message, data: args });
        } catch {}
        original(...args);
      };
    });
  }

  if (captureErrors) {
    window.addEventListener('error', (event) => {
      useDebugStore.getState().addLog({ level: 'error', message: event.message, data: { filename: (event as any).filename, lineno: (event as any).lineno, colno: (event as any).colno }, stack: (event.error && event.error.stack) || undefined, source: 'window.error' });
    });
    window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
      const reason: any = (event as any).reason;
      const message = typeof reason === 'string' ? reason : reason?.message || 'unhandledrejection';
      useDebugStore.getState().addLog({ level: 'error', message, data: reason, stack: reason?.stack, source: 'promise' });
    });
  }

  if (captureFetch) {
    const origFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const start = Date.now();
      try {
        const res = await origFetch(input, init);
        const ms = Date.now() - start;
        if (!res.ok) {
          useDebugStore.getState().addLog({ level: 'warn', message: `fetch ${res.status} ${res.statusText}`, data: { url: String(input), init, ms } });
        }
        return res;
      } catch (e: any) {
        const ms = Date.now() - start;
        useDebugStore.getState().addLog({ level: 'error', message: `fetch error: ${e?.message || e}`, data: { url: String(input), init, ms }, stack: e?.stack });
        throw e;
      }
    };
  }
}


