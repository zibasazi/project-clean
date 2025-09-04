'use client';

import * as React from 'react';
import { useDebugStore, installDebugHooks } from '@/lib/debugger';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export function DebugPanel() {
  const { logs, clearLogs, connected } = useDebugStore();
  React.useEffect(() => {
    installDebugHooks({ captureConsole: true, captureErrors: true, captureFetch: true });
  }, []);

  return (
    <div className="fixed bottom-3 right-3 z-50 w-[380px] max-h-[50vh] bg-background/90 backdrop-blur-md border rounded-xl shadow-xl overflow-hidden text-xs">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <div className="flex items-center gap-2">
          <Badge variant={connected ? 'default' : 'secondary'}>{connected === null ? '—' : connected ? 'online' : 'offline'}</Badge>
          <span className="font-semibold">Debug Console</span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={clearLogs}>Clear</Button>
        </div>
      </div>
      <div className="p-2 overflow-auto space-y-1 max-h-[40vh]">
        {logs.length === 0 ? (
          <div className="text-muted-foreground">No logs</div>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="flex gap-2">
              <span className={{ log: 'text-foreground', info: 'text-blue-500', warn: 'text-amber-500', error: 'text-red-500' }[l.level]}>{l.level.toUpperCase()}</span>
              <span className="truncate">{l.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


