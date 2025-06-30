
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, LayoutList, MapPin, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CATEGORIES } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES } from '@/lib/iran-locations';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function AdminSettingsPage() {
    const { toast } = useToast();

    const handleComingSoon = () => {
        toast({
            title: "قابلیت در حال توسعه",
            description: "این عملکرد نیازمند اتصال به پایگاه داده است و در نسخه‌های بعدی فعال خواهد شد.",
            variant: "default"
        });
    }

  return (
    <div dir="rtl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">تنظیمات پیشرفته</h1>
        <p className="text-muted-foreground">مدیریت کامل بخش‌های مختلف سامانه.</p>
      </header>

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="appearance"><Palette className="ms-2 h-4 w-4" />شخصی‌سازی ظاهر</TabsTrigger>
          <TabsTrigger value="categories"><LayoutList className="ms-2 h-4 w-4" />مدیریت دسته‌بندی‌ها</TabsTrigger>
          <TabsTrigger value="locations"><MapPin className="ms-2 h-4 w-4" />مدیریت موقعیت‌ها</TabsTrigger>
        </TabsList>
        
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>شخصی‌سازی ظاهر و رنگ‌بندی</CardTitle>
              <CardDescription>رنگ‌های اصلی قالب سایت را در اینجا مدیریت کنید.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>توجه</AlertTitle>
                  <AlertDescription>
                    این بخش یک پیش‌نمایش از قابلیت‌های آینده است. ذخیره تغییرات نیازمند اتصال به پایگاه داده می‌باشد.
                  </AlertDescription>
                </Alert>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">رنگ اصلی (Primary)</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: 'hsl(220 79% 66%)' }}></div>
                    <Input id="primary-color" defaultValue="220 79% 66%" disabled />
                  </div>
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="background-color">رنگ پس‌زمینه (Background)</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: 'hsl(208 100% 97%)' }}></div>
                    <Input id="background-color" defaultValue="208 100% 97%" disabled />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accent-color">رنگ تأکید (Accent)</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: 'hsl(271 76% 54%)' }}></div>
                    <Input id="accent-color" defaultValue="271 76% 54%" disabled />
                  </div>
                </div>
              </div>
              <div className="pt-4">
                 <Button onClick={handleComingSoon}>ذخیره تغییرات</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>مدیریت دسته‌بندی‌ها</CardTitle>
              <CardDescription>دسته‌بندی‌ها، زیردسته‌ها و فیلدهای مربوط به هرکدام را مدیریت کنید.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>توجه</AlertTitle>
                  <AlertDescription>
                    این جدول فقط برای نمایش است. مدیریت کامل (افزودن، ویرایش، حذف) در آینده فعال خواهد شد.
                  </AlertDescription>
                </Alert>
                <div className="flex justify-end">
                    <Button onClick={handleComingSoon}>افزودن دسته‌بندی جدید</Button>
                </div>
                <Accordion type="multiple" className="w-full border rounded-lg px-4">
                    {CATEGORIES.map((cat) => (
                        <AccordionItem value={cat.value} key={cat.value}>
                            <AccordionTrigger className="hover:no-underline">
                                <div className="flex items-center justify-between w-full">
                                    <span className="font-semibold text-lg">{cat.label}</span>
                                    <Badge variant="secondary">{cat.subCategories?.length || 0} زیردسته</Badge>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                {cat.subCategories && cat.subCategories.length > 0 ? (
                                    <Accordion type="multiple" className="w-full px-4">
                                        {cat.subCategories.map(subCat => (
                                            <AccordionItem value={subCat.value} key={subCat.value}>
                                                <AccordionTrigger className="hover:no-underline text-base py-3">
                                                    {subCat.label}
                                                </AccordionTrigger>
                                                <AccordionContent className="px-4 py-2 bg-muted/30 rounded-md">
                                                    <p className="font-semibold mb-2">فیلدهای اختصاصی:</p>
                                                    {subCat.specificFields && subCat.specificFields.length > 0 ? (
                                                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                                            {subCat.specificFields.map(field => <li key={field.name}>{field.label} ({field.name})</li>)}
                                                        </ul>
                                                    ) : <p className="text-sm text-muted-foreground">فیلد اختصاصی ندارد.</p>}
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                ) : (
                                    <div className="px-4 py-2 bg-muted/30 rounded-md">
                                        <p className="font-semibold mb-2">فیلدهای اختصاصی:</p>
                                        {cat.specificFields && cat.specificFields.length > 0 ? (
                                             <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                                {cat.specificFields.map(field => <li key={field.name}>{field.label} ({field.name})</li>)}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">زیردسته یا فیلد اختصاصی ندارد.</p>
                                        )}
                                    </div>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="locations">
          <Card>
            <CardHeader>
              <CardTitle>مدیریت موقعیت‌ها</CardTitle>
              <CardDescription>استان‌ها و شهرهای سامانه را مدیریت کنید.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>توجه</AlertTitle>
                  <AlertDescription>
                    این بخش فقط برای نمایش است. مدیریت کامل در آینده فعال خواهد شد.
                  </AlertDescription>
                </Alert>
                <div className="flex justify-end">
                    <Button onClick={handleComingSoon}>افزودن استان/شهر جدید</Button>
                </div>
                <Accordion type="multiple" className="w-full">
                    {IRAN_PROVINCES_CITIES.map((province) => (
                        <AccordionItem value={province.name} key={province.name}>
                        <AccordionTrigger className="py-3 px-4 hover:no-underline bg-muted/50 rounded-md">
                            <div className="flex items-center justify-between w-full">
                                <span>{province.name}</span>
                                <Badge variant="secondary">{province.cities.length} شهر</Badge>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                {province.cities.map((city) => (
                                    <div key={city.name} className="text-sm p-2 rounded-md bg-muted/20">
                                        {city.name}
                                    </div>
                                ))}
                            </div>
                        </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
