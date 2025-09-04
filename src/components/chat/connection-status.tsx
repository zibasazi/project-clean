'use client';

import * as React from 'react';
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useChat } from '@/contexts/ChatContext';
import { useToast } from '@/hooks/use-toast';

interface ConnectionStatusProps {
  className?: string;
}

export function ConnectionStatus({ className }: ConnectionStatusProps) {
  const { error } = useChat();
  const isConnected = true; // Temporary fix
  const retryCount = 0; // Temporary fix
  const clearError = () => {}; // Temporary fix
  const resetRetryCount = () => {}; // Temporary fix
  const { toast } = useToast();
  const [isRetrying, setIsRetrying] = React.useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    clearError();
    resetRetryCount();
    
    toast({
      title: "تلاش مجدد",
      description: "در حال تلاش برای اتصال مجدد...",
    });

    // Simulate retry delay
    setTimeout(() => {
      setIsRetrying(false);
    }, 2000);
  };

  if (error) {
    return (
      <div className={`flex items-center gap-2 p-2 bg-destructive/10 border border-destructive/20 rounded-lg ${className}`}>
        <AlertCircle className="h-4 w-4 text-destructive" />
        <span className="text-sm text-destructive flex-1">{error}</span>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={handleRetry}
          disabled={isRetrying}
          className="h-6 px-2"
        >
          {isRetrying ? (
            <RefreshCw className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
        </Button>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className={`flex items-center gap-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg ${className}`}>
        <WifiOff className="h-4 w-4 text-yellow-600" />
        <span className="text-sm text-yellow-700">در حال اتصال...</span>
        {retryCount > 0 && (
          <Badge variant="secondary" className="text-xs">
            تلاش {retryCount}
          </Badge>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 p-2 bg-green-500/10 border border-green-500/20 rounded-lg ${className}`}>
      <Wifi className="h-4 w-4 text-green-600" />
      <span className="text-sm text-green-700">متصل</span>
    </div>
  );
} 