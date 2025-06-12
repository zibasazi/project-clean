
import { MOCK_REQUESTS } from '@/lib/mock-requests';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CalendarDays, Tag, MessageSquareText } from 'lucide-react';
import { format } from 'date-fns';
import { faIR } from 'date-fns/locale';
import type { Metadata } from 'next';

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

  if (!request) {
    notFound(); 
  }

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
            <Button className="w-full h-11 text-base" disabled>
              تماس با درخواست‌دهنده (به زودی)
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

// Optional: For static generation, if IDs are known at build time
// export async function generateStaticParams() {
//   return MOCK_REQUESTS.map((request) => ({
//     id: request.id,
//   }));
// }
