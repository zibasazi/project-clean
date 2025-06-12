
"use client";

import type { MockRequest } from '@/lib/mock-requests';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, UserCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

interface RequestMessageItemProps {
  request: MockRequest;
}

const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
};

export function RequestMessageItem({ request }: RequestMessageItemProps) {
  const [relativeTimestamp, setRelativeTimestamp] = useState<string | null>(null);

  useEffect(() => {
    try {
      const date = new Date(request.timestamp);
      setRelativeTimestamp(formatDistanceToNow(date, { addSuffix: true, locale: faIR }));
    } catch (error) {
      console.error("Error formatting date:", error);
      // Fallback for invalid date
      const now = new Date();
      setRelativeTimestamp(formatDistanceToNow(now, { addSuffix: true, locale: faIR }));
    }
  }, [request.timestamp]);

  const cardAlignmentClass = request.isOwnRequest ? 'ml-auto rtl:mr-auto' : 'mr-auto rtl:ml-auto';
  const cardBgClass = request.isOwnRequest ? 'bg-primary/10 dark:bg-primary/20' : 'bg-card dark:bg-muted/5';
  
  // Extract title from description (first 60 chars)
  const title = truncateText(request.description, 60);
  // Full description, truncated to 160 chars for display
  const displayDescription = truncateText(request.description, 160);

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
          "flex flex-col items-start space-y-2 p-4 border-b border-border/30"
        )}
      >
        <div className="w-full flex items-center space-x-3 rtl:space-x-reverse">
            <Avatar className="h-10 w-10 border-2 border-primary/50 shrink-0">
            {request.avatarImage ? (
                <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint={request.dataAiHint || 'person placeholder'} />
            ) : null}
            <AvatarFallback className="text-md bg-primary/20 text-primary font-semibold">
                {request.avatarFallback}
            </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-right min-w-0">
                 <Badge variant="secondary" className="mb-1 text-xs py-0.5 px-1.5 font-normal bg-muted hover:bg-muted/80 text-muted-foreground rtl:ml-auto ltr:mr-auto inline-block">
                    {truncateText(request.category, 50)} {/* Truncate category if too long for badge */}
                </Badge>
                <CardTitle className="text-base sm:text-lg font-semibold text-foreground leading-tight">
                    {title}
                </CardTitle>
            </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2 text-right">
        <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
          {displayDescription}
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
            <span>{relativeTimestamp || 'بارگذاری...'}</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
