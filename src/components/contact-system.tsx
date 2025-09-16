'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  User, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Send,
  Copy,
  ExternalLink,
  Shield,
  Star,
  Heart,
  Zap,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { cn } from '@/lib/utils';

interface ContactInfo {
  id: string;
  name: string;
  username?: string;
  avatar?: string;
  email?: string;
  phone?: string;
  rating: number;
  verified: boolean;
  location: string;
  joinDate: string;
  totalRequests: number;
  responseRate: number;
  averageResponseTime: string;
}

interface ContactRequest {
  id: string;
  demandId: string;
  demandTitle: string;
  supplierId: string;
  supplierName: string;
  message: string;
  contactMethod: 'chat' | 'phone' | 'email';
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  timestamp: number;
  responseTime?: number;
}

interface ContactSystemProps {
  demandId: string;
  demandTitle: string;
  supplierInfo: ContactInfo;
  onContactRequest: (request: Omit<ContactRequest, 'id' | 'timestamp'>) => void;
  className?: string;
}

export function ContactSystem({
  demandId,
  demandTitle,
  supplierInfo,
  onContactRequest,
  className
}: ContactSystemProps) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useToast();
  const { toast } = useToast();
  
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [contactMethod, setContactMethod] = useState<'chat' | 'phone' | 'email'>('chat');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle contact request
  const handleContactRequest = async () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }

    if (!message.trim()) {
      toast({
        title: "پیام خالی",
        description: "لطفاً پیام خود را وارد کنید.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const contactRequest: Omit<ContactRequest, 'id' | 'timestamp'> = {
        demandId,
        demandTitle,
        supplierId: supplierInfo.id,
        supplierName: supplierInfo.name,
        message: message.trim(),
        contactMethod,
        status: 'pending'
      };

      await onContactRequest(contactRequest);

      toast({
        title: "درخواست تماس ارسال شد",
        description: "درخواست شما با موفقیت ارسال شد و منتظر پاسخ عرضه‌کننده هستید.",
      });

      setIsContactDialogOpen(false);
      setMessage('');
    } catch (error) {
      toast({
        title: "خطا در ارسال درخواست",
        description: "مشکلی در ارسال درخواست تماس پیش آمد. لطفاً دوباره تلاش کنید.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Copy contact info
  const copyContactInfo = (info: string, type: string) => {
    navigator.clipboard.writeText(info);
    toast({
      title: "کپی شد",
      description: `${type} در کلیپ‌بورد کپی شد.`,
    });
  };

  // Get contact method icon
  const getContactMethodIcon = (method: string) => {
    switch (method) {
      case 'chat':
        return <MessageSquare className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'email':
        return <Mail className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  // Get contact method label
  const getContactMethodLabel = (method: string) => {
    switch (method) {
      case 'chat':
        return 'شروع چت';
      case 'phone':
        return 'تماس تلفنی';
      case 'email':
        return 'ارسال ایمیل';
      default:
        return 'تماس';
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Supplier Info Card */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                {supplierInfo.avatar ? (
                  <img 
                    src={supplierInfo.avatar} 
                    alt={supplierInfo.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6 text-primary" />
                )}
              </div>
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  {supplierInfo.name}
                  {supplierInfo.verified && (
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 me-1" />
                      تایید شده
                    </Badge>
                  )}
                </CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span>{supplierInfo.rating.toFixed(1)}</span>
                  <span>•</span>
                  <span>{supplierInfo.location}</span>
                </div>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">
              {supplierInfo.totalRequests} نیازمندی
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-semibold text-green-600">
                {supplierInfo.responseRate}%
              </div>
              <div className="text-xs text-muted-foreground">نرخ پاسخ</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-semibold text-blue-600">
                {supplierInfo.averageResponseTime}
              </div>
              <div className="text-xs text-muted-foreground">زمان پاسخ</div>
            </div>
          </div>

          {/* Contact Methods */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">روش‌های تماس:</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={contactMethod === 'chat' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setContactMethod('chat')}
                className="flex items-center gap-2"
              >
                <MessageSquare className="h-4 w-4" />
                چت
              </Button>
              <Button
                variant={contactMethod === 'phone' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setContactMethod('phone')}
                className="flex items-center gap-2"
              >
                <Phone className="h-4 w-4" />
                تماس
              </Button>
              <Button
                variant={contactMethod === 'email' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setContactMethod('email')}
                className="flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                ایمیل
              </Button>
            </div>
          </div>

          {/* Contact Info */}
          {(supplierInfo.email || supplierInfo.phone) && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">اطلاعات تماس:</Label>
              <div className="space-y-2">
                {supplierInfo.email && (
                  <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{supplierInfo.email}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyContactInfo(supplierInfo.email!, 'ایمیل')}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                {supplierInfo.phone && (
                  <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{supplierInfo.phone}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyContactInfo(supplierInfo.phone!, 'شماره تلفن')}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Contact Button */}
          <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full" size="lg">
                <MessageSquare className="h-5 w-5 me-2" />
                {getContactMethodLabel(contactMethod)}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {getContactMethodIcon(contactMethod)}
                  {getContactMethodLabel(contactMethod)}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Demand Info */}
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-sm font-medium mb-1">نیازمندی:</div>
                  <div className="text-sm text-muted-foreground">{demandTitle}</div>
                </div>

                {/* Message Input */}
                <div className="space-y-2">
                  <Label htmlFor="message">پیام شما:</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="پیام خود را برای عرضه‌کننده بنویسید..."
                    className="min-h-[100px]"
                    dir="rtl"
                  />
                </div>

                {/* Contact Method Info */}
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <p className="font-medium mb-1">نحوه تماس:</p>
                      <p>
                        {contactMethod === 'chat' && 'پیام شما از طریق چت ارسال خواهد شد.'}
                        {contactMethod === 'phone' && 'شماره تلفن شما به عرضه‌کننده ارسال خواهد شد.'}
                        {contactMethod === 'email' && 'ایمیل شما به عرضه‌کننده ارسال خواهد شد.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={handleContactRequest}
                    disabled={isSubmitting || !message.trim()}
                    className="flex-1"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white me-2" />
                        در حال ارسال...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 me-2" />
                        ارسال درخواست
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsContactDialogOpen(false)}
                  >
                    انصراف
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Contact Tips */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Zap className="h-5 w-5 text-green-600 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-semibold text-green-900 dark:text-green-100">
                نکات تماس موثر
              </h4>
              <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                <li>• نیازمندی خود را به صورت واضح و کامل توضیح دهید</li>
                <li>• بودجه تقریبی خود را ذکر کنید</li>
                <li>• زمان مورد نظر برای انجام کار را مشخص کنید</li>
                <li>• سوالات خود را به صورت منظم و واضح بپرسید</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
