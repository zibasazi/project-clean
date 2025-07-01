
'use client';

import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/constants';
import { ChevronLeft, Bell, SlidersHorizontal } from 'lucide-react';

interface CategorySelectorProps {
  nestedCategories: Category[];
  subscribedCategories: string[];
  onSelectCategory: (categoryValue: string) => void;
  categoryIcons: { [key: string]: React.ElementType };
  isDesktop: boolean;
}

export function CategorySelector({
  nestedCategories,
  subscribedCategories,
  onSelectCategory,
  categoryIcons,
  isDesktop,
}: CategorySelectorProps) {
  const [activeCategory, setActiveCategory] = React.useState<Category | null>(null);

  React.useEffect(() => {
    // Pre-select the first category to show its children
    if (nestedCategories.length > 0 && !activeCategory) {
      setActiveCategory(nestedCategories[0]);
    }
  }, [nestedCategories, activeCategory]);

  const handleSetActiveCategory = (category: Category) => {
    setActiveCategory(category);
  };

  const handleCategoryClick = (category: Category) => {
    if (isDesktop) {
        // On desktop, clicking a main category with subcategories just reveals them.
        // Clicking one without subcategories selects it immediately.
        if (category.subCategories && category.subCategories.length > 0) {
            handleSetActiveCategory(category);
        } else {
            onSelectCategory(category.value);
        }
    } else {
        // On mobile, first click reveals, second click selects.
        if(activeCategory?.id === category.id) {
            onSelectCategory(category.value);
        } else {
            handleSetActiveCategory(category);
        }
    }
  };


  return (
    <div className="flex w-full h-full">
      {/* Main Categories Panel (Right side) */}
      <div className="w-1/3 max-w-[220px] border-l border-border/50">
        <ScrollArea className="h-full p-2">
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => onSelectCategory('all')}
                className="flex items-center justify-between w-full p-3 rounded-md font-semibold hover:bg-muted transition-colors text-sm"
              >
                <span>همه دسته‌ها</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </li>
            <Separator className="my-2" />
            {nestedCategories.map((category) => {
              const Icon = categoryIcons[category.slug] || SlidersHorizontal;
              const isActive = category.id === activeCategory?.id;
              const isSubscribedTo = subscribedCategories.includes(category.value);
              return (
                <li key={category.id}>
                  <button
                    onMouseEnter={isDesktop ? () => handleSetActiveCategory(category) : undefined}
                    onClick={() => handleCategoryClick(category)}
                    className={cn(
                      "flex items-center justify-between w-full p-3 rounded-md text-sm transition-colors text-right",
                      isActive ? "bg-muted text-primary font-semibold" : "hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5" />
                      <span className="truncate">{category.name}</span>
                      {isSubscribedTo && <Bell className="h-3 w-3 text-primary shrink-0" />}
                    </div>
                    <ChevronLeft className="h-4 w-4 text-muted-foreground shrink-0" />
                  </button>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      </div>

      {/* Subcategories Panel (Left side) */}
      <div className="flex-1">
        <ScrollArea className="h-full">
          {activeCategory ? (
            <div className="flex flex-row flex-wrap items-start content-start p-6">
              {activeCategory.subCategories?.map((subCatL2) => {
                const isL2Subscribed = subscribedCategories.includes(subCatL2.value);
                return (
                  <div key={subCatL2.id} className="w-1/2 md:w-1/3 lg:w-1/4 p-2 break-inside-avoid-column">
                    <button
                      onClick={() => onSelectCategory(subCatL2.value)}
                      className="font-semibold text-foreground hover:text-primary transition-colors w-full mb-3 text-base flex justify-start items-center gap-2"
                    >
                      <span>{subCatL2.name}</span>
                      {isL2Subscribed && <Bell className="h-3.5 w-3.5 text-primary" />}
                    </button>
                    <ul className="space-y-2.5">
                      {subCatL2.subCategories?.map((subCatL3) => {
                        const isL3Subscribed = subscribedCategories.includes(subCatL3.value);
                        return (
                          <li key={subCatL3.id}>
                            <button
                              onClick={() => onSelectCategory(subCatL3.value)}
                              className="text-sm text-muted-foreground hover:text-primary transition-colors w-full flex justify-start items-center gap-2"
                            >
                              <span>{subCatL3.name}</span>
                              {isL3Subscribed && <Bell className="h-3.5 w-3.5 text-primary" />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <p>برای مشاهده زیردسته‌ها، یک دسته را انتخاب کنید.</p>
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

