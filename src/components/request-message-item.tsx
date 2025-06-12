
"use client";

import type { MockRequest } from '@/lib/mock-requests';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

interface RequestMessageItemProps {
  request: MockRequest;
}

export function RequestMessageItem({ request }: RequestMessageItemProps) {
  const [displayTimestamp, setDisplayTimestamp] = useState<string | null>(null);

  useEffect(() => {
    // Format timestamp on the client side to avoid hydration mismatch
    setDisplayTimestamp(
      new Date(request.timestamp).toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
  }, [request.timestamp]);

  const cardAlignmentClass = request.isOwnRequest ? 'ml-auto rtl:mr-auto' : 'mr-auto rtl:ml-auto';
  const cardBgClass = request.isOwnRequest ? 'bg-primary/10 dark:bg-primary/20' : 'bg-card dark:bg-muted/5';
  const headerBgClass = request.isOwnRequest ? 'bg-primary/5 dark:bg-primary/10' : 'bg-muted/30 dark:bg-muted/10';
  
  return (
    <Card 
      className={cn(
        "w-full max-w-2xl shadow-md hover:shadow-lg transition-shadow duration-300 rounded-xl border-border/50 overflow-hidden",
        cardAlignmentClass,
        cardBgClass
      )}
    >
      <CardHeader 
        className={cn(
          "flex flex-row items-start space-x-4 rtl:space-x-reverse p-4 border-b border-border/30",
          headerBgClass
        )}
      >
        <Avatar className="h-12 w-12 border-2 border-primary/50">
          {request.avatarImage ? (
            <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint={request.dataAiHint || 'person placeholder'} />
          ) : null}
          <AvatarFallback className="text-lg bg-primary/20 text-primary font-semibold">
            {request.avatarFallback}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <CardTitle className="text-base sm:text-lg font-semibold text-foreground">{request.userName}</CardTitle>
          <Badge variant="outline" className="mt-1 text-xs px-2 py-0.5 text-muted-foreground border-primary/30 bg-primary/5 dark:bg-primary/10 dark:border-primary/40">
            {request.category}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
          {request.description}
        </p>
      </CardContent>
      <CardFooter className="p-3 bg-muted/20 dark:bg-muted/5 border-t border-border/30">
        <div className="flex items-center text-xs text-muted-foreground w-full">
          <Clock className="h-3.5 w-3.5 rtl:ml-1.5 ltr:mr-1.5" />
          <span>ارسال شده در: {displayTimestamp || 'بارگذاری...'}</span>
        </div>
      </CardFooter>
    </Card>
  );
}

    