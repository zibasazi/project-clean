
"use client";

import type { MockRequest } from '@/lib/mock-requests';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';
import Link from 'next/link';
import Image from 'next/image'; // Import next/image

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

  const categoryPath = request.category;
  const title = truncateText(request.description.split('\n')[0], 60);
  const displayDescription = truncateText(request.description, 160); 

  const cardBgClass = request.isOwnRequest 
    ? 'bg-primary/5 dark:bg-primary/10' 
    : 'bg-card dark:bg-zinc-800/80';
  
  const altText = `تصویر پروفایل ${request.userName || 'کاربر'}`;

  return (
    <Link href={`/requests/${request.id}`} className="block no-underline group" aria-label={`مشاهده جزئیات برای ${title}`}>
      <Card 
        className={cn(
          "w-full max-w-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 rounded-xl overflow-hidden text-right border-border/30 group-hover:border-primary/50",
          cardBgClass,
          request.isOwnRequest ? 'ml-auto rtl:mr-auto' : 'mr-auto rtl:ml-auto'
        )}
        dir="rtl"
      >
        <CardHeader 
          className={cn(
            "p-4 pt-3 pb-2 space-y-1 flex flex-row items-center gap-3" // Added flex for avatar layout
          )}
        >
          {request.avatarImage && (
            <div className="flex-shrink-0">
              <Image 
                src={request.avatarImage} 
                alt={altText} // Added alt text
                width={40} 
                height={40} 
                className="rounded-full"
                data-ai-hint={request.dataAiHint || 'person avatar'} // Kept data-ai-hint
              />
            </div>
          )}
          <div className="flex-grow"> {/* Details container */}
            <div className="text-xs text-muted-foreground/80 dark:text-gray-400 mb-1">
              <Badge variant="secondary" className="font-normal text-xs py-0.5 px-1.5">{truncateText(categoryPath, 50)}</Badge>
            </div>
            <CardTitle className="text-lg sm:text-xl font-semibold text-foreground dark:text-gray-50 leading-tight group-hover:text-primary transition-colors">
              {title}
            </CardTitle>
            <div className="flex items-center text-xs text-muted-foreground/90 dark:text-gray-300 pt-0.5">
              <Clock className="h-3 w-3 rtl:ml-1.5 ltr:mr-1.5" />
              <span>{relativeTimestamp || 'بارگذاری...'}</span>
              <span className="mx-1 text-muted-foreground/50">|</span>
              <span className="font-medium">{request.userName}</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 pt-2 text-right">
          <p className="text-sm text-foreground/80 dark:text-gray-200 leading-relaxed whitespace-pre-line">
            {displayDescription} 
          </p>
        </CardContent>
        
        {request.isOwnRequest && (
          <CardFooter className="p-2 bg-muted/5 dark:bg-zinc-700/20 border-t border-border/10 dark:border-zinc-600/30">
            <div className="flex items-center justify-center text-xs text-muted-foreground/70 w-full">
              <span>درخواست شما (برای مشاهده جزئیات کلیک کنید)</span>
            </div>
          </CardFooter>
        )}
         {!request.isOwnRequest && (
          <CardFooter className="p-3 bg-muted/10 dark:bg-zinc-700/50 border-t border-border/20 dark:border-zinc-600/50">
            <div className="flex items-center justify-end text-xs text-muted-foreground w-full">
               <span className="text-xs text-primary dark:text-sky-400 group-hover:underline">مشاهده جزئیات بیشتر...</span>
            </div>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
