
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, LayoutList, MapPin, AlertCircle, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CATEGORIES, type Category as CategoryType } from '@/lib/constants';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


// New component for the category management UI, inspired by WordPress
function CategoryManagement() {
    const { toast } = useToast();

    const handleAction = () => {
        toast({
            title: "قابلیت در حال توسعه",
            description: "مدیریت دسته‌بندی‌ها به زودی از طریق پایگاه داده فعال خواهد شد.",
            variant: "default"
        });
    }

    // Flatten categories for the parent dropdown selection
    const flatCategories = React.useMemo(() => {
        const categories: { label: string, value: string }[] = [];
        CATEGORIES.forEach(cat => {
            categories.push({ label: cat.label, value: cat.value });
            if (cat.subCategories) {
                cat.subCategories.forEach(sub => {
                    categories.push({ label: `— ${sub.label}`, value: sub.value });
                });
            }
        });
        return categories;
    }, []);

    // Render categories and their subcategories in table rows
    const renderCategoryRows = (categories: CategoryType[]) => {
        const rows: React.ReactNode[] = [];
        categories.forEach(cat => {
            rows.push(
                <TableRow key={cat.value}>
                    <TableCell className="font-semibold">{cat.label}</TableCell>
                    <TableCell className="text-left" dir="ltr">{cat.value}</TableCell>
                    <TableCell className="text-left">
                        <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={handleAction} title="ویرایش"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={handleAction} title="حذف"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </TableCell>
                </TableRow>
            );
            if (cat.subCategories) {
                cat.subCategories.forEach(sub => {
                    rows.push(
                        <TableRow key={sub.value}>
                            <TableCell className="ps-8">— {sub.label}</TableCell>
                            <TableCell className="text-left" dir="ltr">{sub.value}</TableCell>
                            <TableCell className="text-left">
                                <div className="flex items-center justify-end gap-2">
                                     <Button variant="ghost" size="icon" onClick={handleAction} title="ویرایش"><Edit className="h-4 w-4" /></Button>
                                     <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={handleAction} title="حذف"><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    );
                });
            }
        });
        return rows;
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <CardHeader>
                        <CardTitle>افزودن دسته‌بندی جدید</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="cat-name">نام</Label>
                            <Input id="cat-name" placeholder="مثلاً: تکنولوژی" />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="cat-slug">نامک (Slug)</Label>
                            <Input id="cat-slug" placeholder="مثلاً: technology" />
                             <p className="text-xs text-muted-foreground pt-1">نامک نسخه لاتین و مناسب برای آدرس اینترنتی است.</p>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="cat-parent">دسته والد</Label>
                            <Select dir="rtl">
                                <SelectTrigger id="cat-parent">
                                    <SelectValue placeholder="انتخاب کنید..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">بدون والد (دسته‌بندی اصلی)</SelectItem>
                                    {flatCategories.map(cat => (
                                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cat-desc">توضیحات</Label>
                            <Textarea id="cat-desc" placeholder="توضیحات کوتاه در مورد این دسته‌بندی..." />
                        </div>
                        <Button className="w-full" onClick={handleAction}>افزودن دسته‌بندی</Button>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle>لیست دسته‌بندی‌ها</CardTitle>
                        <CardDescription>دسته‌بندی‌ها و زیردسته‌های فعلی سامانه.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Alert className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>توجه</AlertTitle>
                            <AlertDescription>
                                این جدول فقط برای نمایش ساختار فعلی است. مدیریت کامل (افزودن، ویرایش و حذف) به زودی فعال خواهد شد.
                            </AlertDescription>
                         </Alert>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>نام</TableHead>
                                    <TableHead>نامک (Slug)</TableHead>
                                    <TableHead className="text-left">عملیات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {renderCategoryRows(CATEGORIES)}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}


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

      <Tabs defaultValue="categories" className="w-full">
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
          <CategoryManagement />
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
