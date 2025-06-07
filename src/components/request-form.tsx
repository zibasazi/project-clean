
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Transition } from '@headlessui/react';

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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CATEGORIES, type Category, type SubCategory, type FormFieldDefinition } from "@/lib/constants";
import { CheckCircle } from "lucide-react";

// Base schema
const baseFormSchema = {
  category: z.string({ required_error: "انتخاب دسته بندی الزامی است." }).min(1, "انتخاب دسته بندی الزامی است."),
  subCategory: z.string().optional(),
  budget: z.string().optional(),
  description: z.string({ required_error: "توضیحات الزامی است." }).min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد."),
  // Real estate specific fields
  area: z.string().optional(),
  mortgageAmount: z.string().optional(),
  rentAmount: z.string().optional(),
  minAreaSize: z.string().optional(),
  numberOfRooms: z.string().optional(),
  minAreaSizeRent: z.string().optional(),
  numberOfRoomsRent: z.string().optional(),
  landUsage: z.string().optional(),
  commercialType: z.string().optional(),
  // Electronics -> Mobile & Tablet specific fields
  desiredBrand: z.string().optional(),
  desiredModel: z.string().optional(),
  minimumStorage: z.string().optional(),
  condition: z.string().optional(),
  // Electronics -> Computer & Laptop specific fields
  computerType: z.string().optional(),
  pcBrand: z.string().optional(),
  minRam: z.string().optional(),
  processorFamily: z.string().optional(),
  // Services -> Educational specific fields
  subjectNeeded: z.string().optional(),
  educationLevel: z.string().optional(),
  preferredTime: z.string().optional(),
  // Vehicles -> Car Purchase specific fields
  desiredCarBrand: z.string().optional(),
  desiredCarModel: z.string().optional(),
  maxMileage: z.string().optional(),
  minManufactureYear: z.string().optional(),
  carColor: z.string().optional(),
};

const formSchema = z.object(baseFormSchema);

type RequestFormValues = z.infer<typeof formSchema>;

const ALL_SPECIFIC_FIELD_NAMES = Object.keys(baseFormSchema).filter(
  key => !['category', 'subCategory', 'budget', 'description'].includes(key)
) as Array<keyof Omit<RequestFormValues, 'category' | 'subCategory' | 'budget' | 'description'>>;


export function RequestForm() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = React.useState<Category | undefined>(undefined);
  const [subcategories, setSubcategories] = React.useState<SubCategory[]>([]);
  const [currentSpecificFields, setCurrentSpecificFields] = React.useState<FormFieldDefinition[]>([]);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  
  const form = useForm<RequestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      subCategory: "",
      budget: "",
      description: "",
      // Initialize all potential specific fields to empty
      area: "",
      mortgageAmount: "",
      rentAmount: "",
      minAreaSize: "",
      numberOfRooms: "",
      minAreaSizeRent: "",
      numberOfRoomsRent: "",
      landUsage: "",
      commercialType: "",
      desiredBrand: "",
      desiredModel: "",
      minimumStorage: "",
      condition: "",
      computerType: "",
      pcBrand: "",
      minRam: "",
      processorFamily: "",
      subjectNeeded: "",
      educationLevel: "",
      preferredTime: "",
      desiredCarBrand: "",
      desiredCarModel: "",
      maxMileage: "",
      minManufactureYear: "",
      carColor: "",
    },
  });

  const watchedCategoryValue = form.watch("category");
  const watchedSubCategoryValue = form.watch("subCategory");

  React.useEffect(() => {
    const newCategory = CATEGORIES.find((c) => c.value === watchedCategoryValue);
    const categoryChanged = newCategory?.value !== selectedCategory?.value;

    if (categoryChanged) {
      // Reset subCategory and all specific fields if category changes
      form.setValue("subCategory", "", { shouldValidate: true, shouldDirty: true });
      ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
        form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
      });
      setSelectedCategory(newCategory);
      setSubcategories(newCategory?.subCategories || []);
      setCurrentSpecificFields(newCategory?.specificFields || []); // Handle categories with direct specific fields
    } else {
      setSelectedCategory(newCategory);
      setSubcategories(newCategory?.subCategories || []);
    }
    
    // Determine specific fields based on category and subCategory
    let determinedSpecificFields: FormFieldDefinition[] = [];
    if (newCategory) {
      if (watchedSubCategoryValue && newCategory.subCategories?.length) {
        const subCat = newCategory.subCategories.find(sc => sc.value === watchedSubCategoryValue);
        determinedSpecificFields = subCat?.specificFields || [];
         // If subcategory changes, reset only fields not in the new subcategory's specificFields
        if (!categoryChanged) {
            const currentSubCatFields = determinedSpecificFields.map(f => f.name);
            ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
                if (!currentSubCatFields.includes(fieldName)) {
                    form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
                }
            });
        }

      } else if ((!newCategory.subCategories || newCategory.subCategories.length === 0) && newCategory.specificFields) {
        // Category has specific fields but no subcategories, or no subcategory selected yet
        determinedSpecificFields = newCategory.specificFields;
         if (!categoryChanged) { // only reset if subcategory was deselected or category has no subcategories
            const currentCatFields = determinedSpecificFields.map(f => f.name);
            ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
                if (!currentCatFields.includes(fieldName)) {
                    form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
                }
            });
        }
      } else if (!watchedSubCategoryValue && !categoryChanged) {
        // Subcategory was deselected, clear all specific fields
        ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
            form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
        });
      }
    } else {
        // No category selected, clear all specific fields
        ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
            form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
        });
    }
    setCurrentSpecificFields(determinedSpecificFields);

  }, [watchedCategoryValue, watchedSubCategoryValue, form, selectedCategory?.value]);


  const shouldShowGeneralBudget = React.useMemo(() => {
    if (selectedCategory?.value === 'real_estate' && watchedSubCategoryValue === 'mortgage_rent') {
      return false;
    }
    // Also hide general budget if specific fields for pricing are present in currentSpecificFields
    const hasSpecificPriceField = currentSpecificFields.some(field => 
      field.name === 'mortgageAmount' || field.name === 'rentAmount' // Add other specific price fields if any
    );
    if (hasSpecificPriceField) return false;

    return true; // Show by default if no specific condition hides it
  }, [selectedCategory, watchedSubCategoryValue, currentSpecificFields]);

  function onSubmit(data: RequestFormValues) {
    const relevantData: Partial<RequestFormValues> = {
      category: data.category,
      description: data.description,
    };
    if (data.subCategory) {
      relevantData.subCategory = data.subCategory;
    }
    if (shouldShowGeneralBudget && data.budget) {
      relevantData.budget = data.budget;
    }
    currentSpecificFields.forEach(field => {
      if (data[field.name as keyof RequestFormValues]) {
        relevantData[field.name as keyof RequestFormValues] = data[field.name as keyof RequestFormValues];
      }
    });
    console.log("Form submitted:", relevantData);
    setIsSubmitted(true);
    toast({
      title: "درخواست شما ثبت شد!",
      description: "درخواست شما با موفقیت برای بررسی ارسال گردید.",
      variant: "default",
      duration: 5000,
    });
    
    // Reset form fields to their default empty values
    form.reset(); 
    setSelectedCategory(undefined);
    setSubcategories([]);
    setCurrentSpecificFields([]);
        
    setTimeout(() => setIsSubmitted(false), 6000);
  }

  if (isSubmitted) {
    return (
      <Card className="w-full max-w-2xl p-6 sm:p-8 md:p-10 bg-card backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl text-center animate-in fade-in duration-500">
        <CardHeader>
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
            <CheckCircle className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl text-primary">درخواست شما با موفقیت ثبت شد</CardTitle>
          <CardDescription className="text-muted-foreground text-lg mt-2">
            از اینکه نیاز خود را با ما در میان گذاشتید سپاسگزاریم. نتیجه در اسرع وقت به اطلاع شما خواهد رسید.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full p-6 sm:p-8 md:p-10 bg-card backdrop-blur-xl border-border/50 rounded-2xl shadow-2xl animate-in fade-in duration-500">
      <CardHeader className="mb-6">
        <CardTitle className="font-headline text-3xl text-center text-primary tracking-tight">فرم ثبت درخواست</CardTitle>
        <CardDescription className="text-center text-lg text-foreground/80 mt-2">
          لطفاً جزئیات نیازمندی خود را با دقت وارد نمایید.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">دسته بندی اصلی</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""} dir="rtl">
                    <FormControl>
                      <SelectTrigger className="text-base h-12">
                        <SelectValue placeholder="یک دسته بندی انتخاب کنید..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value} className="text-base text-right">
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Transition
              show={!!(selectedCategory && subcategories.length > 0)}
              as={React.Fragment}
              enter="transition-opacity duration-300 ease-out"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-200 ease-in"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div>
                {selectedCategory && subcategories.length > 0 && (
                  <FormField
                    control={form.control}
                    name="subCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">زیردسته</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""} dir="rtl">
                          <FormControl>
                            <SelectTrigger className="text-base h-12">
                              <SelectValue placeholder={`یک زیردسته برای ${selectedCategory.label} انتخاب کنید...`} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {subcategories.map((subCat) => (
                              <SelectItem key={subCat.value} value={subCat.value} className="text-base text-right">
                                {subCat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </Transition>
            
            <Transition
              show={currentSpecificFields.length > 0}
              as={React.Fragment}
              enter="transition-opacity duration-300 ease-out"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-200 ease-in"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className={`space-y-6 ${currentSpecificFields.length === 0 ? 'hidden' : 'mt-6'}`}>
                {currentSpecificFields.map((sField) => (
                  <FormField
                    key={sField.name}
                    control={form.control}
                    name={sField.name as keyof RequestFormValues}
                    render={({ field: formHookField }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">{sField.label}</FormLabel>
                        {sField.type === 'select' && sField.options ? (
                           <Select onValueChange={formHookField.onChange} value={formHookField.value || ""} dir="rtl">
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
                        ) : (
                          <FormControl>
                            <Input
                              placeholder={sField.placeholder || ''}
                              {...formHookField}
                              className="text-base h-12 text-right"
                              dir="rtl"
                              type={sField.type === 'number' ? 'number' : 'text'}
                              value={formHookField.value || ''}
                            />
                          </FormControl>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </Transition>

            <Transition
              show={shouldShowGeneralBudget}
              as={React.Fragment}
              enter="transition-opacity duration-300 ease-out"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-200 ease-in"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div>
                {shouldShowGeneralBudget && (
                    <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="text-base font-medium">بودجه مدنظر (تومان - اختیاری)</FormLabel>
                        <FormControl>
                            <Input 
                            placeholder="مثلاً: ۵۰,۰۰۰,۰۰۰ یا توافقی" {...field} 
                            className="text-base h-12 text-right" 
                            dir="rtl"
                            value={field.value || ''}
                            />
                        </FormControl>
                        <FormDescription>
                            در صورت تمایل، بودجه کلی مورد نظر خود را وارد کنید.
                        </FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                )}
              </div>
            </Transition>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">توضیحات کامل و مشخصات</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="جزئیات کامل درخواست خود را اینجا بنویسید. هرچه دقیق‌تر، بهتر..."
                      className="min-h-[150px] text-base leading-relaxed p-4"
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                   <FormDescription>
                    حداقل ۱۰ کاراکتر مورد نیاز است.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full h-14 text-lg font-semibold bg-accent hover:bg-accent/90 text-accent-foreground transition-all duration-300 ease-in-out transform hover:scale-105">
              ثبت و ارسال درخواست
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
