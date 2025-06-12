
"use client";

import type { MockRequest } from '@/lib/mock-requests';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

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
      const now = new Date();
      setRelativeTimestamp(formatDistanceToNow(now, { addSuffix: true, locale: faIR }));
    }
  }, [request.timestamp]);

  // Use the full category path as a breadcrumb-like element
  const categoryPath = request.category;
  
  // Extract title from description (first 60 chars)
  const title = truncateText(request.description.split('\n')[0], 60); // Get first line or 60 chars
  
  // Full description, truncated to 160 chars for display (or more if needed for details)
  // The specific details from the form are part of request.description
  const displayDescription = request.description; 

  const cardBgClass = request.isOwnRequest 
    ? 'bg-primary/5 dark:bg-primary/10' 
    : 'bg-card dark:bg-zinc-800/80'; // Darker background for non-own requests to match image style

  return (
    <Card 
      className={cn(
        "w-full max-w-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl overflow-hidden text-right border-transparent",
        cardBgClass,
        request.isOwnRequest ? 'ml-auto rtl:mr-auto' : 'mr-auto rtl:ml-auto' // Keep own request alignment
      )}
      dir="rtl"
    >
      <CardHeader 
        className={cn(
          "p-4 pt-3 pb-2 space-y-1" // Reduced padding for more compact header
        )}
      >
        <div className="text-xs text-muted-foreground/80 dark:text-gray-400 mb-1">
          {truncateText(categoryPath, 70)}
        </div>
        <CardTitle className="text-lg sm:text-xl font-semibold text-foreground dark:text-gray-50 leading-tight">
          {title}
        </CardTitle>
        <div className="flex items-center text-xs text-muted-foreground/90 dark:text-gray-300 pt-0.5">
          <Clock className="h-3 w-3 rtl:ml-1.5 ltr:mr-1.5" />
          <span>{relativeTimestamp || 'بارگذاری...'}</span>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-2 text-right">
        <p className="text-sm text-foreground/80 dark:text-gray-200 leading-relaxed whitespace-pre-line">
          {/* Display full description which contains specific fields from form */}
          {truncateText(displayDescription, 250)} 
        </p>
      </CardContent>
      
      {!request.isOwnRequest && ( // Show "View Details" only for other users' requests for now
        <CardFooter className="p-3 bg-muted/10 dark:bg-zinc-700/50 border-t border-border/20 dark:border-zinc-600/50">
          <div className="flex items-center justify-end text-xs text-muted-foreground w-full">
            <Button variant="ghost" size="sm" className="text-xs text-primary dark:text-sky-400 hover:dark:text-sky-300">
              مشاهده جزئیات و تماس (به زودی)
            </Button>
          </div>
        </CardFooter>
      )}
       {request.isOwnRequest && ( // Minimal footer for own requests
        <CardFooter className="p-2 bg-muted/5 dark:bg-zinc-700/20 border-t border-border/10 dark:border-zinc-600/30">
          <div className="flex items-center justify-center text-xs text-muted-foreground/70 w-full">
            <span>درخواست شما</span>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
