
'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Category } from '@/lib/constants';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface CategorySelectorProps {
  nestedCategories: Category[];
  onSelectCategory: (categoryValue: string) => void;
  categoryIcons: { [key: string]: React.ElementType };
}

export function CategorySelector({
  nestedCategories,
  onSelectCategory,
  categoryIcons,
}: CategorySelectorProps) {
  const [history, setHistory] = React.useState<Category[]>([]);
  const [direction, setDirection] = React.useState(1);

  const currentParent = history.length > 0 ? history[history.length - 1] : null;
  const categoriesToShow = currentParent ? currentParent.subCategories ?? [] : nestedCategories;
  const title = currentParent ? currentParent.name : "همه دسته‌بندی‌ها";

  const handleSelect = (category: Category) => {
    if (category.subCategories && category.subCategories.length > 0) {
      setDirection(1);
      setHistory(prev => [...prev, category]);
    } else {
      onSelectCategory(category.value);
    }
  };

  const handleSelectCurrent = () => {
    onSelectCategory(currentParent?.value || 'all');
  };

  const handleBack = () => {
    setDirection(-1);
    setHistory(prev => prev.slice(0, -1));
  };
  
  const FADE_IN_VARIANTS = {
    initial: (direction: number) => ({ opacity: 0, x: direction > 0 ? '50%' : '-50%' }),
    animate: { opacity: 1, x: 0 },
    exit: (direction: number) => ({ opacity: 0, x: direction > 0 ? '-50%' : '50%' }),
  };
  
  const ListView = ({ categories, parent }: { categories: Category[], parent: Category | null }) => (
    <div className="flex flex-col">
      <button
        onClick={handleSelectCurrent}
        className="flex w-full items-center p-4 text-left transition-colors hover:bg-muted text-primary font-semibold"
      >
        همه آگهی‌های {parent ? parent.name : 'دسته‌بندی‌ها'}
      </button>
      <Separator />

      {categories.map((category) => {
        const Icon = parent === null ? categoryIcons[category.slug] : undefined;
        const hasSubcategories = category.subCategories && category.subCategories.length > 0;
        
        return (
          <React.Fragment key={category.id}>
            <button
              onClick={() => handleSelect(category)}
              className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted"
            >
              <div className="flex items-center gap-3">
                <span className="font-medium">{category.name}</span>
                {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
              </div>
              {hasSubcategories && <ChevronLeft className="h-5 w-5 text-muted-foreground" />}
            </button>
            <Separator />
          </React.Fragment>
        );
      })}
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
        <div className="flex flex-shrink-0 items-center border-b p-2">
            {history.length > 0 && (
                <Button variant="ghost" size="icon" onClick={handleBack} aria-label="بازگشت">
                    <ArrowRight className="h-5 w-5" />
                </Button>
            )}
            <h3 className="flex-1 text-center text-lg font-bold">{title}</h3>
            {history.length === 0 && <div className="w-10 h-10" />}
        </div>

        <div className="relative flex-1">
            <AnimatePresence initial={false} custom={direction}>
                <motion.div
                    key={currentParent?.id || 'root'}
                    custom={direction}
                    variants={FADE_IN_VARIANTS}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
                    className="absolute inset-0 h-full w-full"
                >
                    <ScrollArea className="h-full">
                       <ListView categories={categoriesToShow} parent={currentParent} />
                    </ScrollArea>
                </motion.div>
            </AnimatePresence>
        </div>
    </div>
  );
}
