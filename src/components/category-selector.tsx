
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/constants';
import { ChevronLeft, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
        <ScrollArea className="flex-grow p-6">
          {activeCategory ? (
            <div className="space-y-6">
                 <Button 
                    variant="link" 
                    className="w-full justify-start text-lg font-bold p-0 h-auto text-foreground hover:text-primary hover:no-underline"
                    onClick={() => onSelectCategory(activeCategory.value)}
                 >
                    همه آگهی‌های {activeCategory.name}
                 </Button>
                 <Separator/>
                 
                 {activeCategory.subCategories && activeCategory.subCategories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                         {activeCategory.subCategories.map((subCatL2) => (
                            <div key={subCatL2.id} className="space-y-3 flex flex-col items-start">
                                <Button
                                    variant="ghost"
                                    onClick={() => onSelectCategory(subCatL2.value)}
                                    className="text-base font-semibold hover:text-primary justify-start h-auto p-0 w-full text-right"
                                >
                                    {subCatL2.name}
                                </Button>
                                <div className="flex flex-col items-start space-y-2">
                                    {subCatL2.subCategories?.map((subCatL3) => (
                                    <Button
                                        key={subCatL3.id}
                                        variant="ghost"
                                        onClick={() => onSelectCategory(subCatL3.value)}
                                        className="text-sm text-muted-foreground hover:text-primary justify-start h-auto p-0 w-full text-right"
                                    >
                                        {subCatL3.name}
                                    </Button>
                                    ))}
                                </div>
                            </div>
                         ))}
                    </div>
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
