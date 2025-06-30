
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Transition } from '@headlessui/react';
import { Rocket, Loader2 } from 'lucide-react';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import type { Category, FormFieldDefinition } from "@/lib/constants";
import { createRequest } from '@/app/actions';

const formSchema = z.object({
  category: z.string({ required_error: "انتخاب دسته بندی الزامی است." }).min(1, "انتخاب دسته بندی الزامی است."),
  subCategory: z.string().optional(),
  description: z.string({ required_error: "توضیحات الزامی است." }).min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد."),
  location: z.string().optional(),
  addJumps: z.boolean().optional(),
  specifics: z.record(z.any()).optional(), // To hold all dynamic fields
});

type RequestFormValues = z.infer<typeof formSchema>;

interface RequestFormProps {
  onFormSubmitSuccess: () => void;
  categories: Category[];
  categoriesLoading: boolean;
}

export function RequestForm({ onFormSubmitSuccess, categories, categoriesLoading }: RequestFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  
  const form = useForm<RequestFormValues>({
    resolver: zodResolver(formSchema),
    shouldUnregister: false, // Keep field values even when hidden
    defaultValues: {
      category: "",
      subCategory: "",
      description: "",
      addJumps: false,
      location: "",
      specifics: {}
    },
  });

  const { watch, setValue, control } = form;

  const watchedCategoryValue = watch("category");
  const watchedSubCategoryValue = watch("subCategory");

  const selectedCategory = React.useMemo(
    () => categories.find((c) => c.id === watchedCategoryValue),
    [watchedCategoryValue, categories]
  );
  
  const subcategories = React.useMemo(
      () => selectedCategory?.subCategories || [],
      [selectedCategory]
  );
  
  const currentSpecificFields = React.useMemo(() => {
    if (!selectedCategory) return [];

    let determinedSpecificFields: FormFieldDefinition[] = [];
    if (watchedSubCategoryValue && subcategories.length > 0) {
      const subCat = subcategories.find(sc => sc.id === watchedSubCategoryValue);
      determinedSpecificFields = subCat?.specificFields || [];
    } else if (subcategories.length === 0 && selectedCategory.specificFields) {
      determinedSpecificFields = selectedCategory.specificFields;
    }
    return determinedSpecificFields;
  }, [selectedCategory, watchedSubCategoryValue, subcategories]);

  React.useEffect(() => {
    setValue("subCategory", "");
  }, [watchedCategoryValue, setValue]);

  async function onSubmit(data: RequestFormValues) {
    setLoading(true);

    const categoryObj = categories.find(c => c.id === data.category);
    const categoryLabel = categoryObj?.name || "";
    
    let subCategoryLabel = "";
    if (data.subCategory && categoryObj?.subCategories) {
      subCategoryLabel = categoryObj.subCategories.find(sc => sc.id === data.subCategory)?.name || "";
    }
    const fullCategoryPath = subCategoryLabel ? `${categoryLabel} > ${subCategoryLabel}` : categoryLabel;

    const payload = {
      category: fullCategoryPath,
      description: data.description,
      specifics: data.specifics || {},
      location: data.location || 'نامشخص',
      jumps: data.addJumps ? 10 : 0,
    };

    try {
      const result = await createRequest(payload);
      if (result.success) {
        toast({
            title: "درخواست شما ثبت شد!",
            description: result.message,
        });
        form.reset();
        onFormSubmitSuccess();
      } else {
        toast({
            title: "خطا در ثبت درخواست",
            description: result.message,
            variant: "destructive",
        });
      }
    } catch (error) {
        console.error("Error submitting request:", error);
        toast({
            title: "خطا در ثبت درخواست",
            description: "یک خطای پیش‌بینی نشده رخ داد.",
            variant: "destructive",
        });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium">دسته بندی اصلی</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""} dir="rtl" disabled={categoriesLoading}>
                  <FormControl>
                    <SelectTrigger className="text-base h-12">
                      <SelectValue placeholder={categoriesLoading ? "در حال بارگذاری..." : "یک دسته بندی انتخاب کنید..."} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id} className="text-base text-right">
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <Transition
            show={subcategories.length > 0}
            enter="transition-opacity duration-300 ease-out" enterFrom="opacity-0" enterTo="opacity-100"
            leave="transition-opacity duration-200 ease-in" leaveFrom="opacity-100" leaveTo="opacity-0"
          >
            <FormField
              control={control}
              name="subCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">زیردسته</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""} dir="rtl">
                    <FormControl>
                      <SelectTrigger className="text-base h-12">
                        <SelectValue placeholder={`یک زیردسته برای ${selectedCategory?.name} انتخاب کنید...`} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {subcategories.map((subCat) => (
                        <SelectItem key={subCat.id} value={subCat.id} className="text-base text-right">
                          {subCat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Transition>
          
          <FormField
              control={control}
              name="location"
              render={({ field }) => (
                  <FormItem>
                      <FormLabel className="text-base font-medium">شهر</FormLabel>
                      <FormControl>
                          <Input placeholder="مثلاً: تهران" {...field} className="text-base h-12 text-right" dir="rtl" value={field.value || ''}/>
                      </FormControl>
                      <FormDescription>شهری که در آن به دنبال نیاز خود هستید را وارد کنید.</FormDescription>
                      <FormMessage />
                  </FormItem>
              )}
          />

          <Transition
            show={currentSpecificFields.length > 0}
            enter="transition-opacity duration-300 ease-out" enterFrom="opacity-0" enterTo="opacity-100"
            leave="transition-opacity duration-200 ease-in" leaveFrom="opacity-100" leaveTo="opacity-0"
          >
            <div className="space-y-6 mt-6">
              {currentSpecificFields.map((sField) => (
                <FormField
                  key={sField.name}
                  control={control}
                  name={`specifics.${sField.name}` as any}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">{sField.label}</FormLabel>
                      {sField.type === 'select' && sField.options ? (
                         <Select onValueChange={field.onChange} value={field.value || ""} dir="rtl">
                           <FormControl>
                             <SelectTrigger className="text-base h-12">
                               <SelectValue placeholder={sField.placeholder || `انتخاب ${sField.label}...`} />
                             </SelectTrigger>
                           </FormControl>
                           <SelectContent>
                             {sField.options.map((option) => (
                               <SelectItem key={option.value} value={option.value} className="text-base text-right">
                                 {option.label}
                               </SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                      ) : sField.type === 'textarea' ? (
                         <FormControl>
                          <Textarea placeholder={sField.placeholder || ''} {...field} className="text-base min-h-[100px] text-right" dir="rtl" value={field.value || ''}/>
                        </FormControl>
                      ) : (
                        <FormControl>
                          <Input placeholder={sField.placeholder || ''} {...field} className="text-base h-12 text-right" dir="rtl" type={sField.type === 'number' ? 'number' : 'text'} value={field.value || ''}/>
                        </FormControl>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </Transition>

          <FormField
            control={control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium">توضیحات کامل و مشخصات</FormLabel>
                <FormControl>
                  <Textarea placeholder="جزئیات کامل درخواست خود را اینجا بنویسید. هرچه دقیق‌تر، بهتر..." className="min-h-[150px] text-base leading-relaxed p-4" {...field} value={field.value || ''}/>
                </FormControl>
                 <FormDescription>حداقل ۱۰ کاراکتر مورد نیاز است.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="addJumps"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm bg-primary/5 dark:bg-primary/10 mt-6">
                <div className="space-y-0.5">
                  <FormLabel className="text-base font-medium flex items-center">
                    <Rocket className="w-5 h-5 me-2 text-primary" />
                    پرش آگهی
                  </FormLabel>
                  <FormDescription>با فعال کردن پرش، آگهی شما بالاتر از آگهی‌های عادی نمایش داده می‌شود. (این قابلیت به زودی فعال خواهد شد)</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} disabled />
                </FormControl>
              </FormItem>
            )}
          />

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105"
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : "ثبت و ارسال درخواست"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
