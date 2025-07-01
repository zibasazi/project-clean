'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

import type { Category, FormFieldDefinition } from '@/lib/constants';
import { getCategories, createRequest } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CategoryCombobox } from '@/components/ui/category-combobox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';

const step1Schema = z.object({
  categoryValue: z.string().min(1, 'انتخاب دسته‌بندی الزامی است.'),
  title: z.string().min(5, 'عنوان باید حداقل ۵ کاراکتر باشد.').max(100, 'عنوان نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.'),
  description: z.string().min(20, 'توضیحات باید حداقل ۲۰ کاراکتر باشد.').max(1000, 'توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.'),
});

// Dynamic schema for step 2
const step2Schema = z.object({
  specifics: z.record(z.any()).optional(),
});

const fullSchema = step1Schema.merge(step2Schema);

type AddRequestFormValues = z.infer<typeof fullSchema>;

interface AddRequestDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function AddRequestDialog({ open, onOpenChange, onSuccess }: AddRequestDialogProps) {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();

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
  
  // Reset state when dialog closes
  React.useEffect(() => {
    if (!open) {
        setTimeout(() => {
            form.reset();
            setStep(1);
            setSelectedCategory(null);
            setIsSubmitting(false);
        }, 300); // Delay to allow exit animation
    }
  }, [open, form]);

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
    if (!userProfile) {
      toast({
        title: 'ورود الزامی است',
        description: 'برای ثبت آگهی، ابتدا باید وارد حساب کاربری خود شوید.',
        variant: 'destructive',
      });
      onOpenChange(false);
      openAuthModal();
      return;
    }
    setIsSubmitting(true);
    const category = flatCategories.find(c => c.value === data.categoryValue);
    if (!category) {
        toast({ title: "خطا", description: "دسته‌بندی نامعتبر است.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }
    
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
        jumps: 0,
        user: {
          userId: userProfile.uid,
          userName: userProfile.displayName || 'کاربر',
          avatarImage: userProfile.photoURL,
          avatarFallback: userProfile.displayName?.charAt(0) || 'ک',
        },
    });
    
    if(result.success) {
        toast({ title: "موفق!", description: result.message, duration: 5000 });
        onSuccess();
        onOpenChange(false);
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
            await onSubmit(currentValues);
        }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };
  
  const renderField = (fieldDef: FormFieldDefinition) => {
    const fieldName = `specifics.${fieldDef.name}` as const;

    return (
      <FormField
        key={fieldDef.name}
        control={form.control}
        name={fieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{fieldDef.label}</FormLabel>
            {fieldDef.type === 'select' ? (
              <Select dir="rtl" onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={fieldDef.placeholder || 'انتخاب کنید...'} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {fieldDef.options?.map(option => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : fieldDef.type === 'textarea' ? (
              <FormControl>
                <Textarea placeholder={fieldDef.placeholder} {...field} />
              </FormControl>
            ) : (
              <FormControl>
                <Input type={fieldDef.type} placeholder={fieldDef.placeholder} {...field} />
              </FormControl>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
    );
  };
  
  const FADE_IN_VARIANTS = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 30 },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0" dir="rtl">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="text-2xl font-bold">
                    {step === 1 ? 'ثبت نیازمندی جدید' : 'جزئیات بیشتر (اختیاری)'}
                    </DialogTitle>
                    <DialogDescription>
                    {step === 1 ? 'برای شروع، اطلاعات اصلی نیازمندی خود را وارد کنید.' : 'با وارد کردن این جزئیات، آگهی شما بهتر دیده می‌شود.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 min-h-[350px] overflow-hidden">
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
                        <FormField
                            control={form.control}
                            name="categoryValue"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>دسته‌بندی</FormLabel>
                                <FormControl>
                                {isLoading ? (
                                    <div className="w-full h-10 rounded-md bg-muted animate-pulse" />
                                ) : (
                                    <CategoryCombobox
                                    categories={categories}
                                    value={field.value}
                                    onSelect={handleCategoryChange}
                                    />
                                )}
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>عنوان نیازمندی</FormLabel>
                                <FormControl>
                                <Input placeholder="مثلاً: خریدار فوری آپارتمان دو خوابه" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>توضیحات کامل</FormLabel>
                                <FormControl>
                                <Textarea
                                    placeholder="تمام جزئیاتی که برای شما مهم است را اینجا بنویسید..."
                                    rows={5}
                                    {...field}
                                />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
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
                </div>

                <DialogFooter className="p-6 pt-0 flex flex-col gap-2 bg-muted/50 border-t">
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
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
