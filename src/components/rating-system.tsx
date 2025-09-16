'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Textarea 
} from '@/components/ui/textarea';
import { 
  Label 
} from '@/components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Heart, 
  Shield, 
  Award, 
  Trophy, 
  Crown, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Clock,
  MessageSquare,
  Phone,
  Mail,
  MapPin,
  Calendar,
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  BarChart3,
  PieChart,
  Settings,
  Flag,
  MoreVertical
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface Rating {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  targetUserId: string;
  targetUserName: string;
  targetUserAvatar?: string;
  demandId: string;
  demandTitle: string;
  rating: number;
  comment: string;
  categories: {
    communication: number;
    quality: number;
    timeliness: number;
    professionalism: number;
  };
  timestamp: number;
  helpful: number;
  verified: boolean;
  response?: {
    comment: string;
    timestamp: number;
  };
}

interface UserRating {
  userId: string;
  userName: string;
  userAvatar?: string;
  averageRating: number;
  totalRatings: number;
  categoryRatings: {
    communication: number;
    quality: number;
    timeliness: number;
    professionalism: number;
  };
  recentRatings: Rating[];
  verified: boolean;
  badges: string[];
  joinDate: string;
  totalDemands: number;
  completedDemands: number;
  responseRate: number;
  averageResponseTime: string;
}

interface RatingSystemProps {
  userRating: UserRating;
  ratings: Rating[];
  onRateUser: (rating: Omit<Rating, 'id' | 'timestamp' | 'helpful' | 'verified'>) => void;
  onRateHelpful: (ratingId: string, helpful: boolean) => void;
  onReportRating: (ratingId: string, reason: string) => void;
  onRespondToRating: (ratingId: string, response: string) => void;
  className?: string;
}

const ratingCategories = {
  communication: {
    label: 'ارتباط',
    icon: MessageSquare,
    description: 'کیفیت ارتباط و پاسخگویی'
  },
  quality: {
    label: 'کیفیت',
    icon: Award,
    description: 'کیفیت کار و خدمات ارائه شده'
  },
  timeliness: {
    label: 'سرعت',
    icon: Clock,
    description: 'سرعت انجام کار و تحویل'
  },
  professionalism: {
    label: 'حرفه‌ای بودن',
    icon: Shield,
    description: 'حرفه‌ای بودن و رفتار مناسب'
  }
};

const badgeTypes = {
  'verified': {
    label: 'تایید شده',
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  'top_rated': {
    label: 'برترین',
    icon: Crown,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100'
  },
  'fast_responder': {
    label: 'پاسخ سریع',
    icon: Clock,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  'high_quality': {
    label: 'کیفیت بالا',
    icon: Award,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  'frequent_user': {
    label: 'کاربر فعال',
    icon: Activity,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100'
  }
};

export function RatingSystem({
  userRating,
  ratings,
  onRateUser,
  onRateHelpful,
  onReportRating,
  onRespondToRating,
  className
}: RatingSystemProps) {
  const [isRatingDialogOpen, setIsRatingDialogOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [categoryRatings, setCategoryRatings] = useState({
    communication: 0,
    quality: 0,
    timeliness: 0,
    professionalism: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle rating submission
  const handleRatingSubmit = async () => {
    if (rating === 0) return;

    setIsSubmitting(true);
    try {
      await onRateUser({
        userId: 'current-user', // This should be dynamic
        userName: 'کاربر فعلی', // This should be dynamic
        targetUserId: userRating.userId,
        targetUserName: userRating.userName,
        targetUserAvatar: userRating.userAvatar,
        demandId: 'demand-id', // This should be dynamic
        demandTitle: 'عنوان نیازمندی', // This should be dynamic
        rating,
        comment: comment.trim(),
        categories: categoryRatings
      });

      setIsRatingDialogOpen(false);
      setRating(0);
      setComment('');
      setCategoryRatings({
        communication: 0,
        quality: 0,
        timeliness: 0,
        professionalism: 0
      });
    } catch (error) {
      console.error('Rating submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle helpful rating
  const handleHelpfulRating = (ratingId: string, helpful: boolean) => {
    onRateHelpful(ratingId, helpful);
  };

  // Handle rating report
  const handleRatingReport = (ratingId: string) => {
    const reason = prompt('دلیل گزارش:');
    if (reason) {
      onReportRating(ratingId, reason);
    }
  };

  // Format date
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get rating color
  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-yellow-600';
    if (rating >= 2.5) return 'text-orange-600';
    return 'text-red-600';
  };

  // Get rating label
  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return 'عالی';
    if (rating >= 3.5) return 'خوب';
    if (rating >= 2.5) return 'متوسط';
    if (rating >= 1.5) return 'ضعیف';
    return 'خیلی ضعیف';
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* User Rating Overview */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src={userRating.userAvatar} />
                <AvatarFallback className="text-lg">
                  {userRating.userName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  {userRating.userName}
                  {userRating.verified && (
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 me-1" />
                      تایید شده
                    </Badge>
                  )}
                </CardTitle>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className={cn("font-semibold", getRatingColor(userRating.averageRating))}>
                      {userRating.averageRating.toFixed(1)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      ({userRating.totalRatings} امتیاز)
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getRatingLabel(userRating.averageRating)}
                  </div>
                </div>
              </div>
            </div>
            
            <Dialog open={isRatingDialogOpen} onOpenChange={setIsRatingDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Star className="h-4 w-4 me-2" />
                  امتیاز دهید
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>امتیازدهی به {userRating.userName}</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                  {/* Overall Rating */}
                  <div className="space-y-2">
                    <Label>امتیاز کلی</Label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRating(star)}
                          className={cn(
                            "h-8 w-8 rounded-full transition-colors",
                            star <= rating 
                              ? "text-yellow-500" 
                              : "text-gray-300 hover:text-yellow-400"
                          )}
                        >
                          <Star className="h-6 w-6 fill-current" />
                        </button>
                      ))}
                      <span className="text-sm text-muted-foreground">
                        {rating > 0 && getRatingLabel(rating)}
                      </span>
                    </div>
                  </div>

                  {/* Category Ratings */}
                  <div className="space-y-4">
                    <Label>امتیاز جزئی</Label>
                    {Object.entries(ratingCategories).map(([key, category]) => {
                      const Icon = category.icon;
                      return (
                        <div key={key} className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{category.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {category.description}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onClick={() => setCategoryRatings(prev => ({
                                  ...prev,
                                  [key]: star
                                }))}
                                className={cn(
                                  "h-6 w-6 rounded-full transition-colors",
                                  star <= categoryRatings[key as keyof typeof categoryRatings]
                                    ? "text-yellow-500" 
                                    : "text-gray-300 hover:text-yellow-400"
                                )}
                              >
                                <Star className="h-4 w-4 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Comment */}
                  <div className="space-y-2">
                    <Label>نظر شما</Label>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="نظر خود را در مورد این کاربر بنویسید..."
                      className="min-h-[100px]"
                      dir="rtl"
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    onClick={handleRatingSubmit}
                    disabled={rating === 0 || isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? 'در حال ارسال...' : 'ارسال امتیاز'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Badges */}
          {userRating.badges.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">نشان‌ها</Label>
              <div className="flex flex-wrap gap-2">
                {userRating.badges.map((badge) => {
                  const badgeInfo = badgeTypes[badge as keyof typeof badgeTypes];
                  if (!badgeInfo) return null;
                  
                  const Icon = badgeInfo.icon;
                  return (
                    <Badge
                      key={badge}
                      variant="outline"
                      className={cn("flex items-center gap-1", badgeInfo.bgColor, badgeInfo.color)}
                    >
                      <Icon className="h-3 w-3" />
                      {badgeInfo.label}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {/* Category Ratings */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">امتیازهای جزئی</Label>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(userRating.categoryRatings).map(([key, rating]) => {
                const category = ratingCategories[key as keyof typeof ratingCategories];
                const Icon = category.icon;
                
                return (
                  <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{category.label}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className={cn("font-semibold", getRatingColor(rating))}>
                        {rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-semibold">{userRating.totalDemands}</div>
              <div className="text-xs text-muted-foreground">کل نیازمندی‌ها</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-semibold">{userRating.responseRate}%</div>
              <div className="text-xs text-muted-foreground">نرخ پاسخ</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-semibold">{userRating.completedDemands}</div>
              <div className="text-xs text-muted-foreground">تکمیل شده</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-semibold">{userRating.averageResponseTime}</div>
              <div className="text-xs text-muted-foreground">زمان پاسخ</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ratings List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">نظرات کاربران</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {ratings.length} نظر
            </span>
          </div>
        </div>

        {ratings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Star className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">هنوز نظری وجود ندارد</h3>
              <p className="text-muted-foreground text-center">
                اولین نفری باشید که به این کاربر امتیاز می‌دهد
              </p>
            </CardContent>
          </Card>
        ) : (
          ratings.map((rating) => (
            <Card key={rating.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={rating.userAvatar} />
                    <AvatarFallback>
                      {rating.userName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{rating.userName}</h4>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "h-4 w-4",
                              star <= rating.rating 
                                ? "text-yellow-500 fill-current" 
                                : "text-gray-300"
                            )}
                          />
                        ))}
                      </div>
                      <span className={cn("text-sm font-medium", getRatingColor(rating.rating))}>
                        {rating.rating.toFixed(1)}
                      </span>
                      {rating.verified && (
                        <Badge variant="outline" className="text-xs">
                          <CheckCircle className="h-3 w-3 me-1" />
                          تایید شده
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {rating.demandTitle}
                    </p>
                    
                    <p className="text-sm mb-3">{rating.comment}</p>
                    
                    {/* Category Ratings */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {Object.entries(rating.categories).map(([key, categoryRating]) => {
                        const category = ratingCategories[key as keyof typeof ratingCategories];
                        return (
                          <div key={key} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{category.label}</span>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-500" />
                              <span>{categoryRating.toFixed(1)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatDate(rating.timestamp)}</span>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleHelpfulRating(rating.id, true)}
                            className="flex items-center gap-1 hover:text-green-600"
                          >
                            <ThumbsUp className="h-3 w-3" />
                            <span>{rating.helpful}</span>
                          </button>
                        </div>
                        <button
                          onClick={() => handleRatingReport(rating.id)}
                          className="flex items-center gap-1 hover:text-red-600"
                        >
                          <Flag className="h-3 w-3" />
                          گزارش
                        </button>
                      </div>
                    </div>
                    
                    {/* Response */}
                    {rating.response && (
                      <div className="mt-3 p-3 rounded-lg bg-muted/50 border-r-2 border-primary">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{rating.targetUserName}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(rating.response.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm">{rating.response.comment}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
