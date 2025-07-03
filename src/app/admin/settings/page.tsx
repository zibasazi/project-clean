
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, LayoutList, MapPin, AlertCircle, Trash2, Edit, Loader2, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { 
  getCategories, 
  createCategory,
  updateCategory,
  deleteCategory,
  getLocations,
  addProvince,
  addCity,
  updateLocation,
  deleteLocation,
} from '@/app/actions';
import type { Category, Province, City } from '@/lib/constants';

// Schema for the category form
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
    const [flatCategories, setFlatCategories] = React.useState<Category[]>([]);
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

            const flattened: Category[] = [];
            const flatten = (cats: Category[], prefix = '') => {
                for (const cat of cats) {
                    flattened.push({ ...cat, name: `${prefix}${cat.name}` }); // Store full object with prefixed name
                    if (cat.subCategories && cat.subCategories.length > 0) {
                        flatten(cat.subCategories, `${prefix}— `);
                    }
                }
            };
            flatten(fetchedCategories);
            setFlatCategories(flattened);

        } catch (error: any) {
            const description = error.code === 'unavailable'
                ? "اتصال به سرور برای دریافت دسته‌بندی‌ها برقرار نشد."
                : "مشکلی در بارگذاری دسته‌بندی‌ها پیش آمد.";
            toast({ title: "خطا", description, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    React.useEffect(() => {
        fetchAndSetCategories();
    }, [fetchAndSetCategories]);

    const onSubmit = async (data: CategoryFormValues) => {
        setIsSubmitting(true);
        try {
            const parentId = data.parentId === 'none' ? null : data.parentId;
            const action = editingCategory ? 'به‌روزرسانی' : 'ایجاد';
            const message = `دسته‌بندی با موفقیت ${action} شد.`;

            if (editingCategory) {
                await updateCategory({ ...data, id: editingCategory.id, parentId });
            } else {
                await createCategory({ ...data, parentId });
            }

            toast({ title: "موفق", description: message });
            handleCancelEdit();
            await fetchAndSetCategories();
        } catch (err: any) {
             const description = err.code === 'unavailable'
                ? "اتصال به سرور برقرار نشد."
                : err.message || "خطایی در پردازش درخواست رخ داد.";
            toast({ title: "خطا", description, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (category: Category) => {
      setEditingCategory(category);
      
      let leafSlug = category.slug;
      if (category.parentId) {
        const parent = flatCategories.find(c => c.id === category.parentId);
        // The parent slug we get from flatCategories might have a display prefix, so we use the raw slug from the found parent.
        const parentFromDb = categories.flatMap(c => [c, ...(c.subCategories || [])]).find(c => c.id === category.parentId);

        if (parent && parentFromDb && category.slug.startsWith(parentFromDb.slug + '-')) {
          leafSlug = category.slug.substring(parentFromDb.slug.length + 1);
        }
      }

      form.reset({
        name: category.name,
        slug: leafSlug, // Set only the leaf slug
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
        try {
            await deleteCategory(id);
            toast({ title: "موفق", description: "دسته‌بندی با موفقیت حذف شد." });
            await fetchAndSetCategories();
        } catch (err: any) {
             const description = err.code === 'unavailable'
                ? "اتصال به سرور برقرار نشد."
                : err.message || "مشکلی در حذف دسته‌بندی پیش آمد.";
            toast({ title: "خطا", description, variant: "destructive" });
        }
    };
    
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
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>نام</FormLabel>
                                            <FormControl>
                                                <Input placeholder="مثلاً: تکنولوژی" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="slug"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>نامک (Slug)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="مثلاً: technology" {...field} />
                                            </FormControl>
                                            <FormDescription>نامک نسخه لاتین و مناسب برای آدرس اینترنتی است.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="parentId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>دسته والد</FormLabel>
                                            <Select dir="rtl" onValueChange={field.onChange} value={field.value || 'none'}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="انتخاب کنید..." />
                                                    </SelectTrigger>
                                                </FormControl>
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
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>توضیحات</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="توضیحات کوتاه در مورد این دسته‌بندی..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex flex-col gap-2 pt-4">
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
                        </Form>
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

// Schema for the location form
const locationFormSchema = z.object({
  name: z.string().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  type: z.enum(['province', 'city']),
  provinceId: z.string().optional(),
});
type LocationFormValues = z.infer<typeof locationFormSchema>;

// Location Management Component
function LocationManagement() {
    const { toast } = useToast();
    const [locations, setLocations] = React.useState<Province[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // Dialog state
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingLocation, setEditingLocation] = React.useState<Province | City | null>(null);
    const [dialogType, setDialogType] = React.useState<'province' | 'city'>('province');
    const [selectedProvinceId, setSelectedProvinceId] = React.useState<string | undefined>(undefined);

    const form = useForm<LocationFormValues>({
        resolver: zodResolver(locationFormSchema),
        defaultValues: { name: '', type: 'province', provinceId: '' },
    });
    
    const fetchAndSetLocations = React.useCallback(async () => {
        setLoading(true);
        try {
            const fetchedLocations = await getLocations();
            setLocations(fetchedLocations);
        } catch (error: any) {
            const description = error.code === 'unavailable'
                ? "اتصال به سرور برای دریافت موقعیت‌ها برقرار نشد."
                : "مشکلی در بارگذاری موقعیت‌ها پیش آمد.";
            toast({ title: "خطا", description, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }, [toast]);
    
    React.useEffect(() => {
        fetchAndSetLocations();
    }, [fetchAndSetLocations]);

    const handleOpenDialog = (
        type: 'province' | 'city',
        locationToEdit: Province | City | null = null,
        provinceId?: string
    ) => {
        setDialogType(type);
        setEditingLocation(locationToEdit);
        setSelectedProvinceId(provinceId);
        form.reset({
            name: locationToEdit?.name || '',
            type,
            provinceId: provinceId,
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (location: Province | City) => {
        const type = 'cities' in location ? 'استان' : 'شهر';
        if (!window.confirm(`آیا از حذف ${type} "${location.name}" اطمینان دارید؟`)) return;

        try {
            await deleteLocation(location.id);
            toast({ title: "موفق", description: `${type} با موفقیت حذف شد.` });
            await fetchAndSetLocations();
        } catch (err: any) {
            const description = err.code === 'unavailable'
                ? "اتصال به سرور برقرار نشد."
                : err.message || `مشکلی در حذف ${type} پیش آمد.`;
            toast({ title: "خطا", description, variant: "destructive" });
        }
    };
    
    const onSubmit = async (data: LocationFormValues) => {
        setIsSubmitting(true);
        try {
            let message = '';
            if (editingLocation) {
                await updateLocation(editingLocation.id, data.name);
                message = 'موقعیت با موفقیت به‌روزرسانی شد.';
            } else {
                if (data.type === 'province') {
                    await addProvince(data.name);
                    message = 'استان با موفقیت اضافه شد.';
                } else if (data.provinceId) {
                    await addCity(data.provinceId, data.name);
                    message = 'شهر با موفقیت اضافه شد.';
                } else {
                    throw new Error("استان انتخاب نشده است.");
                }
            }
            toast({ title: "موفق", description: message });
            setIsDialogOpen(false);
            await fetchAndSetLocations();
        } catch (err: any) {
            const description = err.code === 'unavailable'
                ? "اتصال به سرور برقرار نشد."
                : err.message || "خطایی در پردازش درخواست رخ داد.";
            toast({ title: "خطا", description, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>مدیریت موقعیت‌ها</CardTitle>
                    <CardDescription>استان‌ها و شهرهای سامانه را مدیریت کنید.</CardDescription>
                </div>
                 <Button onClick={() => handleOpenDialog('province')}>
                    <PlusCircle className="ms-2 h-4 w-4" />
                    افزودن استان جدید
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                 {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <Accordion type="multiple" className="w-full">
                        {locations.map((province) => (
                            <AccordionItem value={province.id} key={province.id}>
                            <AccordionTrigger className="py-3 px-4 hover:no-underline bg-muted/50 rounded-md">
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        <span>{province.name}</span>
                                        <Badge variant="secondary">{province.cities.length} شهر</Badge>
                                    </div>
                                    <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                                        <Button size="sm" variant="outline" onClick={() => handleOpenDialog('city', null, province.id)}>افزودن شهر</Button>
                                        <Button size="sm" variant="ghost" onClick={() => handleOpenDialog('province', province)}><Edit className="h-4 w-4"/></Button>
                                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDelete(province)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                                    {province.cities.map((city) => (
                                        <div key={city.id} className="text-sm p-2 rounded-md bg-muted/20 flex justify-between items-center group">
                                            <span>{city.name}</span>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleOpenDialog('city', city, city.provinceId)}><Edit className="h-4 w-4"/></Button>
                                                 <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(city)}><Trash2 className="h-4 w-4"/></Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                )}
            </CardContent>

             {/* Add/Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent dir="rtl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingLocation 
                                ? `ویرایش ${dialogType === 'province' ? 'استان' : 'شهر'}` 
                                : `افزودن ${dialogType === 'province' ? 'استان' : 'شهر'} جدید`}
                        </DialogTitle>
                        <DialogDescription>
                           {editingLocation ? `نام "${editingLocation.name}" را ویرایش کنید.` : `نام ${dialogType === 'province' ? 'استان' : 'شهر'} جدید را وارد نمایید.`}
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <div className="py-4 space-y-4">
                                {dialogType === 'city' && !editingLocation && (
                                   <div className="space-y-2">
                                      <FormLabel>استان</FormLabel>
                                      <p className="font-semibold">{locations.find(p => p.id === selectedProvinceId)?.name}</p>
                                    </div>
                                )}
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>نام</FormLabel>
                                            <FormControl>
                                                <Input {...field} autoFocus />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="outline">انصراف</Button>
                                </DialogClose>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
                                    {editingLocation ? 'ذخیره تغییرات' : 'افزودن'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </Card>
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
                  <FormLabel htmlFor="primary-color">رنگ اصلی (Primary)</FormLabel>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: 'hsl(220 79% 66%)' }}></div>
                    <Input id="primary-color" defaultValue="220 79% 66%" disabled />
                  </div>
                </div>
                 <div className="space-y-2">
                  <FormLabel htmlFor="background-color">رنگ پس‌زمینه (Background)</FormLabel>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: 'hsl(208 100% 97%)' }}></div>
                    <Input id="background-color" defaultValue="208 100% 97%" disabled />
                  </div>
                </div>
                <div className="space-y-2">
                  <FormLabel htmlFor="accent-color">رنگ تأکید (Accent)</FormLabel>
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
            <LocationManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}
