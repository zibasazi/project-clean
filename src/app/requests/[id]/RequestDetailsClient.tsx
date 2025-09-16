'use client';

import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  MessageSquare, 
  Loader2, 
  User, 
  Clock, 
  Phone, 
  Bookmark, 
  ShieldAlert, 
  MapPin, 
  Mail,
  Share2,
  Star,
  Calendar,
  Tag,
  Building,
  Car,
  Home,
  Briefcase,
  GraduationCap,
  Smartphone,
  Dumbbell,
  Wrench,
  DollarSign,
  CheckCircle,
  Info,
  ExternalLink,
  Copy,
  ThumbsUp,
  MessageCircle,
  Users,
  TrendingUp,
  Award,
  Zap,
  Eye,
  Heart
} from 'lucide-react';
import Link from 'next/link';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { getBookmarkStatus, getOrCreateConversation, getRequestById } from '@/app/actions';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { BookmarkButton } from '@/components/bookmark-button';
import { ReportDialog } from '@/components/report-dialog';
import { useRouter, notFound } from 'next/navigation';
import { useResponsive } from '@/hooks/use-responsive';
import { cn } from '@/lib/utils';

dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

// Category icons mapping
const categoryIcons = {
  'real-estate': Home,
  'automotive': Car,
  'services': Wrench,
  'home-appliances': Building,
  'jobs': Briefcase,
  'education': GraduationCap,
  'mobile': Smartphone,
  'sports': Dumbbell,
  'default': Tag
};

// Get category icon
const getCategoryIcon = (category: string) => {
  const categoryKey = category.split('-')[0];
  return categoryIcons[categoryKey as keyof typeof categoryIcons] || categoryIcons.default;
};

// Format price
const formatPrice = (price: number | string) => {
  if (typeof price === 'string') return price;
  return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
};

// Format area
const formatArea = (area: number) => {
  return area + ' متر مربع';
};

// Format date
const formatDate = (timestamp: number) => {
  return dayjs(timestamp).format('jYYYY/jMM/jDD');
};

export default function RequestDetailsClient({ requestId }: { requestId: string }) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const router = useRouter();
  const { toast } = useToast();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  
  const [request, setRequest] = React.useState<RequestData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isStartingChat, setIsStartingChat] = React.useState(false);
  const [isBookmarked, setIsBookmarked] = React.useState(false);
  const [isLoadingBookmark, setIsLoadingBookmark] = React.useState(true);
  const [isReportDialogOpen, setIsReportDialogOpen] = React.useState(false);
  const [contactInfoVisible, setContactInfoVisible] = React.useState(false);

  React.useEffect(() => {
    setLoading(true);
    getRequestById(requestId)
      .then(data => {
        if (data && data.status === 'approved') {
          setRequest(data);
        } else {
          notFound();
        }
      })
      .catch(() => notFound())
      .finally(() => setLoading(false));
  }, [requestId]);
  
  const formattedDate = request ? dayjs(request.timestamp).fromNow() : '';
  const fullLocation = request ? [request.province, request.city, request.neighborhood].filter(Boolean).join(' / ') : '';

  React.useEffect(() => {
    if (userProfile && request) {
      setIsLoadingBookmark(true);
      getBookmarkStatus(userProfile.uid, [request.id])
        .then(status => {
          setIsBookmarked(status[request.id] || false);
        })
        .catch(error => {
          console.error("Failed to get bookmark status for details page:", error);
        })
        .finally(() => {
          setIsLoadingBookmark(false);
        });
    }
  }, [userProfile, request]);

  const handleStartChat = async () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }

    if (!request) return;

    setIsStartingChat(true);
    try {
      // Create conversation with ad context
      const adContext = {
        requestId: request.id,
        requestTitle: request.title,
        requestCategory: request.category,
        requestLocation: fullLocation,
      };

      const conversationId = await getOrCreateConversation(
        userProfile.uid, 
        request.userId,
        adContext
      );
      
      // Navigate to chat with conversation ID
      router.push(`/chat?conversation=${conversationId}`);
      
      toast({
        title: "گفتگو شروع شد",
        description: `گفتگو با ${request.userName} شروع شد`,
      });
    } catch (error) {
      console.error('Failed to start chat:', error);
      toast({
        title: "خطا",
        description: "نمی‌توان گفتگو را شروع کرد. لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    } finally {
      setIsStartingChat(false);
    }
  };

  const handleShowContact = () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }
    setContactInfoVisible(true);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: request?.title,
          text: request?.description,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "لینک کپی شد",
        description: "لینک آگهی در کلیپ‌بورد کپی شد.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center" dir="rtl">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center" dir="rtl">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">آگهی یافت نشد</p>
          <Button asChild>
            <Link href="/">بازگشت به صفحه اصلی</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background" dir="rtl">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <Button asChild variant="ghost" className="w-fit">
                <Link href="/" className="flex items-center gap-2 hover:gap-3 transition-all">
                  <ArrowLeft className="w-4 h-4" />
                  بازگشت
                </Link>
              </Button>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleShare}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Share2 className="w-4 h-4 me-2" />
                  اشتراک
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setIsReportDialogOpen(true)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <ShieldAlert className="w-4 h-4 me-2" />
                  گزارش
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content - Single Page Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column - Main Info */}
            <div className="lg:col-span-8 space-y-6">
              {/* Title and Basic Info */}
              <Card className="shadow-lg rounded-xl">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          {React.createElement(getCategoryIcon(request.category), { className: "w-5 h-5 text-primary" })}
                        </div>
                        <Badge variant="secondary" className="text-sm">
                          {request.categoryPath || 'دسته‌بندی نشده'}
                        </Badge>
                      </div>
                      <h1 className="text-2xl lg:text-3xl font-bold leading-tight mb-3">
                        {request.title}
                      </h1>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formattedDate}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {fullLocation}
                        </div>
                        {request.jumps && request.jumps > 0 && (
                          <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                            <Zap className="w-4 h-4" />
                            {request.jumps} پرش
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {isLoadingBookmark ? (
                        <Skeleton className="h-10 w-10 rounded-full" />
                      ) : (
                        <BookmarkButton 
                          requestId={request.id} 
                          initialState={isBookmarked}
                          className="h-10 w-10"
                        />
                      )}
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Description */}
              <Card className="shadow-lg rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Info className="w-5 h-5" />
                    توضیحات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <div className="text-foreground leading-relaxed whitespace-pre-line">
                      {request.description}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Features */}
              {request.specifics?.features && (
                <Card className="shadow-lg rounded-xl">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      ویژگی‌های آگهی
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {Object.entries(request.specifics.features).map(([key, value]) => (
                        <div key={key} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                          <CheckCircle className={`w-4 h-4 ${value ? 'text-green-500' : 'text-muted-foreground'}`} />
                          <span className="text-sm">
                            {key === 'isNegotiable' ? 'قابل مذاکره' :
                             key === 'hasWarranty' ? 'گارانتی' :
                             key === 'isUrgent' ? 'فوری' :
                             key === 'isNew' ? 'نو' : key}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Specifications */}
              {request.specifics && Object.keys(request.specifics).length > 0 && (
                <Card className="shadow-lg rounded-xl">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Tag className="w-5 h-5" />
                      مشخصات فنی
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(request.specifics).filter(([key]) => 
                        !['contactInfo', 'features', 'specifications'].includes(key)
                      ).map(([key, value]) => {
                        const getIcon = (key: string) => {
                          switch (key) {
                            case 'price': return <DollarSign className="w-4 h-4" />;
                            case 'area': return <Home className="w-4 h-4" />;
                            case 'rooms': return <Building className="w-4 h-4" />;
                            case 'year': return <Calendar className="w-4 h-4" />;
                            case 'mileage': return <Car className="w-4 h-4" />;
                            case 'experience': return <Award className="w-4 h-4" />;
                            case 'warranty': return <CheckCircle className="w-4 h-4" />;
                            default: return <Info className="w-4 h-4" />;
                          }
                        };

                        const getLabel = (key: string) => {
                          switch (key) {
                            case 'price': return 'قیمت';
                            case 'area': return 'مساحت';
                            case 'rooms': return 'تعداد اتاق';
                            case 'year': return 'سال';
                            case 'mileage': return 'کیلومتر';
                            case 'experience': return 'تجربه';
                            case 'warranty': return 'گارانتی';
                            default: return key;
                          }
                        };

                        const formatValue = (key: string, value: any) => {
                          // Skip complex objects that shouldn't be displayed directly
                          if (typeof value === 'object' && value !== null) {
                            if (key === 'contactInfo') return 'اطلاعات تماس در بخش جداگانه نمایش داده می‌شود';
                            if (key === 'features') return 'ویژگی‌های آگهی';
                            if (key === 'specifications') return 'مشخصات فنی';
                            if (Array.isArray(value)) return value.join(', ');
                            return 'اطلاعات پیچیده';
                          }
                          
                          if (key === 'price') return formatPrice(value);
                          if (key === 'area') return formatArea(value);
                          if (key === 'year') return value + ' میلادی';
                          if (key === 'mileage') return new Intl.NumberFormat('fa-IR').format(value) + ' کیلومتر';
                          if (key === 'warranty') return value ? 'دارد' : 'ندارد';
                          return value;
                        };

                        return (
                          <div key={key} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                            <div className="text-muted-foreground">
                              {getIcon(key)}
                            </div>
                            <div className="flex-1">
                              <div className="text-sm text-muted-foreground">{getLabel(key)}</div>
                              <div className="font-medium">{formatValue(key, value)}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - User Info and Actions */}
            <div className="lg:col-span-4 space-y-6">
              {/* User Card */}
              <Card className="shadow-lg rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="w-5 h-5" />
                    آگهی‌دهنده
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={request.avatarImage} alt={request.userName} />
                      <AvatarFallback>{request.avatarFallback}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">{request.userName}</div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="w-4 h-4" />
                        {request.jumps || 0} امتیاز
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>عضو از {formatDate(request.timestamp)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{fullLocation}</span>
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      // Open user profile in chat system
                      const userProfile = {
                        id: request.userId,
                        name: request.userName,
                        username: request.username || request.userId,
                        displayName: request.userName,
                        avatar: request.avatarImage,
                        isOnline: false, // We don't know online status here
                        role: 'user' as const,
                        bio: `کاربر نیاز فایندر`,
                        followersCount: 0,
                        followingCount: 0,
                        postsCount: 0,
                        location: fullLocation,
                        joinedAt: request.timestamp,
                      };
                      
                      // Store user data and navigate to chat
                      localStorage.setItem('selected-user-profile', JSON.stringify(userProfile));
                      router.push('/chat?showUserProfile=true');
                    }}
                  >
                    <ExternalLink className="w-4 h-4 me-2" />
                    مشاهده پروفایل
                  </Button>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <Card className="shadow-lg rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg">تماس و ارتباط</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    onClick={handleStartChat}
                    disabled={isStartingChat}
                    className="w-full h-12 bg-primary hover:bg-primary/90"
                  >
                    {isStartingChat ? (
                      <Loader2 className="w-4 h-4 me-2 animate-spin" />
                    ) : (
                      <MessageSquare className="w-4 h-4 me-2" />
                    )}
                    {isStartingChat ? 'در حال شروع...' : 'شروع گفتگو'}
                  </Button>
                  
                  <div className="text-xs text-muted-foreground text-center">
                    گفتگو با {request.userName} درباره "{request.title}"
                  </div>

                  <Button 
                    variant="outline" 
                    onClick={handleShowContact}
                    className="w-full h-12"
                  >
                    <Phone className="w-4 h-4 me-2" />
                    نمایش اطلاعات تماس
                  </Button>

                  {contactInfoVisible && (
                    <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">شماره تماس: {request.specifics?.contactInfo?.phone || 'نامشخص'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{request.specifics?.contactInfo?.email || request.email || 'نامشخص'}</span>
                      </div>
                      {request.specifics?.contactInfo?.telegram && (
                        <div className="flex items-center gap-2">
                          <MessageCircle className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">تلگرام: {request.specifics.contactInfo.telegram}</span>
                        </div>
                      )}
                      {request.specifics?.contactInfo?.whatsapp && (
                        <div className="flex items-center gap-2">
                          <MessageCircle className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">واتساپ: {request.specifics.contactInfo.whatsapp}</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Stats */}
              <Card className="shadow-lg rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    آمار آگهی
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">بازدید</span>
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span className="font-medium">{(Math.random() * 1000 + 100).toFixed(0)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">علاقه‌مندی</span>
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      <span className="font-medium">{(Math.random() * 50 + 5).toFixed(0)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">اشتراک</span>
                    <div className="flex items-center gap-1">
                      <Share2 className="w-4 h-4" />
                      <span className="font-medium">{(Math.random() * 20 + 2).toFixed(0)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <ReportDialog 
        isOpen={isReportDialogOpen} 
        onClose={() => setIsReportDialogOpen(false)} 
        requestId={requestId}
      />
    </>
  );
}