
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
  conditionElectronics: z.string().optional(),
  // Electronics -> Audio/Video specific fields
  itemTypeAudioVideo: z.string().optional(),
  brandAudioVideo: z.string().optional(),
  modelAudioVideo: z.string().optional(),
  conditionElectronicsAV: z.string().optional(),
  // Electronics -> Home Appliances Electric specific fields
  applianceTypeElec: z.string().optional(),
  brandApplianceElec: z.string().optional(),
  conditionElectronicsAppliance: z.string().optional(),
  // Electronics -> Game Console specific fields
  consoleItemType: z.string().optional(),
  consoleBrand: z.string().optional(),
  consoleModel_GameTitle: z.string().optional(),
  conditionElectronicsConsole: z.string().optional(),
  // Vehicles -> Car Purchase specific fields
  desiredCarBrand: z.string().optional(),
  desiredCarModel: z.string().optional(),
  maxMileage: z.string().optional(),
  minManufactureYear: z.string().optional(),
  carColor: z.string().optional(),
  // Vehicles -> Motorcycle Purchase specific fields
  motorcycleBrand: z.string().optional(),
  motorcycleModel: z.string().optional(),
  maxMileageMotor: z.string().optional(),
  minManufactureYearMotor: z.string().optional(),
  motorcycleType: z.string().optional(),
  // Vehicles -> Car Parts specific fields
  partName: z.string().optional(),
  vehicleBrandForPart: z.string().optional(),
  vehicleModelForPart: z.string().optional(),
  partCondition: z.string().optional(),
  // Vehicles -> Car Rental specific fields
  carTypeNeededRental: z.string().optional(),
  rentalDuration: z.string().optional(),
  rentalLocation: z.string().optional(),
  // Home & Kitchen -> Furniture specific fields
  furnitureType: z.string().optional(),
  materialFurniture: z.string().optional(),
  styleFurniture: z.string().optional(),
  // Home & Kitchen -> Kitchenware specific fields
  kitchenwareType: z.string().optional(),
  materialKitchenware: z.string().optional(),
  // Home & Kitchen -> Floor Covering specific fields
  floorCoveringType: z.string().optional(),
  dimensionsTextile: z.string().optional(),
  design_colorTextile: z.string().optional(),
  // Home & Kitchen -> Decorative & Lighting specific fields
  decorItemType: z.string().optional(),
  styleDecor: z.string().optional(),
  // Home & Kitchen -> Tools & Building Materials specific fields
  toolOrMaterialNeeded: z.string().optional(),
  quantityNeeded: z.string().optional(),
  conditionToolMaterial: z.string().optional(),
  // Personal Items -> Clothing & Footwear specific fields
  clothingItemType: z.string().optional(),
  clothingSize: z.string().optional(),
  genderClothing: z.string().optional(),
  clothingCondition: z.string().optional(),
  // Personal Items -> Jewelry & Watches specific fields
  jewelryType: z.string().optional(),
  materialJewelry: z.string().optional(),
  brandJewelry: z.string().optional(),
  // Personal Items -> Cosmetics & Health specific fields
  cosmeticProductType: z.string().optional(),
  brandCosmetic: z.string().optional(),
  specificFeatureCosmetic: z.string().optional(),
  // Personal Items -> Books, Stationery & Art specific fields
  itemTypePersonalArt: z.string().optional(),
  bookTitle_Author_Subject: z.string().optional(),
  conditionBookStationery: z.string().optional(),
  // Personal Items -> Kids & Toys specific fields
  kidsItemType: z.string().optional(),
  ageRangeKids: z.string().optional(),
  conditionKidsItem: z.string().optional(),
  // Leisure & Hobbies -> Musical Instruments specific fields
  instrumentType: z.string().optional(),
  brandInstrument: z.string().optional(),
  conditionInstrument: z.string().optional(),
  // Leisure & Hobbies -> Sports, Travel, Tickets specific fields
  leisureItemType: z.string().optional(),
  specificDetailsLeisure: z.string().optional(),
  // Leisure & Hobbies -> Pets & Accessories specific fields
  petRelatedItem: z.string().optional(),
  petTypeNeeded: z.string().optional(),
  petBreed: z.string().optional(),
  petAccessoryNeeded: z.string().optional(),
  // Services -> Educational specific fields
  subjectNeeded: z.string().optional(),
  educationLevel: z.string().optional(),
  preferredTime: z.string().optional(),
  teachingMethod: z.string().optional(),
  // Services -> Technical & Engineering specific fields
  serviceTypeTech: z.string().optional(),
  urgencyTech: z.string().optional(),
  projectLocationTech: z.string().optional(),
  // Services -> Cleaning & Gardening specific fields
  serviceTypeCleanGarden: z.string().optional(),
  propertySizeClean: z.string().optional(),
  frequencyClean: z.string().optional(),
  // Services -> Transportation & Moving specific fields
  transportServiceType: z.string().optional(),
  originTransport: z.string().optional(),
  destinationTransport: z.string().optional(),
  dateNeededTransport: z.string().optional(),
  // Services -> Repair & Maintenance specific fields
  itemToRepairService: z.string().optional(),
  brandModelRepair: z.string().optional(),
  problemDescriptionService: z.string().optional(),
  // Services -> Beauty & Health specific fields
  beautyServiceNeeded: z.string().optional(),
  preferredLocationBeauty: z.string().optional(),
  genderPreferenceBeauty: z.string().optional(),
  // Services -> Events & Catering specific fields
  eventTypeCatering: z.string().optional(),
  numberOfGuests: z.string().optional(),
  dateOfEvent: z.string().optional(),
  eventLocation: z.string().optional(),
  // Workforce & Specialist Request specific fields
  jobTitleSought: z.string().optional(),
  experienceLevelSought: z.string().optional(),
  employmentTypeSought: z.string().optional(),
  skillsRequiredSought: z.string().optional(),
  workLocationSought: z.string().optional(),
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
      conditionElectronics: "",
      itemTypeAudioVideo: "",
      brandAudioVideo: "",
      modelAudioVideo: "",
      conditionElectronicsAV: "",
      applianceTypeElec: "",
      brandApplianceElec: "",
      conditionElectronicsAppliance: "",
      consoleItemType: "",
      consoleBrand: "",
      consoleModel_GameTitle: "",
      conditionElectronicsConsole: "",
      desiredCarBrand: "",
      desiredCarModel: "",
      maxMileage: "",
      minManufactureYear: "",
      carColor: "",
      motorcycleBrand: "",
      motorcycleModel: "",
      maxMileageMotor: "",
      minManufactureYearMotor: "",
      motorcycleType: "",
      partName: "",
      vehicleBrandForPart: "",
      vehicleModelForPart: "",
      partCondition: "",
      carTypeNeededRental: "",
      rentalDuration: "",
      rentalLocation: "",
      furnitureType: "",
      materialFurniture: "",
      styleFurniture: "",
      kitchenwareType: "",
      materialKitchenware: "",
      floorCoveringType: "",
      dimensionsTextile: "",
      design_colorTextile: "",
      decorItemType: "",
      styleDecor: "",
      toolOrMaterialNeeded: "",
      quantityNeeded: "",
      conditionToolMaterial: "",
      clothingItemType: "",
      clothingSize: "",
      genderClothing: "",
      clothingCondition: "",
      jewelryType: "",
      materialJewelry: "",
      brandJewelry: "",
      cosmeticProductType: "",
      brandCosmetic: "",
      specificFeatureCosmetic: "",
      itemTypePersonalArt: "",
      bookTitle_Author_Subject: "",
      conditionBookStationery: "",
      kidsItemType: "",
      ageRangeKids: "",
      conditionKidsItem: "",
      instrumentType: "",
      brandInstrument: "",
      conditionInstrument: "",
      leisureItemType: "",
      specificDetailsLeisure: "",
      petRelatedItem: "",
      petTypeNeeded: "",
      petBreed: "",
      petAccessoryNeeded: "",
      subjectNeeded: "",
      educationLevel: "",
      preferredTime: "",
      teachingMethod: "",
      serviceTypeTech: "",
      urgencyTech: "",
      projectLocationTech: "",
      serviceTypeCleanGarden: "",
      propertySizeClean: "",
      frequencyClean: "",
      transportServiceType: "",
      originTransport: "",
      destinationTransport: "",
      dateNeededTransport: "",
      itemToRepairService: "",
      brandModelRepair: "",
      problemDescriptionService: "",
      beautyServiceNeeded: "",
      preferredLocationBeauty: "",
      genderPreferenceBeauty: "",
      eventTypeCatering: "",
      numberOfGuests: "",
      dateOfEvent: "",
      eventLocation: "",
      jobTitleSought: "",
      experienceLevelSought: "",
      employmentTypeSought: "",
      skillsRequiredSought: "",
      workLocationSought: "",
    },
  });

  const watchedCategoryValue = form.watch("category");
  const watchedSubCategoryValue = form.watch("subCategory");

  React.useEffect(() => {
    const newCategory = CATEGORIES.find((c) => c.value === watchedCategoryValue);
    const categoryChanged = newCategory?.value !== selectedCategory?.value;

    if (categoryChanged) {
      form.setValue("subCategory", "", { shouldValidate: true, shouldDirty: true });
      ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
        form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
      });
      setSelectedCategory(newCategory);
      setSubcategories(newCategory?.subCategories || []);
      setCurrentSpecificFields(newCategory?.specificFields || []); 
    } else {
      setSelectedCategory(newCategory);
      setSubcategories(newCategory?.subCategories || []);
    }
    
    let determinedSpecificFields: FormFieldDefinition[] = [];
    if (newCategory) {
      if (watchedSubCategoryValue && newCategory.subCategories?.length) {
        const subCat = newCategory.subCategories.find(sc => sc.value === watchedSubCategoryValue);
        determinedSpecificFields = subCat?.specificFields || [];
        if (!categoryChanged) {
            const currentSubCatFields = determinedSpecificFields.map(f => f.name);
            ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
                if (!currentSubCatFields.includes(fieldName)) {
                    form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
                }
            });
        }

      } else if ((!newCategory.subCategories || newCategory.subCategories.length === 0) && newCategory.specificFields) {
        determinedSpecificFields = newCategory.specificFields;
         if (!categoryChanged) { 
            const currentCatFields = determinedSpecificFields.map(f => f.name);
            ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
                if (!currentCatFields.includes(fieldName)) {
                    form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
                }
            });
        }
      } else if (!watchedSubCategoryValue && !categoryChanged) {
        ALL_SPECIFIC_FIELD_NAMES.forEach(fieldName => {
            form.resetField(fieldName as keyof RequestFormValues, { defaultValue: "" });
        });
      }
    } else {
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
    const hasSpecificPriceField = currentSpecificFields.some(field => 
      field.name === 'mortgageAmount' || field.name === 'rentAmount'
    );
    if (hasSpecificPriceField) return false;

    return true;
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
    
    form.reset(); 
    setSelectedCategory(undefined);
    setSubcategories([]);
    setCurrentSpecificFields([]);
        
    setTimeout(() => setIsSubmitted(false), 6000);
  }

  if (isSubmitted) {
    return (
      <Card className="w-full max-w-2xl p-6 sm:p-8 md:p-10 bg-card/75 dark:bg-card/75 backdrop-blur-lg border-border/40 rounded-2xl shadow-xl text-center animate-in fade-in duration-500">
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
    <Card className="w-full p-6 sm:p-8 md:p-10 bg-card/75 dark:bg-card/75 backdrop-blur-lg border-border/40 rounded-2xl shadow-xl animate-in fade-in duration-500">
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
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              ثبت و ارسال درخواست
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
