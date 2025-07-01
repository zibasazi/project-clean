
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/constants';
import { ChevronLeft, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface CategorySelectorProps {
  nestedCategories: Category[];
  onSelectCategory: (categoryValue: string) => void;
  categoryIcons: { [key: string]: React.ElementType };
  isDesktop: boolean;
}

export function CategorySelector({
  nestedCategories,
  onSelectCategory,
  categoryIcons,
  isDesktop,
}: CategorySelectorProps) {
  const [activeCategory, setActiveCategory] = React.useState<Category | null>(null);

  // Set the first category as active by default
  React.useEffect(() => {
    if (nestedCategories.length > 0 && !activeCategory) {
      setActiveCategory(nestedCategories[0]);
    }
  }, [nestedCategories, activeCategory]);

  const handleSetActiveCategory = (category: Category) => {
    setActiveCategory(category);
  };
  
  const MainCategoryButton = ({ category }: { category: Category }) => {
    const Icon = categoryIcons[category.slug] || SlidersHorizontal;
    const isActive = category.id === activeCategory?.id;

    return (
      <button
        onMouseEnter={isDesktop ? () => handleSetActiveCategory(category) : undefined}
        onClick={() => handleSetActiveCategory(category)}
        className={cn(
          "flex items-center justify-between w-full p-3 rounded-md text-sm transition-colors text-right",
          isActive ? "bg-muted text-primary font-semibold" : "hover:bg-muted"
        )}
      >
        <div className="flex items-center gap-3">
          <Icon className="h-5 w-5" />
          <span className="truncate">{category.name}</span>
        </div>
        <ChevronLeft className="h-4 w-4 text-muted-foreground shrink-0" />
      </button>
    )
  }

  return (
    <div className="flex w-full h-full">
      {/* Right Panel (Main Categories) */}
      <div className="w-1/3 max-w-[240px] border-l border-border/50">
        <ScrollArea className="h-full p-2">
          <div className="space-y-1">
            <Button
                variant="ghost"
                onClick={() => onSelectCategory('all')}
                className="flex items-center justify-between w-full p-3 font-semibold text-sm"
              >
                <span>همه آگهی‌ها</span>
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <Separator className="my-2" />
            {nestedCategories.map((category) => (
              <div key={category.id}>
                <MainCategoryButton category={category} />
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Left Panel (Subcategories) - Redesigned */}
      <div className="flex-1 flex flex-col bg-background/50">
        <ScrollArea className="flex-grow p-4">
          {activeCategory ? (
            <div className="space-y-2">
                 <Button 
                    variant="link" 
                    className="w-full justify-start text-base font-bold p-0 h-auto mb-4 text-foreground hover:text-primary hover:no-underline"
                    onClick={() => onSelectCategory(activeCategory.value)}
                 >
                    همه آگهی‌های {activeCategory.name}
                 </Button>
                 
                 {activeCategory.subCategories && activeCategory.subCategories.length > 0 ? (
                    <Accordion type="multiple" className="w-full">
                         {activeCategory.subCategories.map((subCatL2) => (
                            <AccordionItem value={subCatL2.id} key={subCatL2.id}>
                                <AccordionTrigger 
                                    className="p-2 rounded-md hover:no-underline hover:bg-muted font-semibold text-right justify-between"
                                >
                                    <span className="flex-1 text-right" onClick={(e) => { e.stopPropagation(); onSelectCategory(subCatL2.value); }}>
                                        {subCatL2.name}
                                    </span>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <div className="pt-2 pr-4 space-y-1 border-r-2 border-muted">
                                        {subCatL2.subCategories?.map((subCatL3) => (
                                        <Button
                                            key={subCatL3.id}
                                            variant="ghost"
                                            onClick={() => onSelectCategory(subCatL3.value)}
                                            className="text-sm text-muted-foreground hover:text-primary justify-start h-auto py-1.5 px-2 w-full text-right"
                                        >
                                            {subCatL3.name}
                                        </Button>
                                        ))}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                         ))}
                    </Accordion>
                ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground p-6">
                        <p>برای این دسته، زیرشاخه‌ای تعریف نشده است.</p>
                    </div>
                )}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground p-6">
              <p>برای مشاهده زیردسته‌ها، یک دسته را انتخاب کنید.</p>
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}
