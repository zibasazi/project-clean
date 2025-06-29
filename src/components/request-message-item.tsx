
"use client";

import type { MockRequest } from '@/lib/mock-requests';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Bookmark, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';
import Link from 'next/link';
import Image from 'next/image';

interface RequestMessageItemProps {
  request: MockRequest;
  onToggleBookmark: (id: string) => void;
}

const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
};

export function RequestMessageItem({ request, onToggleBookmark }: RequestMessageItemProps) {
  const [relativeTimestamp, setRelativeTimestamp] = useState<string | null>(null);

  useEffect(() => {
    try {
      const date = new Date(request.timestamp);
      setRelativeTimestamp(formatDistanceToNow(date, { addSuffix: true, locale: faIR }));
    } catch (error) {
      console.error("Error formatting date:", error);
      // Fallback to a safe value
      const now = new Date();
      setRelativeTimestamp(formatDistanceToNow(now, { addSuffix: true, locale: faIR }));
    }
  }, [request.timestamp]);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleBookmark(request.id);
  };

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
            "p-4 pt-3 pb-2 space-y-1 flex flex-row items-center gap-3"
          )}
        >
          {request.avatarImage && (
            <div className="flex-shrink-0">
              <Image 
                src={request.avatarImage} 
                alt={altText}
                width={40} 
                height={40} 
                className="rounded-full"
                data-ai-hint={request.dataAiHint || 'person avatar'}
              />
            </div>
          )}
          <div className="flex-grow">
            <div className="text-xs text-muted-foreground/80 dark:text-gray-400 mb-1">
              <Badge variant="secondary" className="font-normal text-xs py-0.5 px-1.5">{truncateText(categoryPath, 50)}</Badge>
            </div>
            <CardTitle className="text-lg sm:text-xl font-semibold text-foreground dark:text-gray-50 leading-tight group-hover:text-primary transition-colors">
              {title}
            </CardTitle>
            <div className="flex items-center text-xs text-muted-foreground/90 dark:text-gray-300 pt-0.5 flex-wrap gap-x-1.5 gap-y-1">
              <div className="flex items-center">
                  <Clock className="h-3 w-3 rtl:ml-1.5 ltr:mr-1.5" />
                  <span>{relativeTimestamp || 'بارگذاری...'}</span>
              </div>
              <div className="flex items-center">
                  <span className="mx-1 text-muted-foreground/50">|</span>
                  <span className="font-medium">{request.userName}</span>
              </div>
              {request.jumps && request.jumps > 0 && (
                  <div className="flex items-center">
                      <span className="mx-1 text-muted-foreground/50">|</span>
                      <Badge variant="outline" className="font-normal text-xs py-0.5 px-1.5 border-amber-500/50 text-amber-600 dark:text-amber-400 bg-amber-500/10">
                          <Rocket className="h-3 w-3 rtl:ml-1 ltr:mr-1" />
                          پرش
                      </Badge>
                  </div>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 pt-2 text-right">
          <p className="text-sm text-foreground/80 dark:text-gray-200 leading-relaxed whitespace-pre-line">
            {displayDescription} 
          </p>
        </CardContent>
        
        <CardFooter className="p-3 bg-muted/10 dark:bg-zinc-700/50 border-t border-border/20 dark:border-zinc-600/50 flex items-center justify-between">
            <div className="flex-grow">
                {request.isOwnRequest ? (
                    <div className="text-xs text-muted-foreground/70">
                        <span>درخواست شما (برای مشاهده جزئیات کلیک کنید)</span>
                    </div>
                ) : (
                    <span className="text-xs text-primary dark:text-sky-400 group-hover:underline">مشاهده جزئیات بیشتر...</span>
                )}
            </div>
            <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-muted-foreground hover:bg-accent/10 flex-shrink-0"
                onClick={handleBookmarkClick}
                aria-label={request.isBookmarked ? 'حذف از نشان‌ها' : 'افزودن به نشان‌ها'}
            >
                <Bookmark className={cn("h-5 w-5 transition-all", request.isBookmarked && "fill-accent text-accent")} />
            </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
