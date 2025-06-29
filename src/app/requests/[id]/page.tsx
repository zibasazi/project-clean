
'use client';

import { MOCK_REQUESTS } from '@/lib/mock-requests';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CalendarDays, Tag, MessageSquareText, Phone, Send } from 'lucide-react';
import { format } from 'date-fns';
import { faIR } from 'date-fns/locale';
import type { Metadata } from 'next';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription as DialogDescriptionComponent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const request = MOCK_REQUESTS.find(req => req.id === params.id);
  if (!request) {
    return {
      title: 'درخواست یافت نشد - NiazFinder',
    }
  }
  const title = request.description.split('\n')[0];
  return {
    title: `جزئیات: ${title.substring(0, 40)}... - NiazFinder`,
    description: request.description.substring(0, 150) + "..."
  }
}

export default function RequestDetailPage({ params }: { params: { id: string } }) {
  const request = MOCK_REQUESTS.find(req => req.id === params.id);
  const { toast } = useToast();
  const [offerText, setOfferText] = useState('');

  if (!request) {
    notFound(); 
  }

  const handleSendOffer = () => {
    if (offerText.trim().length < 10) {
        toast({
            title: "خطا",
            description: "متن پیشنهاد شما باید حداقل ۱۰ کاراکتر باشد.",
            variant: "destructive",
        });
        return;
    }
    
    toast({
        title: "پیشنهاد شما ارسال شد!",
        description: "پیشنهاد شما با موفقیت برای درخواست‌دهنده ارسال گردید.",
    });

    setOfferText(''); 
  };

  const title = request.description.split('\n')[0];
  const formattedTimestamp = format(new Date(request.timestamp), "d MMMM yyyy '، ساعت' HH:mm", { locale: faIR });

  return (
    <div className="min-h-screen bg-muted/20 dark:bg-background py-6 sm:py-8 px-4 flex flex-col items-center" dir="rtl">
      <Card className="w-full max-w-3xl shadow-xl rounded-xl overflow-hidden border-border/50">
        <CardHeader className="bg-card dark:bg-muted/20 p-5 sm:p-6 border-b">
          <div className="mb-4">
            <Link href="/" className="inline-flex items-center text-sm text-primary hover:text-primary/80 transition-colors">
              <ArrowLeft className="h-4 w-4 me-2" />
              بازگشت به لیست نیازها
            </Link>
          </div>
          <div className="flex items-center text-xs text-muted-foreground mb-1.5">
            <Tag className="h-3.5 w-3.5 me-2 text-primary" />
            <span>{request.category}</span>
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold text-foreground leading-tight">{title}</CardTitle>
          <div className="flex items-center text-xs text-muted-foreground mt-2">
            <CalendarDays className="h-3.5 w-3.5 me-2" />
            <span>ارسال شده در: {formattedTimestamp}</span>
          </div>
          {request.isOwnRequest && (
            <div className="mt-3 text-xs text-accent-foreground bg-accent/80 px-2 py-1 rounded-md inline-block">این درخواست توسط شما ثبت شده است.</div>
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
        </CardContent>
        {!request.isOwnRequest && (
          <CardFooter className="p-5 sm:p-6 bg-muted/10 dark:bg-muted/20 border-t">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full h-11 text-base">
                  <Send className="w-5 h-5 me-2" />
                  ارسال پیشنهاد و اطلاعات تماس
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-xl">ارسال پیشنهاد به "{request.userName}"</DialogTitle>
                  <DialogDescriptionComponent>
                    می‌توانید پیشنهاد خود را در کادر زیر بنویسید و ارسال کنید.
                  </DialogDescriptionComponent>
                </DialogHeader>
                <div className="py-4 space-y-4">
                  <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <h4 className="font-semibold text-base mb-2 flex items-center">
                      <Phone className="w-4 h-4 me-2 text-primary" />
                      اطلاعات تماس (نمونه)
                    </h4>
                    <p className="text-sm text-foreground">شماره تماس: <span className="font-mono" dir="ltr">0912 345 6789</span></p>
                    <p className="text-xs text-muted-foreground mt-1">برای مشاهده اطلاعات واقعی، ابتدا وارد حساب کاربری خود شوید.</p>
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
                    <Button type="button" variant="secondary">انصراف</Button>
                  </DialogClose>
                   <DialogClose asChild>
                      <Button onClick={handleSendOffer}>
                        <Send className="w-4 h-4 me-2" />
                        ارسال پیشنهاد
                      </Button>
                    </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

// For static generation: pre-render all mock request detail pages at build time
export async function generateStaticParams() {
  return MOCK_REQUESTS.map((request) => ({
    id: request.id,
  }));
}
