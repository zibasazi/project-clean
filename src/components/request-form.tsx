
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Transition } from '@headlessui/react';
import { Rocket } from 'lucide-react';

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
import { CATEGORIES, type FormFieldDefinition } from "@/lib/constants";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const baseFormSchema = {
  category: z.string({ required_error: "انتخاب دسته بندی الزامی است." }).min(1, "انتخاب دسته بندی الزامی است."),
  subCategory: z.string().optional(),
  budget: z.string().optional(),
  description: z.string({ required_error: "توضیحات الزامی است." }).min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد."),
  addJumps: z.boolean().optional(),
  location: z.string().optional(),
  area: z.string().optional(),
  mortgageAmount: z.string().optional(),
  rentAmount: z.string().optional(),
  minAreaSize: z.string().optional(),
  numberOfRooms: z.string().optional(),
  minAreaSizeRent: z.string().optional(),
  numberOfRoomsRent: z.string().optional(),
  landUsage: z.string().optional(),
  commercialType: z.string().optional(),
  desiredBrand: z.string().optional(),
  desiredModel: z.string().optional(),
  minimumStorage: z.string().optional(),
  condition: z.string().optional(),
  computerType: z.string().optional(),
  pcBrand: z.string().optional(),
  minRam: z.string().optional(),
  processorFamily: z.string().optional(),
  conditionElectronics: z.string().optional(),
  itemTypeAudioVideo: z.string().optional(),
  brandAudioVideo: z.string().optional(),
  modelAudioVideo: z.string().optional(),
  conditionElectronicsAV: z.string().optional(),
  applianceTypeElec: z.string().optional(),
  brandApplianceElec: z.string().optional(),
  conditionElectronicsAppliance: z.string().optional(),
  consoleItemType: z.string().optional(),
  consoleBrand: z.string().optional(),
  consoleModel_GameTitle: z.string().optional(),
  conditionElectronicsConsole: z.string().optional(),
  desiredCarBrand: z.string().optional(),
  desiredCarModel: z.string().optional(),
  maxMileage: z.string().optional(),
  minManufactureYear: z.string().optional(),
  carColor: z.string().optional(),
  motorcycleBrand: z.string().optional(),
  motorcycleModel: z.string().optional(),
  maxMileageMotor: z.string().optional(),
  minManufactureYearMotor: z.string().optional(),
  motorcycleType: z.string().optional(),
  partName: z.string().optional(),
  vehicleBrandForPart: z.string().optional(),
  vehicleModelForPart: z.string().optional(),
  partCondition: z.string().optional(),
  carTypeNeededRental: z.string().optional(),
  rentalDuration: z.string().optional(),
  rentalLocation: z.string().optional(),
  furnitureType: z.string().optional(),
  materialFurniture: z.string().optional(),
  styleFurniture: z.string().optional(),
  kitchenwareType: z.string().optional(),
  materialKitchenware: z.string().optional(),
  floorCoveringType: z.string().optional(),
  dimensionsTextile: z.string().optional(),
  design_colorTextile: z.string().optional(),
  decorItemType: z.string().optional(),
  styleDecor: z.string().optional(),
  toolOrMaterialNeeded: z.string().optional(),
  quantityNeeded: z.string().optional(),
  conditionToolMaterial: z.string().optional(),
  clothingItemType: z.string().optional(),
  clothingSize: z.string().optional(),
  genderClothing: z.string().optional(),
  clothingCondition: z.string().optional(),
  jewelryType: z.string().optional(),
  materialJewelry: z.string().optional(),
  brandJewelry: z.string().optional(),
  cosmeticProductType: z.string().optional(),
  brandCosmetic: z.string().optional(),
  specificFeatureCosmetic: z.string().optional(),
  itemTypePersonalArt: z.string().optional(),
  bookTitle_Author_Subject: z.string().optional(),
  conditionBookStationery: z.string().optional(),
  kidsItemType: z.string().optional(),
  ageRangeKids: z.string().optional(),
  conditionKidsItem: z.string().optional(),
  instrumentType: z.string().optional(),
  brandInstrument: z.string().optional(),
  conditionInstrument: z.string().optional(),
  leisureItemType: z.string().optional(),
  specificDetailsLeisure: z.string().optional(),
  petRelatedItem: z.string().optional(),
  petTypeNeeded: z.string().optional(),
  petBreed: z.string().optional(),
  petAccessoryNeeded: z.string().optional(),
  subjectNeeded: z.string().optional(),
  educationLevel: z.string().optional(),
  preferredTime: z.string().optional(),
  teachingMethod: z.string().optional(),
  serviceTypeTech: z.string().optional(),
  urgencyTech: z.string().optional(),
  projectLocationTech: z.string().optional(),
  serviceTypeCleanGarden: z.string().optional(),
  propertySizeClean: z.string().optional(),
  frequencyClean: z.string().optional(),
  transportServiceType: z.string().optional(),
  originTransport: z.string().optional(),
  destinationTransport: z.string().optional(),
  dateNeededTransport: z.string().optional(),
  itemToRepairService: z.string().optional(),
  brandModelRepair: z.string().optional(),
  problemDescriptionService: z.string().optional(),
  beautyServiceNeeded: z.string().optional(),
  preferredLocationBeauty: z.string().optional(),
  genderPreferenceBeauty: z.string().optional(),
  eventTypeCatering: z.string().optional(),
  numberOfGuests: z.string().optional(),
  dateOfEvent: z.string().optional(),
  eventLocation: z.string().optional(),
  jobTitleSought: z.string().optional(),
  experienceLevelSought: z.string().optional(),
  employmentTypeSought: z.string().optional(),
  skillsRequiredSought: z.string().optional(),
  workLocationSought: z.string().optional(),
};

const formSchema = z.object(baseFormSchema);

export type RequestFormValues = z.infer<typeof formSchema>;

interface RequestFormProps {
  onFormSubmitSuccess: () => void;
}

export function RequestForm({ onFormSubmitSuccess }: RequestFormProps) {
  const { toast } = useToast();
  const [user, loading] = useAuthState(auth);
  
  const form = useForm<RequestFormValues>({
    resolver: zodResolver(formSchema),
    shouldUnregister: true,
    defaultValues: {
      category: "",
      subCategory: "",
      budget: "",
      description: "",
      addJumps: false,
      ...Object.fromEntries(Object.keys(baseFormSchema).filter(k => !['category', 'subCategory', 'budget', 'description', 'addJumps', 'location'].includes(k)).map(key => [key, ""])),
    },
  });

  const { watch, setValue } = form;

  const watchedCategoryValue = watch("category");
  const watchedSubCategoryValue = watch("subCategory");

  const selectedCategory = React.useMemo(
    () => CATEGORIES.find((c) => c.value === watchedCategoryValue),
    [watchedCategoryValue]
  );
  
  const subcategories = React.useMemo(
      () => selectedCategory?.subCategories || [],
      [selectedCategory]
  );
  
  const currentSpecificFields = React.useMemo(() => {
    if (!selectedCategory) return [];

    let determinedSpecificFields: FormFieldDefinition[] = [];
    if (watchedSubCategoryValue && subcategories.length > 0) {
      const subCat = subcategories.find(sc => sc.value === watchedSubCategoryValue);
      determinedSpecificFields = subCat?.specificFields || [];
    } else if (subcategories.length === 0 && selectedCategory.specificFields) {
      determinedSpecificFields = selectedCategory.specificFields;
    }
    return determinedSpecificFields;
  }, [selectedCategory, watchedSubCategoryValue, subcategories]);

  React.useEffect(() => {
    setValue("subCategory", "");
  }, [watchedCategoryValue, setValue]);

  const shouldShowGeneralBudget = React.useMemo(() => {
    if (selectedCategory?.value === 'real_estate' && watchedSubCategoryValue === 'mortgage_rent') {
      return false;
    }
    const hasSpecificPriceField = currentSpecificFields.some(field => 
      field.name === 'mortgageAmount' || field.name === 'rentAmount'
    );
    if (hasSpecificPriceField) return false;

    return true;
  }, [selectedCategory, watchedSubCategoryValue, currentSpecificFields]);

  async function onSubmit(data: RequestFormValues) {
    if (!user) {
        toast({ title: "خطا", description: "برای ثبت آگهی باید وارد شوید.", variant: "destructive" });
        return;
    }

    const categoryObj = CATEGORIES.find(c => c.value === data.category);
    const categoryLabel = categoryObj?.label || data.category;
    
    let subCategoryLabel = "";
    if (data.subCategory && categoryObj?.subCategories) {
      subCategoryLabel = categoryObj.subCategories.find(sc => sc.value === data.subCategory)?.label || "";
    }
    const fullCategoryPath = subCategoryLabel ? `${categoryLabel} > ${subCategoryLabel}` : categoryLabel;

    let specificDetails = "";
    if (categoryObj) {
        const fieldsToShow = data.subCategory 
            ? categoryObj.subCategories?.find(sc => sc.value === data.subCategory)?.specificFields
            : categoryObj.specificFields;
        
        if (fieldsToShow) {
            specificDetails = fieldsToShow
                .map(field => {
                    const value = data[field.name as keyof RequestFormValues];
                    if (value && typeof value === 'string' && value.trim() !== '') {
                        const optionLabel = field.options?.find(opt => opt.value === value)?.label;
                        return `${field.label}: ${optionLabel || value}`;
                    }
                    return null;
                })
                .filter(Boolean)
                .join('\n');
        }
    }
     if (data.budget && !(data.mortgageAmount || data.rentAmount)) {
       const budgetLine = `بودجه مدنظر: ${data.budget}`;
       specificDetails = specificDetails ? `${specificDetails}\n${budgetLine}` : budgetLine;
    }

    const newRequestDescription = specificDetails ? `${data.description}\n\nجزئیات تکمیلی:\n${specificDetails}` : data.description;

    try {
        await addDoc(collection(db, 'requests'), {
            userId: user.uid,
            userName: user.displayName || 'کاربر ناشناس',
            avatarImage: user.photoURL || '',
            avatarFallback: user.displayName?.charAt(0) || 'ک',
            category: fullCategoryPath,
            description: newRequestDescription,
            location: data.location || 'نامشخص',
            jumps: data.addJumps ? 10 : 0,
            timestamp: serverTimestamp(),
        });

        toast({
            title: "درخواست شما ثبت شد!",
            description: "درخواست شما با موفقیت در سامانه ثبت گردید.",
        });
        
        form.reset();
        onFormSubmitSuccess();
    } catch (error) {
        console.error("Error adding document: ", error);
        toast({
            title: "خطا در ثبت درخواست",
            description: "مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید.",
            variant: "destructive",
        });
    }
  }

  return (
    <div className="w-full">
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
            show={subcategories.length > 0}
            enter="transition-opacity duration-300 ease-out"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-200 ease-in"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div>
              <FormField
                control={form.control}
                name="subCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">زیردسته</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""} dir="rtl">
                      <FormControl>
                        <SelectTrigger className="text-base h-12">
                          <SelectValue placeholder={`یک زیردسته برای ${selectedCategory?.label} انتخاب کنید...`} />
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
            </div>
          </Transition>
          
          <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                  <FormItem>
                      <FormLabel className="text-base font-medium">شهر</FormLabel>
                      <FormControl>
                          <Input 
                              placeholder="مثلاً: تهران" {...field} 
                              className="text-base h-12 text-right" 
                              dir="rtl"
                              value={field.value || ''}
                          />
                      </FormControl>
                      <FormDescription>
                          شهری که در آن به دنبال نیاز خود هستید را وارد کنید.
                      </FormDescription>
                      <FormMessage />
                  </FormItem>
              )}
          />

          <Transition
            show={currentSpecificFields.length > 0}
            enter="transition-opacity duration-300 ease-out"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-200 ease-in"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="space-y-6 mt-6">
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
                      ) : sField.type === 'textarea' ? (
                         <FormControl>
                          <Textarea
                            placeholder={sField.placeholder || ''}
                            {...formHookField}
                            className="text-base min-h-[100px] text-right"
                            dir="rtl"
                            value={formHookField.value || ''}
                          />
                        </FormControl>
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

          <FormField
            control={form.control}
            name="addJumps"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm bg-primary/5 dark:bg-primary/10 mt-6">
                <div className="space-y-0.5">
                  <FormLabel className="text-base font-medium flex items-center">
                    <Rocket className="w-5 h-5 me-2 text-primary" />
                    پرش آگهی
                  </FormLabel>
                  <FormDescription>
                    با فعال کردن پرش، آگهی شما بالاتر از آگهی‌های عادی نمایش داده می‌شود. (این قابلیت به زودی فعال خواهد شد)
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled 
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105"
            disabled={loading}
          >
            {loading ? "در حال ارسال..." : "ثبت و ارسال درخواست"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
