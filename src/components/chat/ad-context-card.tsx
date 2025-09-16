'use client';

import * as React from 'react';
import { AdContext } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MapPin, 
  Calendar, 
  Tag, 
  ExternalLink,
  Eye,
  Heart
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

interface AdContextCardProps {
  adContext: AdContext;
  className?: string;
}

export function AdContextCard({ adContext, className }: AdContextCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleViewAd = () => {
    // Navigate to ad details page
    window.open(`/requests/${adContext.adId}`, '_blank');
  };

  const handleContactUser = () => {
    // This would typically open a contact form or initiate contact
    console.log('Contact user:', adContext.requesterName);
  };

  return (
    <Card className={cn('mx-4 my-2 border-l-4 border-l-primary', className)}>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={adContext.requesterAvatar} />
              <AvatarFallback>
                {adContext.requesterName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-medium text-sm">{adContext.requesterName}</h4>
              <p className="text-xs text-muted-foreground">درخواست‌دهنده</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleViewAd}
              className="h-8 w-8 p-0"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-8 w-8 p-0"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Ad Title */}
        <h3 className="font-semibold text-base mb-2 line-clamp-2">
          {adContext.title}
        </h3>

        {/* Ad Description */}
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {adContext.description}
        </p>

        {/* Ad Image */}
        {adContext.image && (
          <div className="mb-3">
            <img
              src={adContext.image}
              alt={adContext.title}
              className="w-full h-32 object-cover rounded-lg"
            />
          </div>
        )}

        {/* Ad Details */}
        <div className="space-y-2">
          {/* Category */}
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-muted-foreground" />
            <Badge variant="secondary" className="text-xs">
              {adContext.category}
            </Badge>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {adContext.location}
            </span>
          </div>

          {/* Price */}
          {adContext.price && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-primary">
                {adContext.price}
              </span>
            </div>
          )}
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t space-y-3">
            {/* Full Description */}
            <div>
              <h5 className="font-medium text-sm mb-2">توضیحات کامل:</h5>
              <p className="text-sm text-muted-foreground">
                {adContext.description}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handleViewAd}
                className="flex-1"
                size="sm"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                مشاهده آگهی
              </Button>
              <Button
                onClick={handleContactUser}
                variant="outline"
                className="flex-1"
                size="sm"
              >
                <Heart className="h-4 w-4 mr-2" />
                تماس مستقیم
              </Button>
            </div>
          </div>
        )}

        {/* Collapse Button */}
        {isExpanded && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(false)}
            className="w-full mt-2"
          >
            بستن جزئیات
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
