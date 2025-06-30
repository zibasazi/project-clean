
'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, ListTree, FileText, MapPin, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { createRequest } from '@/app/actions';
import type { Category, FormFieldDefinition } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

// Props definition
interface CreateRequestWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFormSubmit: () => void;
  categories: Category[];
}

// Initial form data structure
const initialFormData = {
  categoryPath: '',
  specifics: {} as Record<string, any>,
  description: '',
  location: '',
};

export function CreateRequestWizard({ open, onOpenChange, onFormSubmit, categories }: CreateRequestWizardProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const totalSteps = useMemo(() => {
    // Step 0: Category, Step 1: Specifics, Step 2: Details, Step 3: Confirm
    const hasSpecificFields = selectedCategory?.specificFields && selectedCategory.specificFields.length > 0;
    return hasSpecificFields ? 4 : 3;
  }, [selectedCategory]);
  
  const progress = useMemo(() => ((step + 1) / totalSteps) * 100, [step, totalSteps]);

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after a short delay to allow animation to finish
    setTimeout(() => {
      setStep(0);
      setFormData(initialFormData);
      setSelectedCategory(null);
    }, 300);
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    // Let's find the full path for the category
    const path: string[] = [category.name];
    let current: Category | undefined = category;
    const allCategories: Category[] = [];
    const flatten = (cats: Category[]) => {
      cats.forEach(c => {
        allCategories.push(c);
        if (c.subCategories) flatten(c.subCategories);
      });
    };
    flatten(categories);

    while(current?.parentId) {
        const parent = allCategories.find(c => c.id === current?.parentId);
        if (parent) {
            path.unshift(parent.name);
            current = parent;
        } else {
            current = undefined;
        }
    }

    setFormData(prev => ({ ...prev, categoryPath: path.join(' / ') }));
    handleNext();
  };

  const handleSpecificsChange = (name: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      specifics: {
        ...prev.specifics,
        [name]: value,
      },
    }));
  };
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    if (!selectedCategory) {
        toast({ title: "خطا", description: "لطفاً یک دسته‌بندی انتخاب کنید.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }
    const result = await createRequest({
        category: formData.categoryPath,
        specifics: formData.specifics,
        description: formData.description,
        location: formData.location,
        jumps: 0,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast({ title: "موفق", description: result.message });
      onFormSubmit();
      handleClose();
    } else {
      toast({ title: "خطا", description: result.message, variant: "destructive" });
    }
  };

  const renderCategorySelector = (categoriesToRender: Category[], onSelect: (cat: Category) => void) => {
    return (
      <div className="space-y-1">
        {categoriesToRender.map(cat => (
          <div key={cat.id}>
            <Button
              variant="ghost"
              className="w-full justify-start text-right h-auto py-2"
              onClick={() => onSelect(cat)}
              disabled={!!(cat.subCategories && cat.subCategories.length > 0)}
            >
              {cat.name}
              {!!(cat.subCategories && cat.subCategories.length > 0) && (
                  <span className="text-xs mr-auto text-muted-foreground">(دارای زیرمجموعه)</span>
              )}
            </Button>
            {cat.subCategories && (
              <div className="mr-4 border-r-2 border-muted pr-2 space-y-1 mt-1">
                {renderCategorySelector(cat.subCategories, onSelect)}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };
  
  const stepsContent = [
    // Step 1: Category
    {
      icon: ListTree,
      title: "انتخاب دسته‌بندی",
      description: "نیازمندی شما در کدام دسته قرار می‌گیرد؟ تنها دسته‌های نهایی قابل انتخاب هستند.",
      content: (
        <div className="max-h-[60vh] overflow-y-auto p-1 -mr-1">
          {renderCategorySelector(categories, handleCategorySelect)}
        </div>
      )
    },
    // Step 2: Specific Fields (Dynamic)
    {
      icon: FileText,
      title: "جزئیات تخصصی",
      description: `لطفاً مشخصات مربوط به "${selectedCategory?.name}" را وارد کنید.`,
      content: (
        <div className="space-y-4">
          {selectedCategory?.specificFields?.map(field => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              {field.type === 'select' ? (
                <Select dir="rtl" onValueChange={(value) => handleSpecificsChange(field.name, value)}>
                  <SelectTrigger id={field.name}>
                    <SelectValue placeholder={field.placeholder || "انتخاب کنید..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === 'textarea' ? (
                 <Textarea
                    id={field.name}
                    placeholder={field.placeholder}
                    value={formData.specifics[field.name] || ''}
                    onChange={(e) => handleSpecificsChange(field.name, e.target.value)}
                  />
              ) : (
                <Input
                  id={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={formData.specifics[field.name] || ''}
                  onChange={(e) => handleSpecificsChange(field.name, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      )
    },
    // Step 3: General Details
    {
      icon: MapPin,
      title: "اطلاعات تکمیلی",
      description: "توضیحات کامل و موقعیت خود را وارد کنید.",
      content: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">توضیحات کامل</Label>
            <Textarea 
              id="description" 
              placeholder="مثال: به یک توسعه‌دهنده React برای یک پروژه سه ماهه نیازمندم..." 
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData(p => ({...p, description: e.target.value}))}
            />
          </div>
           <div className="space-y-2">
            <Label htmlFor="location">موقعیت</Label>
            <Input 
              id="location" 
              placeholder="مثال: تهران، سعادت‌آباد" 
              value={formData.location}
              onChange={(e) => setFormData(p => ({...p, location: e.target.value}))}
            />
          </div>
        </div>
      )
    },
     // Step 4: Confirmation
    {
      icon: CheckCircle,
      title: "تایید و ثبت نهایی",
      description: "اطلاعات زیر را بررسی و در صورت صحت، ثبت نهایی کنید.",
      content: (
        <div className="space-y-3 rounded-md border p-4 bg-muted/50 text-sm">
           <p><strong>دسته بندی:</strong> {formData.categoryPath}</p>
           {Object.keys(formData.specifics).length > 0 && <hr className="my-2"/>}
           {Object.entries(formData.specifics).map(([key, value]) => (
                <p key={key}><strong>{selectedCategory?.specificFields?.find(f => f.name === key)?.label || key}:</strong> {value}</p>
            ))}
           <hr className="my-2"/>
           <p><strong>موقعیت:</strong> {formData.location}</p>
           <p><strong>توضیحات:</strong></p>
           <p className="whitespace-pre-wrap">{formData.description}</p>
        </div>
      )
    }
  ];
  
  // Adjust steps if there are no specific fields
  const hasSpecifics = selectedCategory?.specificFields && selectedCategory.specificFields.length > 0;
  const activeSteps = hasSpecifics
    ? stepsContent
    : [stepsContent[0], stepsContent[2], stepsContent[3]];
  
  const currentStepData = activeSteps[step];
  
  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="rounded-t-2xl p-0 h-[90vh] flex flex-col" dir="rtl">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            {currentStepData.icon && <currentStepData.icon className="w-5 h-5" />}
            {currentStepData.title}
          </SheetTitle>
          <SheetDescription>{currentStepData.description}</SheetDescription>
          <Progress value={progress} className="mt-2 w-full" />
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ x: step > 0 ? 50 : -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {currentStepData.content}
            </motion.div>
          </AnimatePresence>
        </div>

        <SheetFooter className="p-4 border-t gap-2 sm:justify-between flex-row">
          <Button variant="outline" onClick={handleBack} disabled={step === 0}>
            <ArrowLeft className="ms-2 h-4 w-4" />
            قبلی
          </Button>

          {step < totalSteps - 1 ? (
            <Button onClick={handleNext}>
              بعدی
              <ArrowRight className="me-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin me-2 h-4 w-4" />}
              {isSubmitting ? 'در حال ثبت...' : 'ثبت نهایی درخواست'}
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
