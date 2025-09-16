
'use client';

import * as React from 'react';
import { notFound, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { getBusinessById, getCategoryDataBySlug, updateBusiness } from '@/app/actions';
import type { Business, CategoryTrait } from '@/lib/mock-requests';
import { Loader2, Save, FileText, ArrowLeft, Image as ImageIcon, Tag, Hash, TextCursorInput } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

const businessFormSchema = z.object({
  businessName: z.string().min(2, 'نام الزامی است.'),
  description: z.string().min(10, 'توضیحات الزامی است.'),
  traits: z.record(z.any()),
});

type BusinessFormValues = z.infer<typeof businessFormSchema>;

function TraitInput({ control, trait, index }: { control: any; trait: CategoryTrait, index: number }) {
    const { fields, append, remove } = useFieldArray({
      control,
      name: `traits.${trait.id}`,
    });
    const [tagInput, setTagInput] = React.useState('');

    const addTag = () => {
        if (tagInput.trim() !== '') {
            append(tagInput.trim());
            setTagInput('');
        }
    };
    
    switch (trait.type) {
        case 'text':
        case 'number':
            return (
                <FormField
                    control={control}
                    name={`traits.${trait.id}`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{trait.name}</FormLabel>
                            <FormControl>
                                <Input type={trait.type} {...field} />
                            </FormControl>
                            <FormDescription>{trait.description}</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            );
        case 'tags':
             return (
                <FormItem>
                    <FormLabel>{trait.name}</FormLabel>
                    <div className="flex gap-2">
                        <Input 
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    addTag();
                                }
                            }}
                            placeholder="تگ جدید را وارد کنید و Enter بزنید"
                        />
                        <Button type="button" onClick={addTag}>افزودن</Button>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                        {fields.map((field, index) => (
                             <Badge key={field.id} variant="secondary">
                                {(field as any).value}
                                <button type="button" onClick={() => remove(index)} className="mr-1 p-0.5 rounded-full hover:bg-destructive/20">
                                    <X className="h-3 w-3 text-destructive" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <FormDescription>{trait.description}</FormDescription>
                </FormItem>
            );
        // Add case 'gallery' later
        default:
            return null;
    }
}

export default function BusinessEditPage({ params }: { params: { id: string } }) {
  const { userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [business, setBusiness] = React.useState<Business | null>(null);
  const [categoryTraits, setCategoryTraits] = React.useState<CategoryTrait[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<BusinessFormValues>({
    resolver: zodResolver(businessFormSchema),
  });

  React.useEffect(() => {
    if (authLoading) return;

    if (!userProfile) {
      router.push('/');
      return;
    }

    setLoading(true);
    getBusinessById(params.id)
      .then(async (bus) => {
        if (!bus || bus.userId !== userProfile.uid) {
          return notFound();
        }
        setBusiness(bus);
        form.reset({
          businessName: bus.businessName,
          description: bus.description,
          traits: bus.traits || {},
        });

        if (bus.category) {
          const catData = await getCategoryDataBySlug(bus.category);
          setCategoryTraits(catData?.category.traits || []);
        }
      })
      .catch(() => notFound())
      .finally(() => setLoading(false));
  }, [params.id, authLoading, userProfile, router, form]);
  
  const onSubmit = async (data: BusinessFormValues) => {
      if (!business) return;
      setIsSubmitting(true);
      try {
          await updateBusiness({ businessId: business.id, ...data });
          toast({ title: 'موفق', description: 'اطلاعات کسب‌وکار شما با موفقیت به‌روزرسانی شد.' });
      } catch(err: any) {
          toast({ title: 'خطا', description: err.message, variant: 'destructive' });
      } finally {
          setIsSubmitting(false);
      }
  }
  
  const traitIcons: { [key in CategoryTrait['type']]: React.ElementType } = {
    text: TextCursorInput,
    number: Hash,
    tags: Tag,
    gallery: ImageIcon,
  };


  if (loading || authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 py-8 px-4" dir="rtl">
        <div className="max-w-4xl mx-auto space-y-6">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">پنل ویرایش کسب‌وکار</h1>
                    <p className="text-muted-foreground">اطلاعات کسب‌وکار خود را در اینجا مدیریت کنید.</p>
                </div>
                 <Button variant="ghost" onClick={() => router.back()}>
                    <ArrowLeft className="w-4 h-4 ml-2" />
                    بازگشت
                </Button>
            </header>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><FileText /> اطلاعات پایه</CardTitle>
                            <CardDescription>اطلاعات اصلی و عمومی کسب‌وکار شما.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <FormField
                                control={form.control}
                                name="businessName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نام کسب‌وکار</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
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
                                        <FormControl><Textarea rows={5} {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {categoryTraits.length > 0 && (
                        <Card>
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                     {React.createElement(traitIcons[categoryTraits[0].type] || FileText)}
                                     ویژگی‌های اختصاصی
                                </CardTitle>
                                <CardDescription>این اطلاعات به مشتریان کمک می‌کند شما را بهتر بشناسند.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {categoryTraits.map((trait, index) => (
                                    <TraitInput key={trait.id} control={form.control} trait={trait} index={index}/>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                    
                    <div className="flex justify-end">
                        <Button type="submit" size="lg" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5"/>}
                            {isSubmitting ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    </div>
  );
}
