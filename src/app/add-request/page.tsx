// src/app/add-request/page.tsx

'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft } from 'lucide-react';

import type { Category, FormFieldDefinition } from '@/lib/constants';
import { getCategories, createRequest } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CategoryCombobox } from '@/components/ui/category-combobox';
import Link from 'next/link';

const step1Schema = z.object({
  categoryValue: z.string().min(1, 'انتخاب دسته‌بندی الزامی است.'),
  title: z.string().min(5, 'عنوان باید حداقل ۵ کاراکتر باشد.').max(100, 'عنوان نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.'),
  description: z.string().min(20, 'توضیحات باید حداقل ۲۰ کاراکتر باشد.').max(1000, 'توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.'),
});

const step2Schema = z.object({
  specifics: z.record(z.any()).optional(),
});

const fullSchema = step1Schema.merge(step2Schema);

type AddRequestFormValues = z.infer<typeof fullSchema>;

export default function AddRequestPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = React.useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<Category | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<AddRequestFormValues>({
    resolver: zodResolver(step === 1 ? step1Schema : fullSchema),
    mode: 'onChange',
  });

  React.useEffect(() => {
    async function fetchInitialData() {
      setIsLoading(true);
      try {
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);

        const flattened: Category[] = [];
        const flatten = (cats: Category[]) => {
            for (const cat of cats) {
                flattened.push(cat);
                if (cat.subCategories && cat.subCategories.length > 0) {
                    flatten(cat.subCategories);
                }
            }
        };
        flatten(fetchedCategories);
        setFlatCategories(flattened);
      } catch (error) {
        toast({ title: 'خطا', description: 'مشکلی در بارگذاری دسته‌بندی‌ها پیش آمد.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchInitialData();
  }, [toast]);

  const handleCategoryChange = (value: string) => {
    form.setValue('categoryValue', value, { shouldValidate: true });
    const category = flatCategories.find(c => c.value === value);
    setSelectedCategory(category || null);
  };
  
  const onSubmit = async (data: AddRequestFormValues) => {
    setIsSubmitting(true);
    const category = flatCategories.find(c => c.value === data.categoryValue);
    if (!category) {
        toast({ title: "خطا", description: "دسته‌بندی نامعتبر است.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }
    
    // Create category path
    const getPath = (cat: Category): string[] => {
        if (!cat.parentId) return [cat.name];
        const parent = flatCategories.find(c => c.id === cat.parentId);
        if (!parent) return [cat.name];
        return [...getPath(parent), cat.name];
    }

    const result = await createRequest({
        title: data.title,
        description: data.description,
        category: category.value,
        categoryPath: getPath(category).join(' / '),
        specifics: data.specifics || {},
        location: 'تهران', // Placeholder, needs UI
        jumps: 0
    });
    
    if(result.success) {
        toast({ title: "موفق!", description: result.message });
        router.push('/');
    } else {
        toast({ title: "خطا", description: result.message, variant: "destructive" });
        setIsSubmitting(false);
    }
  };

  const processStep1 = async () => {
    const isValid = await form.trigger(['categoryValue', 'title', 'description']);
    if (isValid) {
        const currentValues = form.getValues();
        const category = flatCategories.find(c => c.value === currentValues.categoryValue);
        if (category && category.specificFields && category.specificFields.length > 0) {
            setStep(2);
        } else {
            // If no specific fields, submit directly
            await onSubmit(currentValues);
        }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };
  
  const renderField = (field: FormFieldDefinition) => {
    return (
      <div key={field.name} className="space-y-2">
        <Label htmlFor={field.name}>{field.label}</Label>
        {field.type === 'select' ? (
          <Controller
            name={`specifics.${field.name}`}
            control={form.control}
            render={({ field: controllerField }) => (
              <Select dir="rtl" onValueChange={controllerField.onChange} defaultValue={controllerField.value}>
                <SelectTrigger id={field.name}>
                  <SelectValue placeholder={field.placeholder || "انتخاب کنید..."} />
                </SelectTrigger>
                <SelectContent>
                  {field.options?.map(option => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        ) : field.type === 'textarea' ? (
             <Textarea id={field.name} placeholder={field.placeholder} {...form.register(`specifics.${field.name}`)} />
        ) : (
          <Input 
            id={field.name} 
            type={field.type} 
            placeholder={field.placeholder} 
            {...form.register(`specifics.${field.name}`)}
          />
        )}
      </div>
    );
  };
  
  const FADE_IN_VARIANTS = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 30 },
  };

  return (
    <div className="min-h-screen bg-muted/20 py-8 px-4 flex flex-col items-center" dir="rtl">
        <div className="w-full max-w-2xl">
            <div className="flex justify-between items-center mb-6">
                <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                    <Link href="/">
                        <ArrowLeft className="h-4 w-4 me-2" />
                        بازگشت به صفحه اصلی
                    </Link>
                </Button>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)}>
                <Card className="w-full shadow-2xl rounded-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold">
                           {step === 1 ? 'ثبت نیازمندی جدید' : 'جزئیات بیشتر (اختیاری)'}
                        </CardTitle>
                        <CardDescription>
                            {step === 1 ? 'برای شروع، اطلاعات اصلی نیازمندی خود را وارد کنید.' : 'با وارد کردن این جزئیات، آگهی شما بهتر دیده می‌شود.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="min-h-[350px] overflow-hidden">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    variants={FADE_IN_VARIANTS}
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                     <div className="space-y-2">
                                        <Label htmlFor="categoryValue">دسته‌بندی</Label>
                                        {isLoading ? (
                                             <div className="w-full h-10 rounded-md bg-muted animate-pulse" />
                                        ) : (
                                            <CategoryCombobox
                                                categories={categories}
                                                value={form.watch('categoryValue')}
                                                onSelect={handleCategoryChange}
                                            />
                                        )}
                                        {form.formState.errors.categoryValue && <p className="text-xs text-destructive">{form.formState.errors.categoryValue.message}</p>}
                                     </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="title">عنوان نیازمندی</Label>
                                        <Input id="title" placeholder="مثلاً: خریدار فوری آپارتمان دو خوابه" {...form.register('title')} />
                                        {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="description">توضیحات کامل</Label>
                                        <Textarea id="description" placeholder="تمام جزئیاتی که برای شما مهم است را اینجا بنویسید..." {...form.register('description')} rows={5} />
                                        {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
                                    </div>
                                </motion.div>
                            )}
                             {step === 2 && (
                                <motion.div
                                    key="step2"
                                    variants={FADE_IN_VARIANTS}
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                   {selectedCategory?.specificFields?.map(renderField)}
                                   {(!selectedCategory?.specificFields || selectedCategory.specificFields.length === 0) && (
                                       <p className="text-center text-muted-foreground py-10">هیچ فیلتر اختصاصی برای این دسته‌بندی وجود ندارد.</p>
                                   )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </CardContent>
                    
                    <CardFooter className="flex flex-col gap-2 pt-6">
                        {isSubmitting ? (
                            <div className="flex flex-col items-center gap-2 text-primary py-4">
                                <Loader2 className="w-8 h-8 animate-spin" />
                                <p>در حال ثبت آگهی...</p>
                            </div>
                        ) : (
                            <>
                                {step === 1 && (
                                    <Button type="button" onClick={processStep1} className="w-full h-11 text-base">
                                        ادامه
                                    </Button>
                                )}
                                {step === 2 && (
                                    <div className="w-full space-y-2">
                                        <div className="flex w-full gap-2">
                                            <Button type="button" variant="outline" onClick={handleBack} className="w-1/3 h-11">
                                                بازگشت
                                            </Button>
                                            <Button type="submit" className="flex-grow h-11 text-base">
                                                ثبت نهایی آگهی
                                            </Button>
                                        </div>
                                        {selectedCategory?.specificFields && selectedCategory.specificFields.length > 0 && (
                                            <Button type="submit" variant="link" className="w-full text-muted-foreground">
                                                رد کردن و ثبت آگهی
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </CardFooter>
                </Card>
            </form>
        </div>
    </div>
  );
}
