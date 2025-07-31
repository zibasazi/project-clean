
'use client';

import * as React from 'react';
import type { Business } from '@/lib/mock-requests';
import Link from 'next/link';
import dayjs from 'dayjs';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';

export function BusinessCard({ business }: { business: Business }) {
  const formattedDate = dayjs(business.timestamp).fromNow();

  const traitEntries = Object.entries(business.traits || {}).slice(0, 3);

  return (
    <div className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl rounded-tl-sm">
      <Card className="group overflow-hidden shadow-lg h-full flex flex-col border-border/50 transition-shadow hover:shadow-xl rounded-xl rounded-tl-sm hover:-translate-y-1 transition-transform duration-200 ease-in-out">
        <CardHeader className="flex flex-row items-center gap-4 p-4">
          <Link href={`/profile/${business.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10">
            <Avatar>
              <AvatarImage src={business.avatarImage} alt={business.userName} data-ai-hint="person avatar" />
              <AvatarFallback>{business.avatarFallback}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 overflow-hidden">
            <Link href={`/profile/${business.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10 font-semibold truncate hover:underline">
              {business.businessName}
            </Link>
            <p className="text-xs text-muted-foreground">ارائه شده توسط {business.userName}</p>
          </div>
          <Badge
            variant="outline"
            className="shrink-0"
          >
            {business.categoryPath ? business.categoryPath.split(' / ').slice(-1)[0] : 'دسته‌بندی نشده'}
          </Badge>
        </CardHeader>
        <CardContent className="p-4 pt-0 flex-grow">
            <p className="text-sm leading-relaxed whitespace-pre-line line-clamp-3">
            {business.description}
            </p>
             {traitEntries.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t">
                    {traitEntries.map(([key, value]) => (
                         <Badge key={key} variant="secondary" className="font-normal">
                             {Array.isArray(value) ? value.join(', ') : String(value)}
                         </Badge>
                    ))}
                </div>
            )}
        </CardContent>
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
            <div className="text-muted-foreground text-sm flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{business.province}, {business.city}</span>
            </div>
            <span className="text-xs text-muted-foreground">{formattedDate}</span>
        </CardFooter>
      </Card>
    </div>
  );
}
