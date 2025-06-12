
"use client";

import type { MockRequest } from '@/lib/mock-requests';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Clock, UserCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

interface RequestMessageItemProps {
  request: MockRequest;
}

export function RequestMessageItem({ request }: RequestMessageItemProps) {
  const [displayTimestamp, setDisplayTimestamp] = useState<string | null>(null);

  useEffect(() => {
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
        "w-full max-w-2xl shadow-md hover:shadow-lg transition-shadow duration-300 rounded-xl border-border/50 overflow-hidden text-right",
        cardAlignmentClass,
        cardBgClass
      )}
      dir="rtl"
    >
      <CardHeader 
        className={cn(
          "flex flex-row items-start space-x-4 rtl:space-x-reverse p-4 border-b border-border/30",
          headerBgClass
        )}
      >
        <Avatar className="h-10 w-10 border-2 border-primary/50">
          {request.avatarImage ? (
            <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint={request.dataAiHint || 'person placeholder'} />
          ) : null}
          <AvatarFallback className="text-md bg-primary/20 text-primary font-semibold">
            {request.avatarFallback}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 text-right">
          <CardTitle className="text-base sm:text-lg font-semibold text-foreground">{request.category}</CardTitle>
          {/* Badge removed from here as category is now the title */}
        </div>
      </CardHeader>
      <CardContent className="p-4 text-right">
        <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
          {request.description}
        </p>
      </CardContent>
      <CardFooter className="p-3 bg-muted/20 dark:bg-muted/5 border-t border-border/30">
        <div className="flex items-center justify-between text-xs text-muted-foreground w-full">
          <div className="flex items-center">
            <UserCircle2 className="h-3.5 w-3.5 rtl:ml-1 ltr:mr-1" />
            <span className="rtl:mr-1 ltr:ml-1">{request.userName}</span>
          </div>
          <div className="flex items-center">
            <Clock className="h-3.5 w-3.5 rtl:ml-1.5 ltr:mr-1.5" />
            <span>{displayTimestamp || 'بارگذاری...'}</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
    
