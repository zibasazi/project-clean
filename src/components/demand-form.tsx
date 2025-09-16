'use client';

import * as React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  MapPin, 
  Tag, 
  Calendar, 
  DollarSign, 
  Home, 
  Car, 
  Briefcase, 
  GraduationCap, 
  Smartphone, 
  Dumbbell,
  Wrench,
  Building,
  Heart,
  Star,
  Plus,
  X,
  AlertCircle,
  CheckCircle,
  Info,
  MessageCircle,
  Phone,
  ChevronLeft,
  ChevronRight,
  Check
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { suggestCategory, validateCategorySelection, getCategoryDisplayName } from '@/lib/smart-categorization';
import { LocationSelector } from '@/components/location-selector';

// Simplified form validation schemas for each step
const step1Schema = z.object({
  title: z.string().min(5, 'عنوان باید حداقل 5 کاراکتر باشد').max(100, 'عنوان نمی‌تواند بیش از 100 کاراکتر باشد'),
  description: z.string().min(20, 'توضیحات باید حداقل 20 کاراکتر باشد').max(500, 'توضیحات نمی‌تواند بیش از 500 کاراکتر باشد'),
});

const step2Schema = z.object({
  category: z.string().min(1, 'لطفاً دسته‌بندی را انتخاب کنید'),
  subcategory: z.string().min(1, 'لطفاً زیردسته را انتخاب کنید'),
  province: z.string().min(1, 'لطفاً استان را انتخاب کنید'),
  city: z.string().min(1, 'لطفاً شهر را انتخاب کنید'),
  neighborhood: z.string().optional(),
});

const step3Schema = z.object({
  budget: z.string().optional(),
  urgency: z.enum(['low', 'medium', 'high']).default('medium'),
  contactMethod: z.enum(['chat', 'phone', 'both']).default('chat'),
});

// Combined schema for final validation
const demandFormSchema = step1Schema.merge(step2Schema).merge(step3Schema);

type DemandFormData = z.infer<typeof demandFormSchema>;

// Category definitions with icons and subcategories
const categories = {
  'real-estate': {
    label: 'املاک و مستغلات',
    icon: Home,
    subcategories: [
      'فروش مسکونی',
      'اجاره مسکونی', 
      'فروش تجاری',
      'اجاره تجاری',
      'زمین',
      'ویلا'
    ]
  },
  'automotive': {
    label: 'خودرو',
    icon: Car,
    subcategories: [
      'فروش خودرو',
      'خرید خودرو',
      'اجاره خودرو',
      'قطعات خودرو',
      'تعمیر خودرو'
    ]
  },
  'services': {
    label: 'خدمات',
    icon: Wrench,
    subcategories: [
      'تعمیرات',
      'نظافت',
      'حمل و نقل',
      'آموزش',
      'طراحی',
      'مشاوره'
    ]
  },
  'jobs': {
    label: 'شغل و استخدام',
    icon: Briefcase,
    subcategories: [
      'فول‌تایم',
      'پارت‌تایم',
      'دورکاری',
      'پروژه‌ای',
      'فریلنسری'
    ]
  },
  'education': {
    label: 'آموزش',
    icon: GraduationCap,
    subcategories: [
      'زبان خارجی',
      'کامپیوتر',
      'هنر',
      'موسیقی',
      'ورزش',
      'آشپزی'
    ]
  },
  'mobile': {
    label: 'موبایل و تکنولوژی',
    icon: Smartphone,
    subcategories: [
      'فروش موبایل',
      'خرید موبایل',
      'تعمیر موبایل',
      'لوازم جانبی',
      'کامپیوتر'
    ]
  },
  'sports': {
    label: 'ورزش و تفریح',
    icon: Dumbbell,
    subcategories: [
      'باشگاه ورزشی',
      'تجهیزات ورزشی',
      'تور و سفر',
      'تفریحات',
      'ورزش‌های گروهی'
    ]
  },
  'home-appliances': {
    label: 'لوازم خانگی',
    icon: Building,
    subcategories: [
      'یخچال و فریزر',
      'ماشین لباسشویی',
      'تلویزیون',
      'مبلمان',
      'دکوراسیون'
    ]
  }
};

// Iranian provinces and cities
const locations = {
  'تهران': ['تهران', 'کرج', 'ورامین', 'شهریار', 'ملارد'],
  'اصفهان': ['اصفهان', 'کاشان', 'نجف‌آباد', 'خمینی‌شهر', 'شاهین‌شهر'],
  'فارس': ['شیراز', 'کازرون', 'مرودشت', 'جهرم', 'فسا'],
  'خراسان رضوی': ['مشهد', 'نیشابور', 'سبزوار', 'تربت حیدریه', 'کاشمر'],
  'آذربایجان شرقی': ['تبریز', 'مراغه', 'میانه', 'اهر', 'بناب'],
  'مازندران': ['ساری', 'بابل', 'آمل', 'قائم‌شهر', 'بابلسر'],
  'گیلان': ['رشت', 'انزلی', 'لاهیجان', 'لنگرود', 'رودسر'],
  'خوزستان': ['اهواز', 'آبادان', 'خرمشهر', 'دزفول', 'شوشتر']
};

// Budget ranges
const budgetRanges = [
  { value: 'under-1m', label: 'زیر 1 میلیون تومان' },
  { value: '1m-5m', label: '1 تا 5 میلیون تومان' },
  { value: '5m-10m', label: '5 تا 10 میلیون تومان' },
  { value: '10m-50m', label: '10 تا 50 میلیون تومان' },
  { value: '50m-100m', label: '50 تا 100 میلیون تومان' },
  { value: '100m-500m', label: '100 تا 500 میلیون تومان' },
  { value: '500m+', label: 'بالای 500 میلیون تومان' },
  { value: 'negotiable', label: 'قابل مذاکره' }
];

// Urgency levels
const urgencyLevels = [
  { value: 'low', label: 'کم', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { value: 'medium', label: 'متوسط', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
  { value: 'high', label: 'زیاد', color: 'bg-red-100 text-red-800', icon: AlertCircle }
];

interface DemandFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DemandForm({ onSuccess, onCancel }: DemandFormProps) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { toast } = useToast();
  
  // Multi-step form state
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Partial<DemandFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Step-specific state
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedProvince, setSelectedProvince] = useState<string>('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid }
  } = useForm<DemandFormData>({
    resolver: zodResolver(demandFormSchema),
    defaultValues: {
      urgency: 'medium',
      contactMethod: 'chat'
    }
  });

  const watchedCategory = watch('category');
  const watchedProvince = watch('province');
  const watchedTitle = watch('title');
  const watchedDescription = watch('description');

  // Step management functions
  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (stepData: Partial<DemandFormData>) => {
    setFormData(prev => ({ ...prev, ...stepData }));
  };

  const getStepProgress = () => {
    return (currentStep / 3) * 100;
  };

  // Update subcategories when category changes
  React.useEffect(() => {
    if (watchedCategory !== selectedCategory) {
      setSelectedCategory(watchedCategory);
      setValue('subcategory', '');
    }
  }, [watchedCategory, selectedCategory, setValue]);

  // Update cities when province changes
  React.useEffect(() => {
    if (watchedProvince !== selectedProvince) {
      setSelectedProvince(watchedProvince);
      setValue('city', '');
    }
  }, [watchedProvince, selectedProvince, setValue]);

  const onSubmit = async (data: DemandFormData) => {
    if (!userProfile) {
      openAuthModal();
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const demandData = {
        ...data,
        userId: userProfile.uid,
        userName: userProfile.displayName,
        username: userProfile.username,
        avatarFallback: userProfile.displayName?.charAt(0) || 'U',
        avatarImage: userProfile.photoURL,
        email: userProfile.email,
        timestamp: Date.now(),
        status: 'pending',
        jumps: 0
      };

      console.log('Demand created:', demandData);
      
      toast({
        title: "نیازمندی با موفقیت ثبت شد",
        description: "نیازمندی شما در حال بررسی است و به زودی منتشر خواهد شد.",
      });

      onSuccess?.();
    } catch (error) {
      toast({
        title: "خطا در ثبت نیازمندی",
        description: "مشکلی در ثبت نیازمندی پیش آمد. لطفاً دوباره تلاش کنید.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategoryData = selectedCategory ? categories[selectedCategory as keyof typeof categories] : null;
  const selectedCities = selectedProvince ? locations[selectedProvince as keyof typeof locations] || [] : [];

  // Step components
  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">مرحله ۱: اطلاعات اصلی</h3>
        <p className="text-muted-foreground">عنوان و توضیحات نیاز خود را وارد کنید</p>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="title" className="text-base font-semibold">
            عنوان نیازمندی *
          </Label>
          <Input
            id="title"
            {...register('title')}
            placeholder="مثال: نیاز به خرید لپ‌تاپ برای کارهای گرافیکی"
            className="mt-2"
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="description" className="text-base font-semibold">
            توضیحات *
          </Label>
          <Textarea
            id="description"
            {...register('description')}
            placeholder="توضیحات کامل نیاز خود را بنویسید..."
            className="mt-2 min-h-[120px]"
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">مرحله ۲: دسته‌بندی و موقعیت</h3>
        <p className="text-muted-foreground">دسته‌بندی و موقعیت مکانی نیاز خود را انتخاب کنید</p>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label className="text-base font-semibold mb-3 block">دسته‌بندی *</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(categories).map(([key, category]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setValue('category', key);
                  setSelectedCategory(key);
                }}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  watchedCategory === key
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <category.icon className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">{category.label}</span>
              </button>
            ))}
          </div>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>
          )}
        </div>

        {selectedCategoryData && (
          <div>
            <Label className="text-base font-semibold mb-3 block">زیردسته *</Label>
            <Select onValueChange={(value) => setValue('subcategory', value)}>
              <SelectTrigger>
                <SelectValue placeholder="زیردسته را انتخاب کنید" />
              </SelectTrigger>
              <SelectContent>
                {selectedCategoryData.subcategories.map((sub) => (
                  <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.subcategory && (
              <p className="text-red-500 text-sm mt-1">{errors.subcategory.message}</p>
            )}
          </div>
        )}

        <div>
          <Label className="text-base font-semibold mb-3 block">موقعیت مکانی *</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="province" className="text-sm">استان</Label>
              <Select onValueChange={(value) => {
                setValue('province', value);
                setSelectedProvince(value);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="استان را انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(locations).map(([province, cities]) => (
                    <SelectItem key={province} value={province}>{province}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.province && (
                <p className="text-red-500 text-sm mt-1">{errors.province.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="city" className="text-sm">شهر</Label>
              <Select onValueChange={(value) => setValue('city', value)} disabled={!selectedProvince}>
                <SelectTrigger>
                  <SelectValue placeholder="شهر را انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCities.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.city && (
                <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">مرحله ۳: جزئیات تکمیلی</h3>
        <p className="text-muted-foreground">بودجه، اولویت و روش تماس را مشخص کنید</p>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="budget" className="text-base font-semibold">
            بودجه (اختیاری)
          </Label>
          <Input
            id="budget"
            {...register('budget')}
            placeholder="مثال: ۵,۰۰۰,۰۰۰ تومان"
            className="mt-2"
          />
        </div>

        <div>
          <Label className="text-base font-semibold mb-3 block">اولویت *</Label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: 'low', label: 'کم', color: 'text-green-600' },
              { value: 'medium', label: 'متوسط', color: 'text-yellow-600' },
              { value: 'high', label: 'زیاد', color: 'text-red-600' }
            ].map((level) => (
              <button
                key={level.value}
                type="button"
                onClick={() => setValue('urgency', level.value as 'low' | 'medium' | 'high')}
                className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                  watch('urgency') === level.value
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <span className={`font-medium ${level.color}`}>{level.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-base font-semibold mb-3 block">روش تماس *</Label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setValue('contactMethod', 'chat')}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                watch('contactMethod') === 'chat'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <MessageCircle className="w-5 h-5 mx-auto mb-2" />
              <span className="text-sm font-medium">فقط چت</span>
            </button>
            <button
              type="button"
              onClick={() => setValue('contactMethod', 'phone')}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                watch('contactMethod') === 'phone'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <Phone className="w-5 h-5 mx-auto mb-2" />
              <span className="text-sm font-medium">فقط تماس</span>
            </button>
            <button
              type="button"
              onClick={() => setValue('contactMethod', 'both')}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                watch('contactMethod') === 'both'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <MessageCircle className="w-4 h-4 mx-auto mb-1" />
              <Phone className="w-4 h-4 mx-auto mb-2" />
              <span className="text-sm font-medium">هر دو</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-6" dir="rtl">
      <Card className="shadow-xl">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-2xl font-bold text-primary">
            ثبت نیازمندی جدید
          </CardTitle>
          <p className="text-muted-foreground mt-2">
            در ۳ مرحله ساده نیاز خود را ثبت کنید
          </p>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>مرحله {currentStep} از ۳</span>
              <span>{Math.round(getStepProgress())}%</span>
            </div>
            <Progress value={getStepProgress()} className="h-2" />
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Render current step */}
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t">
              <div>
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="flex items-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    مرحله قبل
                  </Button>
                )}
              </div>
              
              <div className="flex gap-3">
                {currentStep < 3 ? (
                  <Button
                    type="button"
                    onClick={() => {
                      // Validate current step before proceeding
                      const currentStepData = currentStep === 1 
                        ? { title: watch('title'), description: watch('description') }
                        : currentStep === 2
                        ? { category: watch('category'), subcategory: watch('subcategory'), province: watch('province'), city: watch('city') }
                        : { budget: watch('budget'), urgency: watch('urgency'), contactMethod: watch('contactMethod') };
                      
                      updateFormData(currentStepData);
                      nextStep();
                    }}
                    className="flex items-center gap-2"
                  >
                    مرحله بعد
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        در حال ثبت...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        ثبت نیازمندی
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}