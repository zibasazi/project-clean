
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
import { CATEGORIES, type Category, type SubCategory } from "@/lib/constants";
import { CheckCircle } from "lucide-react";


const formSchema = z.object({
  category: z.string({ required_error: "انتخاب دسته بندی الزامی است." }).min(1, "انتخاب دسته بندی الزامی است."),
  subCategory: z.string().optional(),
  budget: z.string().optional(),
  description: z.string({ required_error: "توضیحات الزامی است." }).min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد."),
});

type RequestFormValues = z.infer<typeof formSchema>;

export function RequestForm() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = React.useState<Category | undefined>(undefined);
  const [subcategories, setSubcategories] = React.useState<SubCategory[]>([]);
  const [isSubmitted, setIsSubmitted] = React.useState(false);


  const form = useForm<RequestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      subCategory: "",
      budget: "",
      description: "",
    },
  });

  const watchCategory = form.watch("category");

  React.useEffect(() => {
    if (watchCategory) {
      const category = CATEGORIES.find((c) => c.value === watchCategory);
      setSelectedCategory(category);
      setSubcategories(category?.subCategories || []);
      form.setValue("subCategory", ""); // Reset subcategory when category changes
    } else {
      setSelectedCategory(undefined);
      setSubcategories([]);
    }
  }, [watchCategory, form]);

  function onSubmit(data: RequestFormValues) {
    console.log("Form submitted:", data);
    // Here you would typically send data to a server/API or Genkit flow
    // For now, simulate submission success
    setIsSubmitted(true);
    toast({
      title: "درخواست شما ثبت شد!",
      description: "درخواست شما با موفقیت برای بررسی ارسال گردید.",
      variant: "default", // 'default' variant uses primary color accents
      duration: 5000,
    });
    form.reset();
    setSelectedCategory(undefined);
    setSubcategories([]);
    
    // Revert back to form after a delay
    setTimeout(() => setIsSubmitted(false), 6000);
  }

  if (isSubmitted) {
    return (
      <Card className="w-full max-w-2xl p-6 sm:p-8 md:p-10 bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl text-center animate-in fade-in duration-500">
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
    <Card className="w-full p-6 sm:p-8 md:p-10 bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl animate-in fade-in duration-500">
      <CardHeader className="mb-6">
        <CardTitle className="font-headline text-3xl text-center text-primary tracking-tight">فرم ثبت درخواست</CardTitle>
        <CardDescription className="text-center text-lg text-foreground/80 mt-2">
          لطفاً جزئیات نیازمندی خود را با دقت وارد نمایید.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">دسته بندی اصلی</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} dir="rtl">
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
              enter="transition-opacity duration-300 ease-out"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-200 ease-in"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div> {/* This div ensures Transition has a child that can accept a ref */}
                {selectedCategory && subcategories.length > 0 && (
                  <FormField
                    control={form.control}
                    name="subCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg">زیردسته (اختیاری)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} dir="rtl">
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

            <FormField
              control={form.control}
              name="budget"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">بودجه مدنظر (تومان - اختیاری)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="مثلاً: ۵۰,۰۰۰,۰۰۰ یا توافقی" {...field} 
                      className="text-base h-12 text-right" 
                      dir="rtl"
                    />
                  </FormControl>
                  <FormDescription>
                    در صورت تمایل، بودجه مورد نظر خود را وارد کنید.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">توضیحات کامل و مشخصات</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="جزئیات کامل درخواست خود را اینجا بنویسید. هرچه دقیق‌تر، بهتر..."
                      className="min-h-[150px] text-base leading-relaxed p-4"
                      {...field}
                    />
                  </FormControl>
                   <FormDescription>
                    حداقل ۱۰ کاراکتر مورد نیاز است.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full h-14 text-xl font-semibold bg-accent hover:bg-accent/90 text-accent-foreground transition-all duration-300 ease-in-out transform hover:scale-105">
              ثبت و ارسال درخواست
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

    