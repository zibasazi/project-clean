
'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Dot } from 'lucide-react';
import type { Category } from '@/lib/constants';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ExpandableTabs } from '@/components/ui/expandable-tabs';
import { Button } from './ui/button';

interface CategorySelectorProps {
  nestedCategories: Category[];
  onSelectCategory: (categoryValue: string) => void;
  onClose: () => void;
  categoryIcons: { [key: string]: React.ElementType };
}

const contentVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { staggerChildren: 0.05, duration: 0.3 } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const itemVariants = {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0 },
};

export function CategorySelector({
  nestedCategories,
  onSelectCategory,
  categoryIcons,
}: CategorySelectorProps) {
  const [activeRootCategoryIndex, setActiveRootCategoryIndex] = React.useState<number | null>(0);

  const tabs = nestedCategories.map(cat => ({
    title: cat.name,
    icon: categoryIcons[cat.slug] || ChevronRight,
  }));
  
  const activeCategory =
    activeRootCategoryIndex !== null ? nestedCategories[activeRootCategoryIndex] : null;

  return (
    <div className="flex h-full w-full flex-col bg-background p-4">
      <div className="flex justify-center">
        <ExpandableTabs tabs={tabs} onChange={setActiveRootCategoryIndex} />
      </div>

      <div className="relative mt-4 flex-1">
        <AnimatePresence mode="wait">
          {activeCategory && (
            <motion.div
              key={activeCategory.id}
              variants={contentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="absolute inset-0"
            >
              <ScrollArea className="h-full pe-4">
                <div className="space-y-4">
                   <Button
                      variant="ghost"
                      className="w-full justify-between font-bold text-primary text-base h-12"
                      onClick={() => onSelectCategory(activeCategory.value)}
                    >
                      همه آگهی‌های {activeCategory.name}
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  {activeCategory.subCategories?.map(subCat1 => {
                    const Icon1 = categoryIcons[subCat1.slug] || ChevronRight;
                    return (
                        <motion.div key={subCat1.id} variants={itemVariants} className="space-y-1">
                            <Button
                                variant="ghost"
                                className="w-full justify-start font-semibold text-muted-foreground gap-3 h-11"
                                onClick={() => onSelectCategory(subCat1.value)}
                            >
                                <Icon1 className="w-5 h-5" />
                                {subCat1.name}
                            </Button>

                            {subCat1.subCategories && subCat1.subCategories.length > 0 && (
                                <div className="flex flex-col items-start gap-1 border-r-2 border-primary/20 pe-4 me-5">
                                    {subCat1.subCategories.map(subCat2 => {
                                        const Icon2 = categoryIcons[subCat2.slug] || Dot;
                                        return (
                                            <Button
                                                key={subCat2.id}
                                                variant="ghost"
                                                className="w-full justify-start h-9 text-foreground/80 hover:text-foreground gap-3"
                                                onClick={() => onSelectCategory(subCat2.value)}
                                            >
                                                <Icon2 className="w-4 h-4" />
                                                <span>{subCat2.name}</span>
                                            </Button>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    );
                })}
                </div>
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
