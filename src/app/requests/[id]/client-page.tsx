
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  CalendarDays,
  Tag,
  MessageSquareText,
  Phone,
  Send,
  ListChecks,
} from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import 'dayjs/locale/fa';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { AuthModal } from '@/components/auth-modal';
import { useAuth } from '@/hooks/useAuth';
import type { Request as RequestData } from '@/lib/mock-requests';
import { CATEGORIES, FormFieldDefinition } from '@/lib/constants';

dayjs.extend(jalaliday);

interface RequestDetailClientPageProps {
  initialRequest: RequestData;
}

export function RequestDetailClientPage({
  initialRequest,
}: RequestDetailClientPageProps) {
  const { user } = useAuth();
  const [request] = useState(initialRequest); // Data is now passed as a prop
  const [formattedTimestamp, setFormattedTimestamp] = useState<string | null>(
    null
  );
  const { toast } = useToast();
  const [offerText, setOfferText] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOfferDialogOpen, setIsOfferDialogOpen] = useState(false);

  const isOwnRequest = user && request?.userId === user.uid;

  useEffect(() => {
    if (request?.timestamp) {
      try {
        const date = new Date(request.timestamp); // Use the number timestamp
        const jDay = dayjs(date).calendar('jalali').locale('fa');
        const formattedDate = jDay.format('D MMMM YYYY');
        const formattedTime = jDay.format('HH:mm');
        setFormattedTimestamp(`${formattedDate}، ساعت ${formattedTime}`);
      } catch (e) {
        console.error('Error formatting date:', e);
        setFormattedTimestamp('تاریخ نامعتبر');
      }
    }
  }, [request]);

  const allSpecifics = useMemo(() => {
    if (!request.specifics) return [];

    const path = request.category.split(' > ');
    const mainCat = CATEGORIES.find(c => c.label === path[0]);
    if (!mainCat) return [];

    let fields: FormFieldDefinition[] = [];
    if (path.length > 1) {
        const subCat = mainCat.subCategories?.find(sc => sc.label === path[1]);
        fields = subCat?.specificFields || [];
    } else {
        fields = mainCat.specificFields || [];
    }
    
    // Also consider general budget field if it exists
    if (request.specifics.budget) {
      fields.push({ name: 'budget', label: 'بودجه مدنظر', type: 'text' });
    }

    if (!fields) return [];
    
    const fieldMap = new Map(fields.map(f => [f.name, {label: f.label, options: f.options}]));

    return Object.entries(request.specifics)
        .map(([key, value]) => {
            if (!value || !fieldMap.has(key)) return null;

            const fieldInfo = fieldMap.get(key)!;
            let displayValue = value;
            
            if (fieldInfo.options) {
                const option = fieldInfo.options.find(opt => opt.value === value);
                if(option) displayValue = option.label;
            }

            return {
                label: fieldInfo.label,
                value: displayValue
            };
        })
        .filter(Boolean) as { label: string, value: string }[];
  }, [request.specifics, request.category]);


  const handleOfferButtonClick = () => {
    if (!user) {
      setIsAuthModalOpen(true);
    } else {
      setIsOfferDialogOpen(true);
    }
  };

  const handleSendOffer = () => {
    if (offerText.trim().length < 10) {
      toast({
        title: 'خطا',
        description: 'متن پیشنهاد شما باید حداقل ۱۰ کاراکتر باشد.',
        variant: 'destructive',
      });
      return;
    }

    // This part will be connected to a database later
    toast({
      title: 'پیشنهاد شما ارسال شد!',
      description: 'پیشنهاد شما با موفقیت برای درخواست‌دهنده ارسال گردید.',
    });

    setOfferText('');
    setIsOfferDialogOpen(false);
  };

  const title = request.description.split('\n')[0];

  return (
    <>
      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
      <div
        className="min-h-screen bg-muted/20 dark:bg-background py-6 sm:py-8 px-4 flex flex-col items-center"
        dir="rtl"
      >
        <Card className="w-full max-w-3xl shadow-xl rounded-xl overflow-hidden border-border/50">
          <CardHeader className="bg-card dark:bg-muted/20 p-5 sm:p-6 border-b">
            <div className="mb-4">
              <Link
                href="/"
                className="inline-flex items-center text-sm text-primary hover:text-primary/80 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 me-2" />
                بازگشت به لیست نیازها
              </Link>
            </div>
            <div className="flex items-center text-xs text-muted-foreground mb-1.5">
              <Tag className="h-3.5 w-3.5 me-2 text-primary" />
              <span>{request.category}</span>
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
              {title}
            </CardTitle>
            <div className="flex items-center text-xs text-muted-foreground mt-2">
              <CalendarDays className="h-3.5 w-3.5 me-2" />
              <span>ارسال شده در: {formattedTimestamp || '...'}</span>
            </div>
            {isOwnRequest && (
              <div className="mt-3 text-xs text-accent-foreground bg-accent/80 px-2 py-1 rounded-md inline-block">
                این درخواست توسط شما ثبت شده است.
              </div>
            )}
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold mb-3 text-foreground flex items-center">
              <MessageSquareText className="h-4 sm:h-5 w-4 sm:w-5 me-2 text-primary" />
              جزئیات کامل درخواست:
            </h3>
            <p className="text-sm sm:text-base text-foreground/80 dark:text-foreground/70 whitespace-pre-line leading-relaxed">
              {request.description}
            </p>

            {allSpecifics.length > 0 && (
              <>
                <Separator className="my-6" />
                <h3 className="text-base sm:text-lg font-semibold mb-4 text-foreground flex items-center">
                  <ListChecks className="h-4 sm:h-5 w-4 sm:w-5 me-2 text-primary" />
                  مشخصات تکمیلی:
                </h3>
                <ul className="space-y-2 text-sm text-foreground/90">
                  {allSpecifics.map(({ label, value }) => (
                    <li key={label} className="flex justify-between items-center p-3 rounded-lg bg-muted/40">
                      <strong className="font-medium text-muted-foreground">{label}:</strong>
                      <span className="font-semibold">{value}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

          </CardContent>
          {!isOwnRequest && (
            <CardFooter className="p-5 sm:p-6 bg-muted/10 dark:bg-muted/20 border-t">
              <Button
                className="w-full h-11 text-base"
                onClick={handleOfferButtonClick}
              >
                <Send className="w-5 h-5 me-2" />
                ارسال پیشنهاد و اطلاعات تماس
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
      <Dialog open={isOfferDialogOpen} onOpenChange={setIsOfferDialogOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              ارسال پیشنهاد به "{request.userName}"
            </DialogTitle>
            <DialogDescription>
              می‌توانید پیشنهاد خود را در کادر زیر بنویسید و ارسال کنید.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <h4 className="font-semibold text-base mb-2 flex items-center">
                <Phone className="w-4 h-4 me-2 text-primary" />
                اطلاعات تماس
              </h4>
              {user ? (
                <>
                  <p className="text-sm text-foreground">
                    شماره تماس شما:{' '}
                    <span className="font-mono" dir="ltr">
                      {user.phoneNumber || 'ثبت نشده'}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    این اطلاعات پس از ارسال پیشنهاد برای درخواست‌دهنده نمایش داده
                    می‌شود.
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  برای مشاهده اطلاعات تماس، ابتدا وارد حساب کاربری خود شوید.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="offer-message">متن پیشنهاد شما</Label>
              <Textarea
                id="offer-message"
                placeholder="سلام، من می‌توانم این نیاز شما را برآورده کنم..."
                className="min-h-[120px]"
                value={offerText}
                onChange={(e) => setOfferText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                انصراف
              </Button>
            </DialogClose>
            <Button onClick={handleSendOffer}>
              <Send className="w-4 h-4 me-2" />
              ارسال پیشنهاد
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
