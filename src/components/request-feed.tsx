
"use client";

import * as React from 'react';
import { MOCK_REQUESTS, type MockRequest } from '@/lib/mock-requests';
import { RequestMessageItem } from '@/components/request-message-item';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SendHorizonal, Search } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from './ui/card';

export function RequestFeed() {
  const [requests, setRequests] = React.useState<MockRequest[]>(MOCK_REQUESTS);
  const [searchTerm, setSearchTerm] = React.useState('');
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Auto-scroll to bottom when new messages are added (simulated)
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [requests]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const filteredRequests = requests.filter(req => 
    req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto bg-background dark:bg-card shadow-xl rounded-lg overflow-hidden my-0 sm:my-4">
      <header className="p-4 border-b border-border bg-card dark:bg-muted/20 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="text-center flex-1">
            <h1 className="text-xl font-bold text-primary">NiazFinder</h1>
            <p className="text-xs text-muted-foreground">نیازهای دیگران را مشاهده کنید</p>
          </div>
        </div>
        <div className="mt-3 relative">
          <Search className="absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ltr:left-3 rtl:right-3" />
          <Input
            type="text"
            placeholder="جستجو در نیازها..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full h-10 rounded-lg border-border focus-visible:ring-primary/50 text-sm ltr:pl-10 ltr:pr-3 rtl:pr-10 rtl:pl-3"
          />
        </div>
      </header>

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {filteredRequests.length > 0 ? (
            filteredRequests.map((req) => (
              <RequestMessageItem key={req.id} request={req} />
            ))
          ) : (
             <Card className="mt-10 text-center p-6 bg-card border-border/50 rounded-xl shadow-sm">
                <CardHeader>
                  <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <CardTitle className="text-xl font-semibold text-foreground">نیازی مطابق با جستجوی شما یافت نشد</CardTitle>
                  <CardDescription className="text-muted-foreground mt-1">
                    عبارت جستجوی خود را تغییر دهید یا جستجو را پاک کنید تا همه‌ی نیازها نمایش داده شوند.
                  </CardDescription>
                </CardHeader>
              </Card>
          )}
        </div>
      </ScrollArea>

      <footer className="p-4 border-t border-border bg-card dark:bg-muted/20 sticky bottom-0 z-10">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Input 
            type="text" 
            placeholder="ثبت درخواست جدید شما (به زودی...)" 
            className="flex-1 h-10 rounded-lg text-sm" 
            disabled 
          />
          <Button type="submit" size="icon" className="bg-accent hover:bg-accent/90 rounded-lg" disabled>
            <SendHorizonal className="h-5 w-5 text-accent-foreground" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
