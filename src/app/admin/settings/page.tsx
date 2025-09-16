
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, LayoutList, MapPin, AlertCircle, Trash2, Edit, Loader2, PlusCircle, Info, X, Briefcase } from 'lucide-react';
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
  DialogClose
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
  createCategory,
  updateCategory,
  deleteCategory,
  getBusinessCategories,
  createBusinessCategory,
  updateBusinessCategory,
  deleteBusinessCategory,
  getLocations,
  addProvince,
  addCity,
  updateProvince,
  updateCity,
  deleteProvince,
  deleteCity,
  getThemeSettings,
  updateThemeSettings
} from '@/app/actions';
import type { Category, BusinessCategory, ThemeSettings, CategoryTrait } from '@/lib/mock-requests';
import type { Province, City } from '@/lib/iran-locations';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';

const categoryFormSchema = z.object({
  name: z.string().min(1, 'نام الزامی است.'),
  slug: z.string().min(1, 'نامک الزامی است.').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'نامک باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد.'),
  parentId: z.string().optional(),
  description: z.string().optional(),
  traits: z.array(z.object({
    id: z.string(),
    name: z.string().min(1, 'نام ویژگی الزامی است.'),
    type: z.enum(['text', 'number', 'tags', 'gallery']),
    description: z.string().optional(),
  })).optional(),
});
type CategoryFormValues = z.infer<typeof categoryFormSchema>;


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
        // This component is admin-only, so we assume db is available via admin sdk
        // But the fetching logic should be moved to a server action.
        // For now, we keep it this way to fix the immediate bug.
        try {
            // This part should be replaced by a server action call in a real scenario
            // const q = query(collection(db, "categories"), orderBy("name"));
            // const querySnapshot = await getDocs(q);
            // const allCategories: Category[] = querySnapshot.docs.map((doc) => ({
            //     id: doc.id,
            //     ...doc.data(),
            // } as Category));

            // Simulating fetch, should be replaced with server action call like getAdminCategories()
            const allCategories: Category[] = []; // This should be a server action call

            const categoryMap = new Map(
              allCategories.map((cat) => [cat.id, { ...cat, subCategories: [] as Category[] }])
            );

            const nestedCategories: Category[] = [];

            allCategories.forEach((cat) => {
              const catWithSubcategories = categoryMap.get(cat.id)!;
              if (cat.parentId && categoryMap.has(cat.parentId)) {
                const parent = categoryMap.get(cat.parentId)!;
                parent.subCategories.push(catWithSubcategories);
                parent.subCategories.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
              } else {
                nestedCategories.push(catWithSubcategories);
              }
            });
            
            nestedCategories.sort((a,b) => a.name.localeCompare(b.name, 'fa'));
            setCategories(nestedCategories);

            const flattened: Category[] = [];
            const flatten = (cats: Category[], prefix = '') => {
                for (const cat of cats) {
                    flattened.push({ ...cat, name: `${prefix}${cat.name}` });
                    if (cat.subCategories && cat.subCategories.length > 0) {
                        flatten(cat.subCategories, `${prefix}— `);
                    }
                }
            };
            flatten(nestedCategories);
            setFlatCategories(flattened);

        } catch (error: any) {
            toast({ title: "خطا", description: error.message, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    React.useEffect(() => {
        // fetchAndSetCategories(); // Temporarily disabled as it depends on client-side firebase
    }, [fetchAndSetCategories]);

    const onSubmit = async (data: CategoryFormValues) => {
        setIsSubmitting(true);
        try {
            const parentId = data.parentId === 'none' ? null : data.parentId;
            if (editingCategory) {
                await updateCategory({ ...data, id: editingCategory.id, parentId });
                toast({ title: "موفق", description: "دسته‌بندی با موفقیت به‌روزرسانی شد." });
            } else {
                await createCategory({ ...data, parentId });
                toast({ title: "موفق", description: "دسته‌بندی با موفقیت ایجاد شد." });
            }
            handleCancelEdit();
            await fetchAndSetCategories();
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (category: Category) => {
      setEditingCategory(category);
      
      let leafSlug = category.slug;
      if (category.parentId) {
        const parent = flatCategories.find(c => c.id === category.parentId);
        if (parent && category.slug.startsWith(parent.slug + '-')) {
          leafSlug = category.slug.substring(parent.slug.length + 1);
        }
      }

      form.reset({
        name: category.name,
        slug: leafSlug,
        parentId: category.parentId || 'none',
        description: category.description || ''
      });
    };

    const handleCancelEdit = () => {
      setEditingCategory(null);
      form.reset({ name: '', slug: '', parentId: 'none', description: '' });
    };

    const handleDeleteClick = async (id: string, name: string) => {
        if (!window.confirm(`آیا از حذف دسته‌بندی "${name}" اطمینان دارید؟`)) return;
        try {
            await deleteCategory(id);
            toast({ title: "موفق", description: "دسته‌بندی با موفقیت حذف شد." });
            await fetchAndSetCategories();
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        }
    };
    
    const renderCategoryRows = (categories: Category[], prefix = '') => {
        return categories.map(cat => (
            <React.Fragment key={cat.id}>
                <TableRow>
                    <TableCell className="font-semibold">{prefix}{cat.name}</TableCell>
                    <TableCell className="text-left" dir="ltr">{cat.slug}</TableCell>
                    <TableCell className="text-left">
                        <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(cat)} title="ویرایش"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteClick(cat.id, cat.name)} title="حذف"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </TableCell>
                </TableRow>
                {cat.subCategories && cat.subCategories.length > 0 && renderCategoryRows(cat.subCategories, `${prefix}— `)}
            </React.Fragment>
        ));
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
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نام</FormLabel>
                                        <FormControl><Input placeholder="مثلاً: تکنولوژی" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="slug" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نامک (Slug)</FormLabel>
                                        <FormControl><Input placeholder="مثلاً: technology" {...field} /></FormControl>
                                        <FormDescription>نامک نسخه لاتین و مناسب برای آدرس اینترنتی است.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="parentId" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>دسته والد</FormLabel>
                                        <Select dir="rtl" onValueChange={field.onChange} value={field.value || 'none'}>
                                            <FormControl>
                                                <SelectTrigger><SelectValue placeholder="انتخاب کنید..." /></SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="none">بدون والد (دسته‌بندی اصلی)</SelectItem>
                                                {flatCategories.filter(cat => !editingCategory || cat.id !== editingCategory.id).map(cat => (
                                                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="description" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>توضیحات</FormLabel>
                                        <FormControl><Textarea placeholder="توضیحات کوتاه در مورد این دسته‌بندی..." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <div className="flex flex-col gap-2 pt-4">
                                   <Button type="submit" className="w-full" disabled={isSubmitting}>
                                      {isSubmitting ? <Loader2 className="animate-spin" /> : editingCategory ? "به‌روزرسانی" : "افزودن"}
                                   </Button>
                                   {editingCategory && <Button type="button" variant="outline" className="w-full" onClick={handleCancelEdit}>انصراف</Button>}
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
                        <Alert variant="default" className="mb-4">
                            <Info className="h-4 w-4" />
                            <AlertTitle>در حال توسعه</AlertTitle>
                            <AlertDescription>بخش مدیریت دسته‌بندی‌ها در حال حاضر برای نمایش غیرفعال است. لطفاً از طریق پنل Firebase اقدام کنید.</AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function BusinessCategoryManagement() {
    const { toast } = useToast();
    const [categories, setCategories] = React.useState<BusinessCategory[]>([]);
    const [flatCategories, setFlatCategories] = React.useState<BusinessCategory[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [editingCategory, setEditingCategory] = React.useState<BusinessCategory | null>(null);

    const form = useForm<CategoryFormValues>({
      resolver: zodResolver(categoryFormSchema),
      defaultValues: { name: '', slug: '', parentId: '', description: '', traits: [] }
    });

    const fetchAndSetCategories = React.useCallback(async () => {
        setLoading(true);
        try {
            const fetchedCategories = await getBusinessCategories();
            setCategories(fetchedCategories);

            const flattened: BusinessCategory[] = [];
            const flatten = (cats: BusinessCategory[], prefix = '') => {
                for (const cat of cats) {
                    flattened.push({ ...cat, name: `${prefix}${cat.name}` });
                    if (cat.subCategories && cat.subCategories.length > 0) {
                        flatten(cat.subCategories, `${prefix}— `);
                    }
                }
            };
            flatten(fetchedCategories);
            setFlatCategories(flattened);

        } catch (error: any) {
            toast({ title: "خطا", description: error.message, variant: "destructive" });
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
            if (editingCategory) {
                await updateBusinessCategory({ ...data, id: editingCategory.id, parentId });
                toast({ title: "موفق", description: "دسته‌بندی کسب‌وکار با موفقیت به‌روزرسانی شد." });
            } else {
                await createBusinessCategory({ ...data, parentId });
                toast({ title: "موفق", description: "دسته‌بندی کسب‌وکار با موفقیت ایجاد شد." });
            }
            handleCancelEdit();
            await fetchAndSetCategories();
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleEditClick = (category: BusinessCategory) => {
      setEditingCategory(category);
      
      let leafSlug = category.slug;
      if (category.parentId) {
        const parent = flatCategories.find(c => c.id === category.parentId);
        if (parent && category.slug.startsWith(parent.slug + '-')) {
          leafSlug = category.slug.substring(parent.slug.length + 1);
        }
      }

      form.reset({
        name: category.name,
        slug: leafSlug,
        parentId: category.parentId || 'none',
        description: category.description || '',
        traits: category.traits || [],
      });
    };

    const handleCancelEdit = () => {
      setEditingCategory(null);
      form.reset({ name: '', slug: '', parentId: 'none', description: '', traits: [] });
    };

    const handleDeleteClick = async (id: string, name: string) => {
        if (!window.confirm(`آیا از حذف دسته‌بندی کسب‌وکار "${name}" اطمینان دارید؟`)) return;
        try {
            await deleteBusinessCategory(id);
            toast({ title: "موفق", description: "دسته‌بندی کسب‌وکار با موفقیت حذف شد." });
            await fetchAndSetCategories();
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        }
    };
    
    const renderCategoryRows = (categories: BusinessCategory[], prefix = '') => {
        return categories.map(cat => (
            <React.Fragment key={cat.id}>
                <TableRow>
                    <TableCell className="font-semibold">{prefix}{cat.name}</TableCell>
                    <TableCell className="text-left" dir="ltr">{cat.slug}</TableCell>
                    <TableCell>{cat.traits?.length || 0}</TableCell>
                    <TableCell className="text-left">
                        <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(cat)} title="ویرایش"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteClick(cat.id, cat.name)} title="حذف"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </TableCell>
                </TableRow>
                {cat.subCategories && cat.subCategories.length > 0 && renderCategoryRows(cat.subCategories, `${prefix}— `)}
            </React.Fragment>
        ));
    };

    const { fields, append, remove } = useForm({
        control: form.control,
        name: "traits",
    });

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                             <CardHeader>
                                <CardTitle>{editingCategory ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی جدید"}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem><FormLabel>نام</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={form.control} name="slug" render={({ field }) => (
                                    <FormItem><FormLabel>نامک</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={form.control} name="parentId" render={({ field }) => (
                                    <FormItem><FormLabel>والد</FormLabel>
                                        <Select dir="rtl" onValueChange={field.onChange} value={field.value || 'none'}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="none">بدون والد</SelectItem>
                                                {flatCategories.filter(cat => !editingCategory || cat.id !== editingCategory.id).map(cat => (
                                                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="description" render={({ field }) => (
                                    <FormItem><FormLabel>توضیحات</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                 
                                <Separator />
                                <div className="space-y-4">
                                    <Label>ویژگی‌های اختصاصی</Label>
                                    {fields.map((field, index) => (
                                        <Card key={field.id} className="p-3 bg-muted/50">
                                            <div className="grid grid-cols-2 gap-2">
                                                 <FormField control={form.control} name={`traits.${index}.name`} render={({ field }) => (
                                                    <FormItem className="col-span-2"><FormLabel>نام ویژگی</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                 )}/>
                                                  <FormField control={form.control} name={`traits.${index}.type`} render={({ field }) => (
                                                    <FormItem><FormLabel>نوع</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="text">متن</SelectItem>
                                                                <SelectItem value="number">عدد</SelectItem>
                                                                <SelectItem value="tags">تگ‌ها</SelectItem>
                                                                <SelectItem value="gallery">گالری</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </FormItem>
                                                 )}/>
                                                 <Button type="button" variant="destructive" size="sm" className="self-end" onClick={() => remove(index)}>حذف</Button>
                                                  <FormField control={form.control} name={`traits.${index}.description`} render={({ field }) => (
                                                    <FormItem className="col-span-2"><FormLabel>راهنما</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                 )}/>
                                            </div>
                                        </Card>
                                    ))}
                                    <Button type="button" variant="outline" size="sm" onClick={() => append({ id: `trait_${Date.now()}`, name: '', type: 'text' })}>افزودن ویژگی</Button>
                                </div>
                            </CardContent>
                             <CardFooter className="flex flex-col gap-2">
                               <Button type="submit" className="w-full" disabled={isSubmitting}>
                                  {isSubmitting ? <Loader2 className="animate-spin" /> : editingCategory ? "به‌روزرسانی" : "افزودن"}
                               </Button>
                               {editingCategory && <Button type="button" variant="outline" className="w-full" onClick={handleCancelEdit}>انصراف</Button>}
                            </CardFooter>
                        </form>
                    </Form>
                </Card>
            </div>
            <div className="lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle>لیست دسته‌بندی‌های کسب‌وکار</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex justify-center items-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>نام</TableHead>
                                        <TableHead>نامک</TableHead>
                                        <TableHead>ویژگی‌ها</TableHead>
                                        <TableHead className="text-left">عملیات</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>{renderCategoryRows(categories)}</TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

const locationFormSchema = z.object({
  name: z.string().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  type: z.enum(['province', 'city']),
  provinceId: z.string().optional(),
});
type LocationFormValues = z.infer<typeof locationFormSchema>;


function CityEditDialog({ city, onOpenChange, onSuccess }: {
    city: City & { provinceId: string, provinceName: string };
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [cityName, setCityName] = React.useState(city.name);
    const [neighborhoods, setNeighborhoods] = React.useState(city.neighborhoods || []);
    const [newNeighborhood, setNewNeighborhood] = React.useState('');

    const handleAddNeighborhood = () => {
        if (newNeighborhood && !neighborhoods.some(n => n.name === newNeighborhood)) {
            setNeighborhoods([...neighborhoods, { name: newNeighborhood }]);
            setNewNeighborhood('');
        }
    };

    const handleRemoveNeighborhood = (name: string) => {
        setNeighborhoods(neighborhoods.filter(n => n.name !== name));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            await updateCity({
                provinceId: city.provinceId,
                cityId: city.id,
                name: cityName,
                neighborhoods,
            });
            toast({ title: "موفق", description: "شهر با موفقیت به‌روزرسانی شد." });
            onSuccess();
            onOpenChange(false);
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <Dialog open={true} onOpenChange={onOpenChange}>
            <DialogContent dir="rtl">
                <DialogHeader>
                    <DialogTitle>ویرایش شهر: {city.name}</DialogTitle>
                    <DialogDescription>
                        نام شهر و محله‌های آن را در استان {city.provinceName} مدیریت کنید.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div>
                        <Label htmlFor="cityName">نام شهر</Label>
                        <Input id="cityName" value={cityName} onChange={(e) => setCityName(e.target.value)} />
                    </div>
                    <Separator />
                    <div className="space-y-2">
                        <Label>محله‌ها</Label>
                        <div className="flex items-center gap-2">
                           <Input 
                             value={newNeighborhood} 
                             onChange={(e) => setNewNeighborhood(e.target.value)}
                             onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddNeighborhood(); }}}
                             placeholder="نام محله جدید را وارد کنید"
                           />
                           <Button type="button" onClick={handleAddNeighborhood}>افزودن</Button>
                        </div>
                        <ScrollArea className="h-40 w-full rounded-md border p-2">
                            {neighborhoods.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {neighborhoods.map((n, i) => (
                                        <Badge key={`${n.name}-${i}`} variant="secondary">
                                            {n.name}
                                            <button onClick={() => handleRemoveNeighborhood(n.name)} className="mr-2 rounded-full p-0.5 hover:bg-destructive/20 text-destructive">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-center text-muted-foreground py-4">هنوز محله‌ای اضافه نشده است.</p>
                            )}
                        </ScrollArea>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">انصراف</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
                        ذخیره تغییرات
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


function LocationManagement() {
    const { toast } = useToast();
    const [locations, setLocations] = React.useState<Province[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [editingProvince, setEditingProvince] = React.useState<Province | null>(null);
    const [editingCity, setEditingCity] = React.useState<(City & { provinceId: string, provinceName: string }) | null>(null);

    const form = useForm<LocationFormValues>({
        resolver: zodResolver(locationFormSchema),
        defaultValues: { name: '', type: 'province', provinceId: '' },
    });
    
    const fetchLocations = React.useCallback(async () => {
        setLoading(true);
        try {
            const fetchedProvinces = await getLocations();
            setLocations(fetchedProvinces);
        } catch (error: any) {
            toast({ title: "خطا", description: error.message, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }, [toast]);
    
    React.useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    const handleEditProvince = (province: Province) => {
        setEditingProvince(province);
        form.reset({ name: province.name, type: 'province', provinceId: '' });
    };

    const handleCancelEdit = () => {
        setEditingProvince(null);
        form.reset({ name: '', type: 'province', provinceId: '' });
    };

    const onSubmit = async (data: LocationFormValues) => {
        setIsSubmitting(true);
        try {
            if (editingProvince) {
                await updateProvince(editingProvince.id, data.name);
                toast({ title: "موفق", description: "استان با موفقیت به‌روزرسانی شد." });
            } else {
                if (data.type === 'province') {
                    await addProvince(data.name);
                    toast({ title: "موفق", description: "استان با موفقیت اضافه شد." });
                } else if (data.provinceId) {
                    await addCity(data.provinceId, data.name);
                    toast({ title: "موفق", description: "شهر با موفقیت اضافه شد." });
                }
            }
            handleCancelEdit();
            await fetchLocations();
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteProvince = async (province: Province) => {
        if (!window.confirm(`آیا از حذف استان "${province.name}" اطمینان دارید؟`)) return;
        try {
            await deleteProvince(province.id);
            toast({ title: "موفق", description: "استان با موفقیت حذف شد." });
            await fetchLocations();
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        }
    };
    
     const handleDeleteCity = async (city: City, provinceId: string) => {
         if (!window.confirm(`آیا از حذف شهر "${city.name}" اطمینان دارید؟`)) return;
         try {
             await deleteCity(provinceId, city.id);
             toast({ title: "موفق", description: "شهر با موفقیت حذف شد." });
             await fetchLocations();
         } catch (err: any) {
              toast({ title: "خطا", description: err.message, variant: "destructive" });
         }
    };
    
    return (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{editingProvince ? 'ویرایش استان' : 'افزودن موقعیت جدید'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                 <FormField control={form.control} name="type" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نوع</FormLabel>
                                        <Select dir="rtl" onValueChange={field.onChange} value={field.value} disabled={!!editingProvince}>
                                            <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="province">استان</SelectItem>
                                                <SelectItem value="city">شهر</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                {form.watch('type') === 'city' && (
                                    <FormField control={form.control} name="provinceId" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>استان والد</FormLabel>
                                            <Select dir="rtl" onValueChange={field.onChange} value={field.value} disabled={!!editingProvince}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="استان را انتخاب کنید..." /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    {locations.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                )}
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نام</FormLabel>
                                        <FormControl><Input placeholder={form.watch('type') === 'province' ? 'مثلاً: تهران' : 'مثلاً: پردیس'} {...field}/></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <div className="flex flex-col gap-2 pt-4">
                                   <Button type="submit" className="w-full" disabled={isSubmitting}>
                                      {isSubmitting ? <Loader2 className="animate-spin" /> : editingProvince ? "به‌روزرسانی" : "افزودن"}
                                   </Button>
                                   {editingProvince && <Button type="button" variant="outline" className="w-full" onClick={handleCancelEdit}>انصراف</Button>}
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-2">
                 <Card>
                    <CardHeader>
                        <CardTitle>لیست موقعیت‌ها</CardTitle>
                        <CardDescription>استان‌ها و شهرهای سامانه را مدیریت کنید.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex justify-center items-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
                        ) : (
                            <Accordion type="multiple" className="w-full">
                                {locations.map((province) => (
                                    <AccordionItem value={province.id} key={province.id}>
                                        <div className="flex items-center w-full">
                                            <AccordionTrigger className="flex-1 py-3 px-4 hover:no-underline rounded-md hover:bg-muted">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold">{province.name}</span>
                                                    <Badge variant="secondary">{province.cities.length} شهر</Badge>
                                                </div>
                                            </AccordionTrigger>
                                            <div className="flex items-center gap-1 pl-4">
                                                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleEditProvince(province)}><Edit className="h-4 w-4"/></Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteProvince(province)}><Trash2 className="h-4 w-4"/></Button>
                                            </div>
                                        </div>
                                        <AccordionContent>
                                            <div className="p-2 space-y-1">
                                                {province.cities.length > 0 ? (
                                                    province.cities.map((city) => (
                                                        <div key={city.id} className="text-sm p-2 rounded-md bg-background flex justify-between items-center group">
                                                            <div>
                                                                <span>{city.name}</span>
                                                                <Badge variant="outline" className="mr-2">{city.neighborhoods?.length || 0} محله</Badge>
                                                            </div>
                                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex">
                                                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingCity({ ...city, provinceId: province.id, provinceName: province.name })}><Edit className="h-4 w-4"/></Button>
                                                                <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDeleteCity(city, province.id)}><Trash2 className="h-4 w-4"/></Button>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                  <p className="col-span-full text-center text-muted-foreground text-xs py-4">هنوز شهری برای این استان ثبت نشده است.</p>
                                                )}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        )}
                    </CardContent>
                 </Card>
            </div>
        </div>
        {editingCity && (
            <CityEditDialog 
                city={editingCity}
                onOpenChange={() => setEditingCity(null)}
                onSuccess={fetchLocations}
            />
        )}
        </>
    );
}

const themeFormSchema = z.object({
  primary: z.string().regex(/^(\d{1,3}\s\d{1,3}%\s\d{1,3}%)$/, 'فرمت HSL نامعتبر است. مثال: 220 79% 66%'),
  background: z.string().regex(/^(\d{1,3}\s\d{1,3}%\s\d{1,3}%)$/, 'فرمت HSL نامعتبر است.'),
  accent: z.string().regex(/^(\d{1,3}\s\d{1,3}%\s\d{1,3}%)$/, 'فرمت HSL نامعتبر است.'),
});
type ThemeFormValues = z.infer<typeof themeFormSchema>;

function AppearanceSettings() {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    
    const form = useForm<ThemeFormValues>({
        resolver: zodResolver(themeFormSchema),
        defaultValues: {
            primary: '220 79% 66%',
            background: '208 100% 97%',
            accent: '208 60% 90%',
        }
    });

    React.useEffect(() => {
        getThemeSettings().then(settings => {
            if (settings) {
                form.reset({
                    primary: settings.primary || '220 79% 66%',
                    background: settings.background || '208 100% 97%',
                    accent: settings.accent || '208 60% 90%',
                });
            }
        });
    }, [form]);

    const onSubmit = async (data: ThemeFormValues) => {
        setIsSubmitting(true);
        try {
            await updateThemeSettings(data);
            toast({ title: "موفق", description: "تنظیمات ظاهر با موفقیت ذخیره شد. برای مشاهده تغییرات، صفحه را رفرش کنید." });
            // Apply styles dynamically for instant preview without refresh
            document.documentElement.style.setProperty('--primary', data.primary);
            document.documentElement.style.setProperty('--background', data.background);
            document.documentElement.style.setProperty('--accent', data.accent);
        } catch (err: any) {
            toast({ title: "خطا", description: err.message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <Card>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardHeader>
                    <CardTitle>شخصی‌سازی ظاهر و رنگ‌بندی</CardTitle>
                    <CardDescription>رنگ‌های اصلی قالب سایت را در اینجا مدیریت کنید. تغییرات به صورت آنی در کل سایت اعمال خواهد شد.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Alert variant="default">
                            <Info className="h-4 w-4" />
                            <AlertTitle>راهنمایی</AlertTitle>
                            <AlertDescription>
                                مقادیر رنگ باید با فرمت HSL (بدون `hsl()` و ویرگول) وارد شوند. مثال: `220 79% 66%`
                            </AlertDescription>
                        </Alert>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <FormField control={form.control} name="primary" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>رنگ اصلی (Primary)</FormLabel>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: `hsl(${form.watch('primary')})` }}></div>
                                        <FormControl><Input dir="ltr" {...field} /></FormControl>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="background" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>رنگ پس‌زمینه (Background)</FormLabel>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: `hsl(${form.watch('background')})` }}></div>
                                        <FormControl><Input dir="ltr" {...field} /></FormControl>
                                    </div>
                                     <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="accent" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>رنگ تأکید (Accent)</FormLabel>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: `hsl(${form.watch('accent')})` }}></div>
                                        <FormControl><Input dir="ltr" {...field} /></FormControl>
                                    </div>
                                     <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
                            ذخیره تغییرات
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>
    )
}


export default function AdminSettingsPage() {
  return (
    <div dir="rtl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">تنظیمات پیشرفته</h1>
        <p className="text-muted-foreground">مدیریت کامل بخش‌های مختلف سامانه.</p>
      </header>

      <Tabs defaultValue="locations" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="appearance"><Palette className="ms-2 h-4 w-4" />ظاهر</TabsTrigger>
          <TabsTrigger value="request-categories"><LayoutList className="ms-2 h-4 w-4" />دسته‌بندی درخواست</TabsTrigger>
          <TabsTrigger value="business-categories"><Briefcase className="ms-2 h-4 w-4" />دسته‌بندی کسب‌وکار</TabsTrigger>
          <TabsTrigger value="locations"><MapPin className="ms-2 h-4 w-4" />موقعیت‌ها</TabsTrigger>
        </TabsList>
        
        <TabsContent value="appearance">
          <AppearanceSettings />
        </TabsContent>
        
        <TabsContent value="request-categories">
          <CategoryManagement />
        </TabsContent>

        <TabsContent value="business-categories">
          <BusinessCategoryManagement />
        </TabsContent>
        
        <TabsContent value="locations">
            <LocationManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}
