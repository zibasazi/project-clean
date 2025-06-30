
'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, LayoutList, MapPin, AlertCircle, Trash2, Edit, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { 
  getCategories, 
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/app/actions';
import type { Category } from '@/lib/constants';

// Schema for the form
const categoryFormSchema = z.object({
  name: z.string().min(1, 'نام الزامی است.'),
  slug: z.string().min(1, 'نامک الزامی است.').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'نامک باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد.'),
  parentId: z.string().optional(),
  description: z.string().optional(),
});
type CategoryFormValues = z.infer<typeof categoryFormSchema>;


// Category Management Component
function CategoryManagement() {
    const { toast } = useToast();
    const [categories, setCategories] = React.useState<Category[]>([]);
    const [flatCategories, setFlatCategories] = React.useState<Pick<Category, 'id' | 'name'>[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [editingCategory, setEditingCategory] = React.useState<Category | null>(null);

    const form = useForm<CategoryFormValues>({
      resolver: zodResolver(categoryFormSchema),
      defaultValues: {
        name: '',
        slug: '',
        parentId: '',
        description: ''
      }
    });

    const fetchAndSetCategories = React.useCallback(async () => {
        setLoading(true);
        try {
            const fetchedCategories = await getCategories();
            setCategories(fetchedCategories);

            const flattened: { id: string; name: string }[] = [];
            const flatten = (cats: Category[], prefix = '') => {
                for (const cat of cats) {
                    flattened.push({ id: cat.id, name: `${prefix}${cat.name}` });
                    if (cat.subCategories && cat.subCategories.length > 0) {
                        flatten(cat.subCategories, `${prefix}— `);
                    }
                }
            };
            flatten(fetchedCategories);
            setFlatCategories(flattened);

        } catch (error) {
            toast({ title: "خطا", description: "مشکلی در بارگذاری دسته‌بندی‌ها پیش آمد.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    React.useEffect(() => {
        fetchAndSetCategories();
    }, [fetchAndSetCategories]);

    const onSubmit = async (data: CategoryFormValues) => {
        setIsSubmitting(true);
        const parentId = data.parentId === 'none' ? null : data.parentId;

        const result = editingCategory
          ? await updateCategory({ ...data, id: editingCategory.id, parentId })
          : await createCategory({ ...data, parentId });

        if (result.success) {
            toast({ title: "موفق", description: result.message });
            handleCancelEdit();
            await fetchAndSetCategories();
        } else {
            toast({ title: "خطا", description: result.message, variant: "destructive" });
        }
        setIsSubmitting(false);
    };

    const handleEditClick = (category: Category) => {
      setEditingCategory(category);
      form.reset({
        name: category.name,
        slug: category.slug,
        parentId: category.parentId || 'none',
        description: category.description || ''
      });
    };

    const handleCancelEdit = () => {
      setEditingCategory(null);
      form.reset({ name: '', slug: '', parentId: 'none', description: '' });
    };

    const handleDeleteClick = async (id: string, name: string) => {
        if (!window.confirm(`آیا از حذف دسته‌بندی "${name}" اطمینان دارید؟`)) {
            return;
        }
        const result = await deleteCategory(id);
        if (result.success) {
            toast({ title: "موفق", description: result.message });
            await fetchAndSetCategories();
        } else {
            toast({ title: "خطا", description: result.message, variant: "destructive" });
        }
    };
    
    // Recursive function to render table rows
    const renderCategoryRows = (categories: Category[], prefix = '') => {
        const rows: React.ReactNode[] = [];
        categories.forEach(cat => {
            rows.push(
                <TableRow key={cat.id}>
                    <TableCell className="font-semibold">{prefix}{cat.name}</TableCell>
                    <TableCell className="text-left" dir="ltr">{cat.slug}</TableCell>
                    <TableCell className="text-left">
                        <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(cat)} title="ویرایش"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteClick(cat.id, cat.name)} title="حذف"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </TableCell>
                </TableRow>
            );
            if (cat.subCategories && cat.subCategories.length > 0) {
                rows.push(...renderCategoryRows(cat.subCategories, `${prefix}— `));
            }
        });
        return rows;
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{editingCategory ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی جدید"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="cat-name">نام</Label>
                                <Input id="cat-name" placeholder="مثلاً: تکنولوژی" {...form.register('name')} />
                                {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cat-slug">نامک (Slug)</Label>
                                <Input id="cat-slug" placeholder="مثلاً: technology" {...form.register('slug')} />
                                <p className="text-xs text-muted-foreground pt-1">نامک نسخه لاتین و مناسب برای آدرس اینترنتی است.</p>
                                {form.formState.errors.slug && <p className="text-xs text-destructive">{form.formState.errors.slug.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cat-parent">دسته والد</Label>
                                <Controller
                                    name="parentId"
                                    control={form.control}
                                    render={({ field }) => (
                                        <Select dir="rtl" onValueChange={field.onChange} value={field.value || 'none'}>
                                            <SelectTrigger id="cat-parent">
                                                <SelectValue placeholder="انتخاب کنید..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">بدون والد (دسته‌بندی اصلی)</SelectItem>
                                                {flatCategories
                                                    .filter(cat => !editingCategory || cat.id !== editingCategory.id)
                                                    .map(cat => (
                                                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                                    ))
                                                }
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cat-desc">توضیحات</Label>
                                <Textarea id="cat-desc" placeholder="توضیحات کوتاه در مورد این دسته‌بندی..." {...form.register('description')} />
                            </div>
                            <div className="flex flex-col gap-2">
                               <Button type="submit" className="w-full" disabled={isSubmitting}>
                                  {isSubmitting ? <Loader2 className="animate-spin" /> : editingCategory ? "به‌روزرسانی دسته‌بندی" : "افزودن دسته‌بندی"}
                               </Button>
                               {editingCategory && (
                                 <Button type="button" variant="outline" className="w-full" onClick={handleCancelEdit}>
                                   انصراف
                                 </Button>
                               )}
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle>لیست دسته‌بندی‌ها</CardTitle>
                        <CardDescription>دسته‌بندی‌ها و زیردسته‌های فعلی سامانه را مدیریت کنید.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex justify-center items-center py-10">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : categories.length === 0 ? (
                           <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>هیچ دسته‌بندی یافت نشد</AlertTitle>
                                <AlertDescription>
                                    برای شروع، اولین دسته‌بندی خود را از فرم کنار اضافه کنید.
                                </AlertDescription>
                            </Alert>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>نام</TableHead>
                                        <TableHead>نامک (Slug)</TableHead>
                                        <TableHead className="text-left">عملیات</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {renderCategoryRows(categories)}
                                </TableBody>
                            </Table>
                        )}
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
