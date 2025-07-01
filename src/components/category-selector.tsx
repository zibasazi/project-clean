
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/constants';
import { ChevronLeft, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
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

  React.useEffect(() => {
    if (nestedCategories.length > 0 && !activeCategory) {
      setActiveCategory(nestedCategories[0]);
    }
  }, [nestedCategories, activeCategory]);

  const handleSetActiveCategory = (category: Category) => {
    setActiveCategory(category);
  };

  const handleMainCategoryClick = (category: Category) => {
    handleSetActiveCategory(category);
  };
  
  const MainCategoryButton = ({ category }: { category: Category }) => {
    const Icon = categoryIcons[category.slug] || SlidersHorizontal;
    const isActive = category.id === activeCategory?.id;

    return (
      <button
        onMouseEnter={isDesktop ? () => handleSetActiveCategory(category) : undefined}
        onClick={() => handleMainCategoryClick(category)}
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
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => onSelectCategory('all')}
                className="flex items-center justify-between w-full p-3 rounded-md font-semibold hover:bg-muted transition-colors text-sm"
              >
                <span>همه آگهی‌ها</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </li>
            <Separator className="my-2" />
            {nestedCategories.map((category) => (
              <li key={category.id}>
                <MainCategoryButton category={category} />
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>

      {/* Left Panel (Subcategories and Image) */}
      <div className="flex-1 flex flex-col bg-background/50">
        <ScrollArea className="flex-grow">
          {activeCategory && activeCategory.subCategories && activeCategory.subCategories.length > 0 ? (
            <div className="flex flex-row items-start gap-x-12 p-6">
              {activeCategory.subCategories.map((subCatL2) => (
                <div key={subCatL2.id} className="flex flex-col space-y-4">
                  <button
                    onClick={() => onSelectCategory(subCatL2.value)}
                    className="font-semibold text-foreground hover:text-primary transition-colors text-base text-right"
                  >
                    {subCatL2.name}
                  </button>
                  <ul className="space-y-3">
                    {subCatL2.subCategories?.map((subCatL3) => (
                      <li key={subCatL3.id}>
                        <button
                          onClick={() => onSelectCategory(subCatL3.value)}
                          className="text-sm text-muted-foreground hover:text-primary transition-colors text-right w-full"
                        >
                          {subCatL3.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground p-6">
              <p>برای مشاهده زیردسته‌ها، یک دسته را انتخاب کنید.</p>
            </div>
          )}
        </ScrollArea>
        {activeCategory && (
            <div className="flex items-end justify-between p-4 border-t border-border/50 bg-muted/20">
              <div className="w-40 h-auto">
                <Image 
                    src={`https://placehold.co/200x150.png`} 
                    alt={`${activeCategory.name} illustration`} 
                    width={200} 
                    height={150}
                    className="object-contain"
                    data-ai-hint="real estate buildings"
                />
              </div>
              <Button variant="ghost" className="text-sm" onClick={() => onSelectCategory(activeCategory.value)}>
                همه آگهی‌های {activeCategory.name}
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Button>
            </div>
        )}
      </div>
    </div>
  );
}
