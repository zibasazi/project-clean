
'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, ListTree, FileText, MapPin, CheckCircle, MessageSquare, Trash2 } from 'lucide-react';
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
import { ScrollArea } from './ui/scroll-area';
import { LiquidButton } from './ui/liquid-glass-button';

// Props definition
interface CreateRequestWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFormSubmit: () => void;
  categories: Category[];
}

// Initial form data structure
const initialFormData = {
  title: '',
  description: '',
  categoryPath: '',
  categoryValue: '',
  specifics: {} as Record<string, any>,
  location: '',
};

export function CreateRequestWizard({ open, onOpenChange, onFormSubmit, categories }: CreateRequestWizardProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleClear = () => {
    if (step === 0) {
      setFormData(prev => ({ ...prev, title: '', description: '' }));
    }
  }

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

    setFormData(prev => ({ ...prev, categoryPath: path.join(' / '), categoryValue: category.value, specifics: {} }));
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
        title: formData.title,
        description: formData.description,
        category: formData.categoryValue,
        categoryPath: formData.categoryPath,
        specifics: formData.specifics,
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
              className="w-full justify-between text-right h-auto py-3 px-2"
              onClick={() => onSelect(cat)}
              disabled={!!(cat.subCategories && cat.subCategories.length > 0)}
            >
              <span className="font-normal">{cat.name}</span>
              {!!(cat.subCategories && cat.subCategories.length > 0) && (
                  <ArrowLeft className="h-4 w-4 text-muted-foreground"/>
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
  
  const stepDefs = {
    TITLE_DESC: {
      icon: MessageSquare,
      title: 'عنوان و توضیحات آگهی',
      description: 'اطلاعات اصلی نیازمندی خود را وارد کنید.',
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان آگهی *</Label>
            <Input 
              id="title" 
              placeholder="مثال: خریدار پژو ۲۰۶ تیپ ۵ مدل ۹۸" 
              value={formData.title}
              onChange={(e) => setFormData(p => ({...p, title: e.target.value}))}
            />
            <p className="text-xs text-muted-foreground">ویرایش عنوان فقط تا ۳ روز پس از انتشار آگهی ممکن است.</p>
          </div>
           <div className="space-y-2">
            <Label htmlFor="description">توضیحات آگهی *</Label>
            <Textarea 
              id="description" 
              placeholder="جزئیات کامل نیازمندی خود را بنویسید. مثلا: رنگ سفید، کارکرد زیر ۱۰۰ هزار..." 
              rows={6}
              value={formData.description}
              onChange={(e) => setFormData(p => ({...p, description: e.target.value}))}
            />
          </div>
        </div>
      ),
      isNextDisabled: !formData.title || !formData.description,
    },
    CATEGORY: {
      icon: ListTree,
      title: 'انتخاب دسته‌بندی',
      description: 'نیازمندی شما در کدام دسته قرار می‌گیرد؟ تنها دسته‌های نهایی قابل انتخاب هستند.',
      content: (
         <ScrollArea className="max-h-[60vh] p-1 -mr-1">
          {renderCategorySelector(categories, handleCategorySelect)}
         </ScrollArea>
      ),
      isNextDisabled: !selectedCategory,
    },
    SPECIFICS: {
      icon: FileText,
      title: `جزئیات تخصصی برای "${selectedCategory?.name}"`,
      description: `لطفاً مشخصات مربوط به "${selectedCategory?.name}" را وارد کنید.`,
      content: (
        <div className="space-y-4">
          {selectedCategory?.specificFields?.map(field => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              {field.type === 'select' ? (
                <Select dir="rtl" onValueChange={(value) => handleSpecificsChange(field.name, value)} value={formData.specifics[field.name] || ''}>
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
      ),
      isNextDisabled: false,
    },
    LOCATION: {
      icon: MapPin,
      title: 'موقعیت مکانی',
      description: 'موقعیت مورد نظر خود برای این نیازمندی را وارد کنید.',
      content: (
         <div className="space-y-2">
            <Label htmlFor="location">موقعیت *</Label>
            <Input 
              id="location" 
              placeholder="مثال: تهران، سعادت‌آباد" 
              value={formData.location}
              onChange={(e) => setFormData(p => ({...p, location: e.target.value}))}
            />
          </div>
      ),
      isNextDisabled: !formData.location,
    },
    CONFIRM: {
      icon: CheckCircle,
      title: 'تایید و ثبت نهایی',
      description: 'اطلاعات زیر را بررسی و در صورت صحت، ثبت نهایی کنید.',
      content: (
        <div className="space-y-3 rounded-md border p-4 bg-muted/50 text-sm">
           <p><strong>عنوان:</strong> {formData.title}</p>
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
      ),
      isNextDisabled: false,
    }
  };

  const steps = useMemo(() => {
    const activeSteps = [stepDefs.TITLE_DESC, stepDefs.CATEGORY];
    const hasSpecifics = selectedCategory?.specificFields && selectedCategory.specificFields.length > 0;
    if (hasSpecifics) {
        activeSteps.push(stepDefs.SPECIFICS);
    }
    activeSteps.push(stepDefs.LOCATION);
    activeSteps.push(stepDefs.CONFIRM);
    return activeSteps;
  }, [selectedCategory, formData]); // formData dependency for dynamic titles/descriptions
  
  const totalSteps = steps.length;
  const currentStepData = steps[step];
  const progress = ((step + 1) / totalSteps) * 100;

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
        
        <div className="flex-1 overflow-y-auto p-6">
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
            <div>
              {step === 0 && (
                <Button variant="outline" onClick={handleClear}>
                    <Trash2 className="ms-2 h-4 w-4" />
                    پاک کردن اطلاعات
                </Button>
              )}
            </div>
            <div className="flex gap-2">
                <Button variant="outline" onClick={handleBack} disabled={step === 0}>
                    <ArrowLeft className="ms-2 h-4 w-4" />
                    قبلی
                </Button>

                {step < totalSteps - 1 ? (
                    <Button onClick={handleNext} disabled={currentStepData.isNextDisabled}>
                    بعدی
                    <ArrowRight className="me-2 h-4 w-4" />
                    </Button>
                ) : (
                    <LiquidButton size="lg" onClick={handleSubmit} disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="animate-spin me-2 h-4 w-4" />}
                      {isSubmitting ? 'در حال ثبت...' : 'ثبت نهایی درخواست'}
                    </LiquidButton>
                )}
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
